
def create_user(client, name, email):
    client.post(
        "/auth/register",
        json={
            "name": name,
            "email": email,
            "password": "StrongPass123",
        },
    )

    response = client.post(
        "/auth/login",
        json={
            "email": email,
            "password": "StrongPass123",
        },
    )

    assert response.status_code == 200

    return {
        "Authorization": f"Bearer {response.json()['access_token']}"
    }


def test_user_cannot_delete_another_users_category(client):
    user_a = create_user(
        client, "User A", "usera@example.com"
    )

    user_b = create_user(
        client, "User B", "userb@example.com"
    )

    category = client.post(
        "/categories/",
        headers=user_a,
        json={"name": "Food"},
    )

    assert category.status_code in (200, 201)

    category_id = category.json()["id"]

    response = client.delete(
        f"/categories/{category_id}",
        headers=user_b,
    )

    assert response.status_code == 404


def test_user_cannot_delete_another_users_expense(client):
    user_a = create_user(
        client, "User A", "usera2@example.com"
    )

    user_b = create_user(
        client, "User B", "userb2@example.com"
    )

    category = client.post(
        "/categories/",
        headers=user_a,
        json={"name": "Food"},
    )

    category_id = category.json()["id"]

    expense = client.post(
        "/expenses/",
        headers=user_a,
        json={
            "amount": "250.00",
            "spent_on": "2026-12-20",
            "note": "Lunch",
            "category_id": category_id,
        },
    )

    assert expense.status_code in (200, 201), expense.json()

    expense_id = expense.json()["id"]

    response = client.delete(
        f"/expenses/{expense_id}",
        headers=user_b,
    )

    assert response.status_code == 404


def test_user_cannot_use_another_users_category(client):
    user_a = create_user(
        client, "User A", "usera3@example.com"
    )

    user_b = create_user(
        client, "User B", "userb3@example.com"
    )

    category = client.post(
        "/categories/",
        headers=user_a,
        json={"name": "Travel"},
    )

    category_id = category.json()["id"]

    response = client.post(
        "/expenses/",
        headers=user_b,
        json={
            "amount": "500.00",
            "spent_on": "2026-12-20",
            "note": "Travel expense",
            "category_id": category_id,
        },
    )

    assert response.status_code == 404
