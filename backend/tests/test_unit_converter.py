from fastapi.testclient import TestClient

from main import app

client = TestClient(app)

def test_unit_converter_valid():
    response = client.post("/api/converters/unit", json={
        "value": 1,
        "from_unit": "kilometer",
        "to_unit": "meter"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["result"] == 1000.0
    assert data["from_unit"] == "kilometer"
    assert data["to_unit"] == "meter"

def test_unit_converter_temperature():
    response = client.post("/api/converters/unit", json={
        "value": 100,
        "from_unit": "celsius",
        "to_unit": "fahrenheit"
    })
    assert response.status_code == 200
    assert response.json()["result"] == 212.0

def test_unit_converter_supported():
    response = client.get("/api/converters/unit/supported")
    assert response.status_code == 200
    data = response.json()
    assert "length" in data
    assert "weight" in data
    assert "temperature" in data

def test_unit_convert_incompatible_units():
    response = client.post("/api/converters/unit", json={"value": 1, "from_unit": "meter", "to_unit": "kilogram"})
    assert response.status_code == 422

def test_results_too_large_to_send_are_rejected_clearly():
    for path, body in (
        ("converters/unit", {"value": 1e308, "from_unit": "kilometer", "to_unit": "millimeter"}),
        ("calculators/emi", {"principal": 1e308, "annual_rate": 20, "tenure_months": 360}),
        ("calculators/bmi", {"weight_kg": 1e308, "height_cm": 0.01}),
    ):
        response = client.post(f"/api/{path}", json=body)
        assert response.status_code == 422, path
        assert "too large" in response.json()["detail"], path

def test_bugs_are_not_reported_as_bad_input(monkeypatch):
    def broken(request):
        raise ValueError("internal detail")
    monkeypatch.setattr("routers.converters.convert_unit", broken)
    body = {"value": 1, "from_unit": "meter", "to_unit": "foot"}
    response = TestClient(app, raise_server_exceptions=False).post("/api/converters/unit", json=body)
    assert response.status_code == 500
    assert "internal detail" not in response.text
