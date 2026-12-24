from flask import Blueprint, request, jsonify
from app import db
from app.models.user import User
from app.models.attachment import Attachment
from app.ai.gemini_client import GeminiClient
import io
import os
import uuid
import base64

transcribe_bp = Blueprint('transcribe', __name__)

@transcribe_bp.route('', methods=['POST'])
def transcribe_audio():
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    if 'audio' not in request.files:
        return jsonify({'success': False, 'error': {'code': 'NO_FILE', 'message': 'No audio file provided'}}), 400

    file = request.files['audio']

    # Check file size
    max_size = int(os.getenv('MAX_AUDIO_SIZE_MB', 10)) * 1024 * 1024
    if file.content_length > max_size:
        return jsonify({'success': False, 'error': {'code': 'FILE_TOO_LARGE', 'message': f'File size exceeds {max_size / (1024*1024)}MB limit'}}), 413

    try:
        audio_data = file.read()

        # Initialize Gemini client and transcribe
        import asyncio
        client = GeminiClient()
        transcript = asyncio.run(client.transcribe_audio(audio_data))

        # Create attachment record
        attachment = Attachment(
            id=str(uuid.uuid4()),
            file_type='audio',
            file_size=len(audio_data),
            audio_duration=0.0,  # Would need to calculate
            retention_status='temporary'
        )
        db.session.add(attachment)
        db.session.commit()

        return jsonify({
            'success': True,
            'data': {
                'attachment_id': attachment.id,
                'transcript': transcript
            }
        })

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': {'code': 'TRANSCRIPTION_FAILED', 'message': str(e)}}), 500
