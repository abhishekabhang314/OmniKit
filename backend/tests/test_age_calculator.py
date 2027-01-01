from fastapi.testclient import TestClient

from main import app

client = TestClient(app)

def test_age_calculator_valid():
    response = client.post("/api/calculators/age", json={"birth_date": "1990-01-01"})
    assert response.status_code == 200
    data = response.json()
    assert "years" in data
    assert "months" in data
    assert "days" in data
    assert "total_days" in data

def test_age_calculator_future_date():
    response = client.post("/api/calculators/age", json={"birth_date": "2999-01-01"})
    assert response.status_code == 422

def test_age_calculator_invalid_format():
    response = client.post("/api/calculators/age", json={"birth_date": "01-01-1990"})
    assert response.status_code == 422

def test_age_uses_the_users_own_date():
    birthday = {"birth_date": "1997-01-02", "as_of": "2027-01-02"}
    data = client.post("/api/calculators/age", json=birthday).json()
    assert (data["years"], data["months"], data["days"]) == (30, 0, 0)

    day_before = {**birthday, "as_of": "2027-01-01"}
    assert client.post("/api/calculators/age", json=day_before).json()["years"] == 29

def test_age_born_on_the_users_today():
    # A date still in the server's future is valid if it is today for the user.
    response = client.post("/api/calculators/age", json={"birth_date": "2999-01-01", "as_of": "2999-01-01"})
    assert response.status_code == 200
    assert response.json()["total_days"] == 0

def test_age_when_a_month_is_shorter_than_the_birth_day():
    cases = [
        ("2000-01-31", "2001-03-01", (1, 1, 1)),
        ("2000-01-31", "2001-02-28", (1, 1, 0)),
        ("2004-02-29", "2005-02-28", (1, 0, 0)),
        ("2000-12-31", "2001-01-30", (0, 0, 30)),
        ("1995-06-14", "2027-01-01", (31, 6, 18)),
    ]
    for born, as_of, expected in cases:
        data = client.post("/api/calculators/age", json={"birth_date": born, "as_of": as_of}).json()
        assert (data["years"], data["months"], data["days"]) == expected, born
