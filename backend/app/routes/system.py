from flask import Blueprint, jsonify
from sqlalchemy import text
from app import db

system_bp = Blueprint('system', __name__)

@system_bp.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'healthy',
        'service': 'MindBridge AI',
        'version': '1.0.0'
    })

@system_bp.route('/ready', methods=['GET'])
def ready():
    try:
        # Check database connection
        db.session.execute(text('SELECT 1'))
        db.session.commit()
        return jsonify({
            'status': 'ready',
            'database': 'connected',
            'service': 'MindBridge AI'
        })
    except Exception as e:
        return jsonify({
            'status': 'not_ready',
            'database': 'disconnected',
            'error': str(e)
        }), 503
