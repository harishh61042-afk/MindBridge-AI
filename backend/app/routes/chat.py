from flask import Blueprint, request, jsonify, current_app
from app import db
from app.models.user import User
from app.models.user_profile import UserProfile
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.attachment import Attachment
from app.ai.education import EducationAssistant
from app.ai.healthcare import HealthcareAssistant
from app.ai.career import CareerAssistant
from app.ai.general import GeneralChatbot
from app.ai.gemini_client import GeminiClient
import json
import uuid
from datetime import datetime

chat_bp = Blueprint('chat', __name__)

# Initialize AI assistants - lazy loading to avoid import issues at module level
def get_ai_assistants():
    """Get AI assistants with Gemini client"""
    client = GeminiClient()
    return {
        'education': EducationAssistant(client),
        'healthcare': HealthcareAssistant(client),
        'career': CareerAssistant(client),
        'general': GeneralChatbot(client)
    }

@chat_bp.route('', methods=['POST'])
def send_message():
    data = request.get_json()
    message = data.get('message', '').strip()
    domain = data.get('domain', 'general')
    conversation_id = data.get('conversation_id')
    image = data.get('image')
    voice_text = data.get('voice_text')
    client_request_id = data.get('client_request_id')
    private_mode = data.get('private_mode', False)

    # Validation
    if not message and not image:
        return jsonify({'success': False, 'error': {'code': 'EMPTY_MESSAGE', 'message': 'Message or image is required'}}), 400

    if not current_app.config.get('GEMINI_API_KEY'):
        return jsonify({'success': False, 'error': {'code': 'AI_SERVICE_UNAVAILABLE', 'message': 'AI service not configured'}}), 503

    # Get user
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    # Process image if provided
    image_data = None
    if image and isinstance(image, dict):
        # Base64 encoded or provide metadata
        if image.get('base64'):
            import base64
            try:
                image_data = base64.b64decode(image['base64'])
            except Exception:
                pass
        elif image.get('file_path'):
            # Would need to load from filesystem
            pass

    # Get or create conversation
    conversation = None
    if conversation_id:
        conversation = Conversation.query.get(conversation_id)
        if conversation.user_id != user.id:
            return jsonify({'success': False, 'error': {'code': 'UNAUTHORIZED', 'message': 'Access to this conversation is unauthorized'}}), 403
    else:
        # Determine domain from user preference or default
        if not conversation_id and user.profile:
            conversation_domain = user.profile.explanation_level
        else:
            conversation_domain = domain

        conversation = Conversation(
            id=conversation_id or str(uuid.uuid4()),
            user_id=user.id,
            title=message[:50] + ('...' if len(message) > 50 else ''),
            domain=domain
        )
        db.session.add(conversation)
        db.session.commit()

    # Create user message record
    user_message = Message(
        id=str(uuid.uuid4()),
        conversation_id=conversation.id,
        user_id=user.id,
        sender_role='user',
        content=message,
        domain=domain,
        input_type='text' if not voice_text else 'voice',
        client_request_id=client_request_id,
        structured_response=None
    )
    db.session.add(user_message)
    db.session.commit()

    # Get user profile for personalization
    user_profile = None
    profile = UserProfile.query.filter_by(user_id=user.id).first()
    if profile:
        user_profile = {
            'qualification': profile.qualification,
            'course': profile.course,
            'specialization': profile.specialization,
            'academic_year': profile.academic_year,
            'skills': profile.skills,
            'interests': profile.interests,
            'career_goal': profile.career_goal,
            'target_role': profile.target_role,
            'explanation_level': profile.explanation_level,
            'response_preference': profile.response_preference
        }

    # Get conversation context
    context = {'previous_messages': []}
    messages = Message.query.filter_by(conversation_id=conversation.id).order_by(Message.created_at.asc()).all()
    for msg in messages[-5:]:  # Last 5 messages
        context['previous_messages'].append({
            'content': msg.content,
            'role': msg.sender_role,
            'domain': msg.domain
        })

    # Get AI assistants and process query
    assistants = get_ai_assistants()

    # Route to appropriate assistant
    import asyncio
    if domain == 'education':
        ai_response = asyncio.run(assistants['education'].process_query(
            message, user_profile, image_data, context
        ))
    elif domain == 'healthcare':
        ai_response = asyncio.run(assistants['healthcare'].process_query(
            message, user_profile, image_data, context
        ))
    elif domain == 'career':
        ai_response = asyncio.run(assistants['career'].process_query(
            message, user_profile, image_data, context
        ))
    else:
        ai_response = asyncio.run(assistants['general'].process_query(
            message, user_profile, domain, image_data, context
        ))

    # Create AI response record
    ai_message = Message(
        id=str(uuid.uuid4()),
        conversation_id=conversation.id,
        user_id=user.id,
        sender_role='assistant',
        content=ai_response,
        domain=domain,
        input_type='text',
        structured_response={
            'domain': domain,
            'response': ai_response,
            'timestamp': datetime.utcnow().isoformat()
        }
    )
    db.session.add(ai_message)

    # Update conversation title if needed
    if not conversation.title or conversation.title == message[:50]:
        conversation.title = message[:45] + ('...' if len(message) > 45 else '')
        db.session.commit()

    # Create attachment record if image was uploaded
    if image_data:
        attachment = Attachment(
            id=str(uuid.uuid4()),
            message_id=ai_message.id,
            conversation_id=conversation.id,
            file_type='image',
            file_size=len(image_data) if image_data else 0,
            image_width=0,
            image_height=0,
            retention_status='temporary' if not private_mode else 'private',
            created_at=datetime.utcnow()
        )
        db.session.add(attachment)

    db.session.commit()

    return jsonify({
        'success': True,
        'data': {
            'conversation_id': conversation.id,
            'message_id': ai_message.id,
            'domain': domain,
            'response': ai_response,
            'timestamp': datetime.utcnow().isoformat()
        }
    })
