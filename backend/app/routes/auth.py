from flask import Blueprint, request, jsonify, current_app
from app import db
from app.models.user import User
from app.models.user_profile import UserProfile
from app.models.user_settings import UserSettings
from werkzeug.security import check_password_hash
import json

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    email = data.get('email', '').strip()
    password = data.get('password', '')
    full_name = data.get('full_name', '').strip()

    # Validation
    if not email or not password or not full_name:
        return jsonify({'success': False, 'error': {'code': 'VALIDATION_ERROR', 'message': 'All fields are required'}}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({'success': False, 'error': {'code': 'DUPLICATE_EMAIL', 'message': 'Email already registered'}}), 409

    try:
        from app.models.session import Session

        user = User(email=email, full_name=full_name, is_guest=False)
        user.set_password(password)
        db.session.add(user)
        db.session.commit()

        # Create user profile
        profile = UserProfile(user_id=user.id)
        db.session.add(profile)

        # Create user settings
        settings = UserSettings(user_id=user.id)
        db.session.add(settings)

        session = Session(user_id=user.id)
        db.session.add(session)

        db.session.commit()

        return jsonify({
            'success': True,
            'data': {
                'user': user.to_dict(),
                'token': session.session_identifier_hash,
                'message': 'Account created successfully'
            }
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': {'code': 'INTERNAL_ERROR', 'message': str(e)}}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email', '').strip()
    password = data.get('password', '')
    remember_me = data.get('remember_me', False)

    user = User.query.filter_by(email=email).first()

    if not user or not user.check_password(password):
        return jsonify({'success': False, 'error': {'code': 'INVALID_CREDENTIALS', 'message': 'Invalid email or password'}}), 401

    try:
        user.update_last_login()
        db.session.commit()

        # Generate session
        from app.models.session import Session
        session = Session(user_id=user.id, expires_in_hours=7 if remember_me else 24)
        db.session.add(session)
        db.session.commit()

        return jsonify({
            'success': True,
            'data': {
                'user': user.to_dict(),
                'token': session.session_identifier_hash,
                'message': 'Login successful'
            }
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': {'code': 'INTERNAL_ERROR', 'message': str(e)}}), 500

@auth_bp.route('/logout', methods=['POST'])
def logout():
    data = request.get_json()
    token = data.get('token', '')

    try:
        # Invalidate session
        Session.query.filter_by(session_identifier_hash=token).delete()
        db.session.commit()

        # Remove token from localStorage (handled client-side)
        return jsonify({
            'success': True,
            'data': {'message': 'Logout successful'}
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': {'code': 'INTERNAL_ERROR', 'message': str(e)}}), 500

@auth_bp.route('/guest', methods=['POST'])
def guest_mode():
    try:
        import uuid
        from app.models.session import Session

        user = User(email=f'guest-{uuid.uuid4().hex}@mindbridge.ai', full_name='Guest User', is_guest=True)
        user.set_password('guest_temp')
        db.session.add(user)
        db.session.commit()

        session = Session(user_id=user.id)
        db.session.add(session)

        db.session.commit()

        return jsonify({
            'success': True,
            'data': {
                'user': user.to_dict(),
                'token': session.session_identifier_hash,
                'message': 'Guest mode activated'
            }
        })
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': {'code': 'INTERNAL_ERROR', 'message': str(e)}}), 500

@auth_bp.route('/me', methods=['GET'])
def me():
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)

    # Find user by session token
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired or invalid'}}), 401

    user = User.query.get(session.user_id)

    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    return jsonify({
        'success': True,
        'data': {
            'user': user.to_dict()
        }
    })
