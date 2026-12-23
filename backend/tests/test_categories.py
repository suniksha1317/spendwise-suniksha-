
def get_auth_headers(client):
    client.post(
        "/auth/register",
        json={
            "name": "Category Tester",
            "email": "category@example.com",
            "password": "StrongPass123",
        },
    )

    login = client.post(
        "/auth/login",
        json={
            "email": "category@example.com",
            "password": "StrongPass123",
        },
    )

    token = login.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_create_category(client):
    headers = get_auth_headers(client)

    response = client.post(
        "/categories/",
        headers=headers,
        json={"name": "Food"},
    )

    assert response.status_code in (200, 201), response.json()
    assert response.json()["name"] == "Food"


def test_get_categories(client):
    headers = get_auth_headers(client)

    client.post(
        "/categories/",
        headers=headers,
        json={"name": "Travel"},
    )

    response = client.get("/categories/", headers=headers)

    assert response.status_code == 200
    assert any(
        category["name"] == "Travel"
        for category in response.json()
    )


def test_delete_category(client):
    headers = get_auth_headers(client)

    create_response = client.post(
        "/categories/",
        headers=headers,
        json={"name": "Shopping"},
    )

    category_id = create_response.json()["id"]

    response = client.delete(
        f"/categories/{category_id}",
        headers=headers,
    )

    assert response.status_code in (200, 204)
