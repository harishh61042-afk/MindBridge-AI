import os

from app import create_app

load_dotenv = None  # app/__init__.py handles dotenv loading

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='127.0.0.1', port=5000)
