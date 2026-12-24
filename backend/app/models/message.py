from datetime import datetime
from app import db

class Message(db.Model):
    __tablename__ = 'messages'

    id = db.Column(db.String(36), primary_key=True)
    conversation_id = db.Column(db.String(36), db.ForeignKey('conversations.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    sender_role = db.Column(db.String(20), nullable=False)  # 'user' or 'assistant'
    content = db.Column(db.Text, nullable=False)
    domain = db.Column(db.String(50), nullable=False, index=True)
    input_type = db.Column(db.String(20), default='text', nullable=True)  # 'text', 'image', 'voice'
    client_request_id = db.Column(db.String(36), nullable=True)  # For deduplication
    structured_response = db.Column(db.JSON, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    feedback = db.relationship('Feedback', backref='message', lazy='dynamic', cascade='all, delete-orphan')
    attachments = db.relationship('Attachment', backref='message', lazy='dynamic')

    def to_dict(self):
        return {
            'id': self.id,
            'conversation_id': self.conversation_id,
            'sender_role': self.sender_role,
            'content': self.content,
            'domain': self.domain,
            'input_type': self.input_type,
            'created_at': self.created_at.isoformat()
        }

    def __repr__(self):
        return f'<Message {self.id}>'
