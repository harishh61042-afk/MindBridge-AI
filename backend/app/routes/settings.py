from flask import Blueprint, request, jsonify
from app import db
from app.models.user import User
from app.models.user_settings import UserSettings
from app.models.user_profile import UserProfile

settings_bp = Blueprint('settings', __name__)

@settings_bp.route('', methods=['GET'])
def get_settings():
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    settings = UserSettings.query.filter_by(user_id=user.id).first()
    if settings:
        return jsonify({'success': True, 'data': settings.to_dict()})
    else:
        return jsonify({'success': True, 'data': {
            'theme': 'light',
            'preferred_voice': None,
            'speech_speed': 1.0,
            'history_enabled': True
        }})

@settings_bp.route('', methods=['PATCH'])
def update_settings():
    data = request.get_json()
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    settings = UserSettings.query.filter_by(user_id=user.id).first()
    if not settings:
        settings = UserSettings(user_id=user.id)

    # Update allowed fields
    allowed_fields = ['theme', 'preferred_voice', 'speech_speed', 'history_enabled']
    for field in allowed_fields:
        if field in data:
            setattr(settings, field, data[field])

    db.session.commit()

    return jsonify({
        'success': True,
        'data': settings.to_dict(),
        'message': 'Settings updated successfully'
    })
