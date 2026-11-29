import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.database import DatabaseManager, set_db_manager
from app.main import create_app


@pytest.fixture
def client(tmp_path):
    db_file = tmp_path / "test_researchgraph.db"
    settings = Settings(
        db_backend="sqlite",
        sqlite_path=str(db_file),
        auto_seed_demo=True,
    )
    manager = DatabaseManager(settings)
    set_db_manager(manager)

    app = create_app()
    with TestClient(app) as test_client:
        yield test_client
