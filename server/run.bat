@echo off
call .venv\Scripts\activate
uvicorn app.main:app --host localhost --port 8000 --reload