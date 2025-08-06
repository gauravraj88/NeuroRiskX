# NeuroRiskX Backend

This is the FastAPI backend for the NeuroRiskX stroke risk prediction system.


## Setup

1. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Add your ML model:
- Place your trained model file (`stroke_prediction_model.pkl`) in the `model/` directory

4. Start the server:
```bash
uvicorn main:app --reload
```

The API will be available at `http://localhost:8000`

## API Documentation

Once the server is running, you can access:
- Interactive API docs: `http://localhost:8000/docs`
- Alternative API docs: `http://localhost:8000/redoc`

## Endpoints

- POST `/register` - Register new user
- POST `/token` - Login and get access token
- POST `/predict` - Get stroke risk prediction

## Security

The API uses JWT tokens for authentication. To make requests to protected endpoints:
1. Get a token via the `/token` endpoint
2. Include the token in the Authorization header:
   `Authorization: Bearer <your_token>`