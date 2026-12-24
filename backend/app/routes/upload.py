from flask import Blueprint, request, jsonify
from app import db
from app.models.user import User
from app.models.attachment import Attachment
from app.services.image_service import ImageService
from PIL import Image
import io
import base64
import os
import uuid

upload_bp = Blueprint('upload', __name__)

@upload_bp.route('/image', methods=['POST'])
def upload_image():
    token = request.headers.get('Authorization', '').replace('Bearer ', '', 1)
    from app.models.session import Session
    session = Session.query.filter_by(session_identifier_hash=token).first()

    if not session or session.is_expired():
        return jsonify({'success': False, 'error': {'code': 'EXPIRED_SESSION', 'message': 'Session expired'}}), 401

    user = User.query.get(session.user_id)
    if not user:
        return jsonify({'success': False, 'error': {'code': 'USER_NOT_FOUND', 'message': 'User not found'}}), 404

    if 'image' not in request.files:
        return jsonify({'success': False, 'error': {'code': 'NO_FILE', 'message': 'No image file provided'}}), 400

    file = request.files['image']

    # Validate file
    if not file.filename:
        return jsonify({'success': False, 'error': {'code': 'NO_FILE', 'message': 'No file selected'}}), 400

    # Check file size
    max_size = int(os.getenv('MAX_IMAGE_SIZE_MB', 5)) * 1024 * 1024
    if file.content_length > max_size:
        return jsonify({'success': False, 'error': {'code': 'FILE_TOO_LARGE', 'message': f'File size exceeds {max_size / (1024*1024)}MB limit'}}), 413

    # Check file type
    allowed_types = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
    if file.content_type not in allowed_types:
        return jsonify({'success': False, 'error': {'code': 'UNSUPPORTED_TYPE', 'message': 'Unsupported image format'}}), 415

    try:
        # Read and validate image
        img = Image.open(file.stream)
        width, height = img.size

        # Check for decompression bombs
        max_pixels = 89478485  # Pillow's default limit
        if width * height > max_pixels:
            return jsonify({'success': False, 'error': {'code': 'IMAGE_TOO_LARGE', 'message': 'Image dimensions too large'}}), 413

        # Process image
        img = img.convert('RGB')
        img.thumbnail((1024, 1024), Image.Resampling.LANCZOS)

        # Save to bytes
        output = io.BytesIO()
        img.save(output, format='JPEG', quality=85)
        image_data = output.getvalue()

        # Create attachment record
        attachment = Attachment(
            id=str(uuid.uuid4()),
            file_type='image',
            file_size=len(image_data),
            image_width=img.size[0],
            image_height=img.size[1],
            retention_status='temporary'
        )
        db.session.add(attachment)
        db.session.commit()

        # Return base64 encoded image
        base64_image = base64.b64encode(image_data).decode('utf-8')

        return jsonify({
            'success': True,
            'data': {
                'attachment_id': attachment.id,
                'image_base64': base64_image,
                'dimensions': f"{img.size[0]}x{img.size[1]}",
                'size': len(image_data)
            }
        })

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': {'code': 'INVALID_IMAGE', 'message': 'Invalid or corrupted image'}}), 400
