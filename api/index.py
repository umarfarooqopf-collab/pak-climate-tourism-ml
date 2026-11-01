"""
Vercel serverless function entrypoint for FastAPI.
Exposes the FastAPI instance 'app' defined in main.py.
"""
try:
    from .main import app
except ImportError:
    from main import app

