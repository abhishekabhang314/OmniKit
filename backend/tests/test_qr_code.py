from fastapi.testclient import TestClient

from main import app

client = TestClient(app)

def test_qr_code_basic():
    response = client.post("/api/generators/qr-code", json={"content": "https://example.com"})
    assert response.status_code == 200
    data = response.json()
    assert data["image_base64"].startswith("data:image/png;base64,")

def test_qr_code_empty_content():
    response = client.post("/api/generators/qr-code", json={"content": ""})
    assert response.status_code == 422  # Validation error

def test_qr_code_too_long():
    response = client.post(
        "/api/generators/qr-code",
        json={"content": "a" * 3000},
        headers={"Origin": "http://localhost:5173"},
    )
    assert response.status_code == 422
    assert "too long" in response.json()["detail"]
    # Without this header browsers report a network failure instead.
    assert "access-control-allow-origin" in response.headers
