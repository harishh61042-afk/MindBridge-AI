from datetime import datetime
from app import db

class UserSettings(db.Model):
    __tablename__ = 'user_settings'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    theme = db.Column(db.String(20), default='light', nullable=False)
    preferred_voice = db.Column(db.String(50), nullable=True)
    speech_speed = db.Column(db.Float, default=1.0, nullable=True)
    history_enabled = db.Column(db.Boolean, default=True, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'theme': self.theme,
            'preferred_voice': self.preferred_voice,
            'speech_speed': self.speech_speed,
            'history_enabled': self.history_enabled,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

    def __repr__(self):
        return f'<UserSettings {self.user_id}>'
