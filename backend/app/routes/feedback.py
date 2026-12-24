from flask import Blueprint, request, jsonify
from app import db
from app.models.user import User
from app.models.message import Message
from app.models.feedback import Feedback
from datetime import datetime

feedback_bp = Blueprint('feedback', __name__)

@feedback_bp.route('<message_id>/feedback', methods=['PUT'])
def submit_feedback(message_id):
    data = request.get_json()
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    message = Message.query.get_or_404(message_id)

    # Check ownership - message belongs to user's conversation
    conversation = Conversation.query.get(message.conversation_id)
    if conversation.user_id != user.id:
        return jsonify({'success': False, 'error': {'code': 'UNAUTHORIZED', 'message': 'Unauthorized feedback submission'}}), 403

    # Validate rating
    rating = data.get('rating')
    if rating not in ['helpful', 'unhelpful']:
        return jsonify({'success': False, 'error': {'code': 'VALIDATION_ERROR', 'message': 'Invalid rating value'}}), 400

    # Check if feedback already exists
    existing_feedback = Feedback.query.filter_by(message_id=message_id, user_id=user.id).first()

    if existing_feedback:
        # Update existing feedback
        existing_feedback.rating = rating
        existing_feedback.feedback_reason = data.get('feedback_reason')
        existing_feedback.comment = data.get('comment')
        existing_feedback.updated_at = datetime.utcnow()
    else:
        # Create new feedback
        feedback = Feedback(
            id=str(uuid.uuid4()),
            user_id=user.id,
            message_id=message_id,
            rating=rating,
            feedback_reason=data.get('feedback_reason'),
            comment=data.get('comment'),
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        db.session.add(feedback)

    db.session.commit()

    return jsonify({
        'success': True,
        'data': feedback.to_dict(),
        'message': 'Feedback submitted successfully'
    })

@feedback_bp.route('<message_id>/feedback', methods=['DELETE'])
def delete_feedback(message_id):
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    feedback = Feedback.query.filter_by(message_id=message_id, user_id=user.id).first()

    if not feedback:
        return jsonify({'success': False, 'error': {'code': 'FEEDBACK_NOT_FOUND', 'message': 'Feedback not found'}}), 404

    db.session.delete(feedback)
    db.session.commit()

    return jsonify({
        'success': True,
        'data': {'message': 'Feedback deleted successfully'}
    })
