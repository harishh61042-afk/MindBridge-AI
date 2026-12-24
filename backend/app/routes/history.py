from flask import Blueprint, request, jsonify
from app import db
from app.models.user import User
from app.models.conversation import Conversation
from app.models.message import Message
from app.models.attachment import Attachment
from app.models.feedback import Feedback
from datetime import datetime
import uuid
from sqlalchemy import or_

history_bp = Blueprint('history', __name__)

@history_bp.route('', methods=['GET'])
def list_conversations():
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    conversation_query = Conversation.query.filter_by(user_id=user.id)
    search_term = request.args.get('q', '').strip()
    if search_term:
        matching_message_ids = db.session.query(Message.conversation_id).filter(
            Message.content.ilike(f'%{search_term}%')
        )
        conversation_query = conversation_query.filter(
            or_(
                Conversation.title.ilike(f'%{search_term}%'),
                Conversation.domain.ilike(f'%{search_term}%'),
                Conversation.id.in_(matching_message_ids)
            )
        )

    conversations = conversation_query\
        .order_by(Conversation.updated_at.desc())\
        .all()

    result = []
    for conv in conversations:
        msg_count = Message.query.filter_by(conversation_id=conv.id).count()
        result.append({
            'id': conv.id,
            'title': conv.title,
            'domain': conv.domain,
            'created_at': conv.created_at.isoformat(),
            'updated_at': conv.updated_at.isoformat(),
            'is_archived': conv.is_archived,
            'message_count': msg_count
        })

    return jsonify({'success': True, 'data': {'conversations': result}})

@history_bp.route('<conversation_id>', methods=['GET'])
def get_conversation(conversation_id):
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    conversation = Conversation.query.get_or_404(conversation_id)

    # Check ownership
    if conversation.user_id != user.id:
        return jsonify({'success': False, 'error': {'code': 'UNAUTHORIZED', 'message': 'Access to this conversation is unauthorized'}}), 403

    # Get messages
    messages = Message.query.filter_by(conversation_id=conversation_id)\
        .order_by(Message.created_at.asc())\
        .all()

    result = []
    for msg in messages:
        result.append({
            'id': msg.id,
            'sender_role': msg.sender_role,
            'content': msg.content,
            'domain': msg.domain,
            'input_type': msg.input_type,
            'created_at': msg.created_at.isoformat()
        })

    return jsonify({
        'success': True,
        'data': {
            'conversation': conversation.to_dict(),
            'messages': result
        }
    })

@history_bp.route('<conversation_id>', methods=['PATCH'])
def update_conversation(conversation_id):
    data = request.get_json()
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    conversation = Conversation.query.get_or_404(conversation_id)

    # Check ownership
    if conversation.user_id != user.id:
        return jsonify({'success': False, 'error': {'code': 'UNAUTHORIZED', 'message': 'Access to this conversation is unauthorized'}}), 403

    # Update fields
    if 'title' in data:
        conversation.title = data['title']
    if 'is_archived' in data:
        conversation.is_archived = data['is_archived']

    db.session.commit()

    return jsonify({
        'success': True,
        'data': conversation.to_dict(),
        'message': 'Conversation updated successfully'
    })

@history_bp.route('<conversation_id>', methods=['DELETE'])
def delete_conversation(conversation_id):
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    conversation = Conversation.query.get_or_404(conversation_id)

    # Check ownership
    if conversation.user_id != user.id:
        return jsonify({'success': False, 'error': {'code': 'UNAUTHORIZED', 'message': 'Access to this conversation is unauthorized'}}), 403

    # Delete associated attachments and conversation (cascades to messages and feedback)
    Attachment.query.filter_by(conversation_id=conversation_id).delete()
    db.session.delete(conversation)
    db.session.commit()

    return jsonify({
        'success': True,
        'data': {'message': 'Conversation deleted successfully'}
    })

@history_bp.route('clear', methods=['DELETE'])
def clear_history():
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    # Delete all conversations, attachments, messages, and feedback for this user
    conversations = Conversation.query.filter_by(user_id=user.id).all()
    conversation_ids = [conv.id for conv in conversations]
    if conversation_ids:
        Attachment.query.filter(Attachment.conversation_id.in_(conversation_ids)).delete(synchronize_session=False)
    for conv in conversations:
        db.session.delete(conv)
    db.session.commit()

    return jsonify({
        'success': True,
        'data': {'message': 'All conversation history cleared'}
    })
