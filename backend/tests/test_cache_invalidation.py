
from app.services.expense_service import summary_cache


def create_user(client):
    client.post(
        "/auth/register",
        json={
            "name": "Cache Tester",
            "email": "cache@example.com",
            "password": "StrongPass123",
        },
    )

    login = client.post(
        "/auth/login",
        json={
            "email": "cache@example.com",
            "password": "StrongPass123",
        },
    )

    return {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }


def test_cache_invalidated_after_expense_creation(client):
    headers = create_user(client)

    category = client.post(
        "/categories/",
        headers=headers,
        json={"name": "Food"},
    )

    category_id = category.json()["id"]

    # First summary request populates the cache.
    first = client.get(
        "/expenses/summary/2026-12",
        headers=headers,
    )

    assert first.status_code == 200

    # Create an expense.
    expense = client.post(
        "/expenses/",
        headers=headers,
        json={
            "amount": "250.00",
            "spent_on": "2026-12-20",
            "note": "Lunch",
            "category_id": category_id,
        },
    )

    assert expense.status_code in (200, 201), expense.json()

    # Summary should reflect the new expense.
    updated = client.get(
        "/expenses/summary/2026-12",
        headers=headers,
    )

    assert updated.status_code == 200
    assert float(updated.json()["total_expenses"]) == 250.00

def test_cache_invalidated_after_expense_update(client):
    headers = create_user(client)

    category = client.post(
        "/categories/",
        headers=headers,
        json={"name": "Food"},
    )
    category_id = category.json()["id"]

    expense = client.post(
        "/expenses/",
        headers=headers,
        json={
            "amount": "250.00",
            "spent_on": "2026-12-20",
            "note": "Lunch",
            "category_id": category_id,
        },
    )

    assert expense.status_code in (200, 201), expense.json()
    expense_id = expense.json()["id"]

    # Populate cache.
    first = client.get(
        "/expenses/summary/2026-12",
        headers=headers,
    )
    assert float(first.json()["total_expenses"]) == 250.00

    # Update expense.
    updated_expense = client.put(
        f"/expenses/{expense_id}",
        headers=headers,
        json={
            "amount": "500.00",
            "spent_on": "2026-12-20",
            "note": "Updated lunch",
            "category_id": category_id,
        },
    )

    assert updated_expense.status_code == 200, updated_expense.json()

    # Verify updated summary.
    updated_summary = client.get(
        "/expenses/summary/2026-12",
        headers=headers,
    )

    assert float(updated_summary.json()["total_expenses"]) == 500.00


def test_cache_invalidated_after_expense_delete(client):
    headers = create_user(client)

    category = client.post(
        "/categories/",
        headers=headers,
        json={"name": "Food"},
    )
    category_id = category.json()["id"]

    expense = client.post(
        "/expenses/",
        headers=headers,
        json={
            "amount": "300.00",
            "spent_on": "2026-12-20",
            "note": "Dinner",
            "category_id": category_id,
        },
    )

    assert expense.status_code in (200, 201), expense.json()
    expense_id = expense.json()["id"]

    # Populate cache.
    first = client.get(
        "/expenses/summary/2026-12",
        headers=headers,
    )
    assert float(first.json()["total_expenses"]) == 300.00

    # Delete expense.
    deleted = client.delete(
        f"/expenses/{expense_id}",
        headers=headers,
    )

    assert deleted.status_code in (200, 204), deleted.text

    # Verify updated summary.
    updated_summary = client.get(
        "/expenses/summary/2026-12",
        headers=headers,
    )

    assert float(updated_summary.json()["total_expenses"]) == 0.00
