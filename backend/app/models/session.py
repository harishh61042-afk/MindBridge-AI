import uuid
from datetime import datetime, timedelta
from app import db

class Session(db.Model):
    __tablename__ = 'sessions'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    session_identifier_hash = db.Column(db.String(64), unique=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    expires_at = db.Column(db.DateTime, nullable=False)

    def __init__(self, user_id, expires_in_hours=24):
        self.user_id = user_id
        self.session_identifier_hash = uuid.uuid4().hex
        self.expires_at = datetime.utcnow() + timedelta(hours=expires_in_hours)

    def is_expired(self):
        return datetime.utcnow() > self.expires_at

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'session_identifier_hash': self.session_identifier_hash,
            'created_at': self.created_at.isoformat(),
            'expires_at': self.expires_at.isoformat()
        }

    def __repr__(self):
        return f'<Session {self.session_identifier_hash}>'
