
import sys
from pathlib import Path

# Add backend folder to Python path
BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))

# Load test environment BEFORE importing the application
from dotenv import load_dotenv

TEST_ENV_FILE = BACKEND_DIR / ".env.test"

if not TEST_ENV_FILE.exists():
    raise RuntimeError(
        f"Test environment file not found: {TEST_ENV_FILE}"
    )

load_dotenv(TEST_ENV_FILE, override=True)

import pytest
from sqlalchemy.engine import make_url
from fastapi.testclient import TestClient

from app.main import app
from app.db.session import engine, SessionLocal, get_db
from app.services.expense_service import summary_cache


# Safety check: never run these tests against the development database
database_name = make_url(engine.url).database

if database_name != "spendwise_test":
    raise RuntimeError(
        f"Unsafe test database: {database_name}. "
        "Expected spendwise_test."
    )


@pytest.fixture
def db_session():
    # Open connection and begin outer transaction
    connection = engine.connect()
    transaction = connection.begin()

    # API commits will use savepoints inside the outer transaction
    db = SessionLocal(
        bind=connection,
        join_transaction_mode="create_savepoint",
    )

    try:
        yield db

    finally:
        db.close()

        # Roll back all changes made during this test
        if transaction.is_active:
            transaction.rollback()

        connection.close()


@pytest.fixture
def client(db_session):
    # Preserve any existing dependency overrides
    original_overrides = app.dependency_overrides.copy()

    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db

    try:
        with TestClient(app) as test_client:
            yield test_client

    finally:
        app.dependency_overrides.clear()
        app.dependency_overrides.update(original_overrides)


@pytest.fixture(autouse=True)
def clear_summary_cache():
    # Start every test with an empty summary cache
    summary_cache.clear()

    yield

    # Clean up after every test
    summary_cache.clear()
