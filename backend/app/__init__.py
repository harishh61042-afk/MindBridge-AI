from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from dotenv import load_dotenv
import os
from datetime import timedelta

load_dotenv()

db = SQLAlchemy()
migrate = Migrate()

def create_app():
    app = Flask(__name__)

    # Configuration
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL') or 'sqlite:///mindbridge.db'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['GEMINI_API_KEY'] = os.environ.get('GEMINI_API_KEY', '')
    app.config['GEMINI_MODEL'] = os.environ.get('GEMINI_MODEL', 'gemini-3.5-flash-lite')
    app.config['GEMINI_AUDIO_MODEL'] = os.environ.get('GEMINI_AUDIO_MODEL', 'gemini-3.5-flash-lite')
    app.config['MAX_IMAGE_SIZE_MB'] = int(os.environ.get('MAX_IMAGE_SIZE_MB', 5))
    app.config['MAX_AUDIO_SIZE_MB'] = int(os.environ.get('MAX_AUDIO_SIZE_MB', 10))
    app.config['SQLALCHEMY_ENGINE_OPTIONS'] = {
        'pool_recycle': 3600,
        'pool_pre_ping': True
    }

    # CORS Configuration
    CORS(app, resources={
        r"/api/*": {
            "origins": [os.environ.get('FRONTEND_URL', 'http://localhost:5173')],
            "methods": ["GET", "POST", "PUT", "PATCH", "DELETE"],
            "allow_headers": ["Content-Type", "Authorization"]
        }
    })

    # Rate Limiting
    limiter = Limiter(
        key_func=get_remote_address,
        default_limits=["200 per day", "50 per hour"]
    )
    limiter.init_app(app)

    # Initialize extensions
    db.init_app(app)
    migrate.init_app(app, db)

    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.profile import profile_bp
    from app.routes.chat import chat_bp
    from app.routes.history import history_bp
    from app.routes.upload import upload_bp
    from app.routes.transcribe import transcribe_bp
    from app.routes.feedback import feedback_bp
    from app.routes.settings import settings_bp
    from app.routes.system import system_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(profile_bp, url_prefix='/api/profile')
    app.register_blueprint(chat_bp, url_prefix='/api/chat')
    app.register_blueprint(history_bp, url_prefix='/api/history')
    app.register_blueprint(upload_bp, url_prefix='/api/upload')
    app.register_blueprint(transcribe_bp, url_prefix='/api/transcribe')
    app.register_blueprint(feedback_bp, url_prefix='/api/feedback')
    app.register_blueprint(settings_bp, url_prefix='/api/settings')
    app.register_blueprint(system_bp, url_prefix='/api/system')

    # Create tables
    with app.app_context():
        db.create_all()

    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        return {'success': False, 'error': {'code': 'NOT_FOUND', 'message': 'Resource not found'}}, 404

    @app.errorhandler(500)
    def internal_error(error):
        db.session.rollback()
        return {'success': False, 'error': {'code': 'INTERNAL_ERROR', 'message': 'Internal server error'}}, 500

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='127.0.0.1', port=5000)
