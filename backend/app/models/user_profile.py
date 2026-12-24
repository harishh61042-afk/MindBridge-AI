from datetime import datetime
from app import db

class UserProfile(db.Model):
    __tablename__ = 'user_profiles'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), unique=True, nullable=False)
    qualification = db.Column(db.String(200), nullable=True)
    course = db.Column(db.String(200), nullable=True)
    specialization = db.Column(db.String(200), nullable=True)
    academic_year = db.Column(db.String(50), nullable=True)
    skills = db.Column(db.Text, nullable=True)
    interests = db.Column(db.Text, nullable=True)
    career_goal = db.Column(db.String(200), nullable=True)
    target_role = db.Column(db.String(200), nullable=True)
    explanation_level = db.Column(db.String(20), default='medium', nullable=True)
    response_preference = db.Column(db.String(20), default='balanced', nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'qualification': self.qualification,
            'course': self.course,
            'specialization': self.specialization,
            'academic_year': self.academic_year,
            'skills': self.skills,
            'interests': self.interests,
            'career_goal': self.career_goal,
            'target_role': self.target_role,
            'explanation_level': self.explanation_level,
            'response_preference': self.response_preference,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

    def __repr__(self):
        return f'<UserProfile {self.user_id}>'
