from flask import Blueprint, request, jsonify
from app import db
from app.models.user import User
from app.models.user_profile import UserProfile
from app.models.user_settings import UserSettings

profile_bp = Blueprint('profile', __name__)

@profile_bp.route('', methods=['GET'])
def get_profile():
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    profile = UserProfile.query.filter_by(user_id=user.id).first()
    if profile:
        return jsonify({'success': True, 'data': profile.to_dict()})
    else:
        # Return basic user info
        return jsonify({
            'success': True,
            'data': {
                'id': user.id,
                'full_name': user.full_name,
                'email': user.email,
                'qualification': None,
                'course': None,
                'specialization': None,
                'academic_year': None,
                'skills': None,
                'interests': None,
                'career_goal': None,
                'target_role': None,
                'explanation_level': 'medium',
                'response_preference': 'balanced'
            }
        })

@profile_bp.route('', methods=['PATCH'])
def update_profile():
    data = request.get_json()
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    profile = UserProfile.query.filter_by(user_id=user.id).first()
    if not profile:
        profile = UserProfile(user_id=user.id)

    # Update profile fields - only allow non-sensitive fields
    allowed_fields = ['qualification', 'course', 'specialization', 'academic_year',
                      'skills', 'interests', 'career_goal', 'target_role',
                      'explanation_level', 'response_preference']

    for field in allowed_fields:
        if field in data:
            setattr(profile, field, data[field])

    db.session.commit()

    return jsonify({
        'success': True,
        'data': profile.to_dict(),
        'message': 'Profile updated successfully'
    })

@profile_bp.route('', methods=['DELETE'])
def delete_profile():
    data = request.get_json()
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    # Soft delete - mark as guest or delete user
    # For now, we'll delete associated data
    try:
        # Delete user's conversations and messages
        Conversation.query.filter_by(user_id=user.id).delete()
        Message.query.filter_by(user_id=user.id).delete()
        Attachment.query.filter(Message.conversation_id == Conversation.id).delete()
        Feedback.query.filter_by(user_id=user.id).delete()
        UserSettings.query.filter_by(user_id=user.id).delete()
        UserProfile.query.filter_by(user_id=user.id).delete()
        Session.query.filter_by(user_id=user.id).delete()
        db.session.delete(user)
        db.session.commit()

        return jsonify({
            'success': True,
            'data': {'message': 'Account and data deleted successfully'}
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': {'code': 'INTERNAL_ERROR', 'message': str(e)}}), 500
