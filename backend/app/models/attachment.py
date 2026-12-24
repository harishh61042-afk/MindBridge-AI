from datetime import datetime
from app import db

class Attachment(db.Model):
    __tablename__ = 'attachments'

    id = db.Column(db.String(36), primary_key=True)
    message_id = db.Column(db.String(36), db.ForeignKey('messages.id'), nullable=True)
    conversation_id = db.Column(db.String(36), db.ForeignKey('conversations.id'), nullable=True)
    file_type = db.Column(db.String(50), nullable=False)  # 'image', 'audio'
    file_size = db.Column(db.Integer, nullable=False)  # in bytes
    image_width = db.Column(db.Integer, nullable=True)
    image_height = db.Column(db.Integer, nullable=True)
    audio_duration = db.Column(db.Float, nullable=True)  # in seconds
    retention_status = db.Column(db.String(20), default='temporary', nullable=False)  # 'temporary', 'permanent'
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'file_type': self.file_type,
            'file_size': self.file_size,
            'image_dimensions': f"{self.image_width}x{self.image_height}" if self.image_width and self.image_height else None,
            'audio_duration': self.audio_duration,
            'retention_status': self.retention_status,
            'created_at': self.created_at.isoformat()
        }

    def __repr__(self):
        return f'<Attachment {self.id}>'
