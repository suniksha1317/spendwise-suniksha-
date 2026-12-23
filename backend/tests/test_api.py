import sys
from pathlib import Path

sys.path.insert(
    0,
    str(Path(__file__).resolve().parents[1])
)

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)



def test_health_check(client):
    response = client.get("/health")

    assert response.status_code == 200


def test_auth_me_without_token(client):
    response = client.get("/auth/me")

    assert response.status_code == 401


def test_auth_me_with_invalid_token(client):
    headers = {
        "Authorization": "Bearer invalid.token.value"
    }

    response = client.get("/auth/me", headers=headers)

    assert response.status_code == 401
