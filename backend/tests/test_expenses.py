
def get_auth_headers(client):
    client.post(
        "/auth/register",
        json={
            "name": "Expense Tester",
            "email": "expense@example.com",
            "password": "StrongPass123",
        },
    )

    login = client.post(
        "/auth/login",
        json={
            "email": "expense@example.com",
            "password": "StrongPass123",
        },
    )

    token = login.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def create_category(client, headers):
    response = client.post(
        "/categories/",
        headers=headers,
        json={"name": "Food"},
    )

    assert response.status_code in (200, 201), response.json()
    return response.json()["id"]


def create_expense(client, headers, category_id, amount="250.50"):
    return client.post(
        "/expenses/",
        headers=headers,
        json={
            "amount": amount,
            "spent_on": "2026-12-20",
            "note": "Test expense",
            "category_id": category_id,
        },
    )


def test_create_expense(client):
    headers = get_auth_headers(client)
    category_id = create_category(client, headers)

    response = create_expense(client, headers, category_id)

    assert response.status_code in (200, 201), response.json()
    assert float(response.json()["amount"]) == 250.50
    assert response.json()["category_id"] == category_id


def test_get_expenses(client):
    headers = get_auth_headers(client)
    category_id = create_category(client, headers)

    create_expense(client, headers, category_id, "150.00")

    response = client.get("/expenses/", headers=headers)

    assert response.status_code == 200


def test_update_expense(client):
    headers = get_auth_headers(client)
    category_id = create_category(client, headers)

    create_response = create_expense(
        client, headers, category_id, "100.00"
    )

    assert create_response.status_code in (200, 201), create_response.json()
    expense_id = create_response.json()["id"]

    response = client.put(
        f"/expenses/{expense_id}",
        headers=headers,
        json={
            "amount": "200.00",
            "spent_on": "2026-12-20",
            "note": "Updated expense",
            "category_id": category_id,
        },
    )

    assert response.status_code == 200, response.json()
    assert float(response.json()["amount"]) == 200.00


def test_delete_expense(client):
    headers = get_auth_headers(client)
    category_id = create_category(client, headers)

    create_response = create_expense(
        client, headers, category_id, "300.00"
    )

    assert create_response.status_code in (200, 201), create_response.json()
    expense_id = create_response.json()["id"]

    response = client.delete(
        f"/expenses/{expense_id}",
        headers=headers,
    )

    assert response.status_code in (200, 204)


def test_create_expense_without_authentication(client):
    response = client.post(
        "/expenses/",
        json={
            "amount": "100.00",
            "spent_on": "2026-12-20",
            "note": "Unauthorized expense",
            "category_id": 1,
        },
    )

    assert response.status_code == 401


def test_create_expense_with_invalid_amount(client):
    headers = get_auth_headers(client)
    category_id = create_category(client, headers)

    response = create_expense(
        client,
        headers,
        category_id,
        "-100.00",
    )

    assert response.status_code == 422
