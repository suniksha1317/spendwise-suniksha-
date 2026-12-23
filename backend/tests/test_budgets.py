
def get_auth_headers(client):
    client.post(
        "/auth/register",
        json={
            "name": "Budget Tester",
            "email": "budget@example.com",
            "password": "StrongPass123",
        },
    )

    login = client.post(
        "/auth/login",
        json={
            "email": "budget@example.com",
            "password": "StrongPass123",
        },
    )

    token = login.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_create_budget(client):
    headers = get_auth_headers(client)

    response = client.put(
        "/budgets/2026-12",
        headers=headers,
        json={"amount": "10000.00"},
    )

    assert response.status_code in (200, 201), response.json()
    assert response.json()["month"] == "2026-12"


def test_get_budget(client):
    headers = get_auth_headers(client)

    client.put(
        "/budgets/2026-12",
        headers=headers,
        json={"amount": "10000.00"},
    )

    response = client.get(
        "/budgets/2026-12",
        headers=headers,
    )

    assert response.status_code == 200
    assert response.json()["month"] == "2026-12"


def test_get_budget_without_authentication(client):
    response = client.get("/budgets/2026-12")

    assert response.status_code == 401
