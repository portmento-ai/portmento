# activate venv
source .venv/bin/activate

python -m uvicorn api.main:app --reload --port 8000
