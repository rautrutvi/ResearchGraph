import logging
from collections.abc import Generator

from sqlalchemy import Engine, create_engine, event, text
from sqlalchemy.orm import Session, sessionmaker

from app.config import Settings, get_settings
from app.models import (
    AgentRun,
    AgentScore,
    Base,
    Edge,
    Event,
    Memory,
    Node,
    NodeSearch,
    Note,
    ResearchGroup,
    ScoreHistory,
    Tag,
    Workspace,
)

logger = logging.getLogger(__name__)


def _enable_sqlite_foreign_keys(engine: Engine) -> None:
    @event.listens_for(engine, "connect")
    def set_sqlite_pragma(dbapi_connection, _connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()


def create_db_engine(settings: Settings) -> tuple[Engine, str]:
    """Create the SQLAlchemy engine using MySQL primary with optional SQLite fallback."""
    backend = settings.db_backend.lower().strip()

    if backend in ("auto", "mysql"):
        try:
            mysql_engine = create_engine(
                settings.mysql_url,
                pool_pre_ping=True,
                connect_args={"connect_timeout": 2},
            )
            with mysql_engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            logger.info("Connected to MySQL database '%s'", settings.mysql_database)
            return mysql_engine, "mysql"
        except Exception as exc:
            if backend == "mysql":
                raise RuntimeError(
                    f"Failed to connect to MySQL ({settings.mysql_host}:{settings.mysql_port}/{settings.mysql_database}): {exc}"
                ) from exc
            logger.warning(
                "MySQL unavailable (%s); falling back to SQLite at %s",
                exc,
                settings.sqlite_path,
            )

    sqlite_engine = create_engine(
        settings.sqlite_url,
        connect_args={"check_same_thread": False},
    )
    _enable_sqlite_foreign_keys(sqlite_engine)
    logger.info("Using SQLite database at '%s'", settings.sqlite_path)
    return sqlite_engine, "sqlite"


def seed_demo_data(db: Session) -> bool:
    """Seed the initial demo dataset if no workspaces exist yet."""
    if db.query(Workspace.id).first() is not None:
        return False

    ws = Workspace(name="AI Research Project")
    db.add(ws)
    db.flush()

    g1 = ResearchGroup(workspace_id=ws.id, name="Machine Learning", color="blue")
    g2 = ResearchGroup(workspace_id=ws.id, name="Computer Vision", color="orange")
    g3 = ResearchGroup(workspace_id=ws.id, name="Deep Learning", color="green")
    db.add_all([g1, g2, g3])
    db.flush()

    n1 = Node(
        workspace_id=ws.id,
        type="paper",
        title="AI Research Paper",
        preview="Research on artificial intelligence",
        node_metadata='{"authors":"Demo Author","year":2025}',
        category="Machine Learning",
        group_id=g1.id,
        x=100,
        y=150,
        created_by="Reader",
        created_why="Sample research paper",
    )
    n2 = Node(
        workspace_id=ws.id,
        type="dataset",
        title="Image Dataset",
        preview="Dataset containing image information",
        node_metadata='{"format":"CSV"}',
        category="Computer Vision",
        group_id=g2.id,
        x=300,
        y=150,
        created_by="user",
        created_why="Sample dataset",
    )
    n3 = Node(
        workspace_id=ws.id,
        type="note",
        title="Research Notes",
        preview="Important research observations",
        node_metadata="{}",
        category="Deep Learning",
        group_id=g3.id,
        x=500,
        y=150,
        created_by="user",
        created_why="Sample research note",
    )
    n4 = Node(
        workspace_id=ws.id,
        type="question",
        title="Research Question",
        preview="How can AI improve image recognition?",
        node_metadata="{}",
        category="Machine Learning",
        group_id=g1.id,
        x=200,
        y=300,
        created_by="user",
        created_why="Sample research question",
    )
    n5 = Node(
        workspace_id=ws.id,
        type="code",
        title="Experiment Code",
        preview="Sample code for an AI experiment",
        node_metadata="{}",
        category="Deep Learning",
        group_id=g3.id,
        x=400,
        y=300,
        created_by="Experiment Runner",
        created_why="Demo code",
    )
    n6 = Node(
        workspace_id=ws.id,
        type="result",
        title="Experiment Result",
        preview="Sample experiment result for demonstration",
        node_metadata="{}",
        category="Deep Learning",
        group_id=g3.id,
        x=600,
        y=300,
        created_by="Experiment Runner",
        created_why="Demo result",
    )
    db.add_all([n1, n2, n3, n4, n5, n6])
    db.flush()

    db.add_all(
        [
            Edge(
                workspace_id=ws.id,
                from_node=n1.id,
                to_node=n2.id,
                kind="related",
                status="accepted",
                created_by="Linker",
                created_why="Related research material",
            ),
            Edge(
                workspace_id=ws.id,
                from_node=n1.id,
                to_node=n3.id,
                kind="related",
                status="accepted",
                created_by="Linker",
                created_why="Related research notes",
            ),
            Edge(
                workspace_id=ws.id,
                from_node=n1.id,
                to_node=n4.id,
                kind="question_answer",
                status="suggested",
                created_by="Linker",
                created_why="Research question connection",
            ),
            Edge(
                workspace_id=ws.id,
                from_node=n5.id,
                to_node=n6.id,
                kind="experiment_result",
                status="accepted",
                created_by="Experiment Runner",
                created_why="Experiment produced result",
            ),
        ]
    )

    tag_pairs = [
        (n1.id, "AI"),
        (n1.id, "Research"),
        (n1.id, "Machine Learning"),
        (n2.id, "Images"),
        (n2.id, "Dataset"),
        (n3.id, "Deep Learning"),
        (n4.id, "Question"),
        (n5.id, "Experiment"),
    ]
    db.add_all([Tag(node_id=nid, tag=tag) for nid, tag in tag_pairs])

    note_rows = [
        Note(node_id=n1.id, kind="note", text="This paper is related to AI research."),
        Note(node_id=n1.id, kind="highlight", text="Important research topic."),
        Note(node_id=n2.id, kind="comment", text="Dataset used for image recognition."),
        Note(node_id=n3.id, kind="note", text="Important research observations."),
    ]
    db.add_all(note_rows)

    db.add_all(
        [
            AgentRun(
                workspace_id=ws.id,
                agent_name="Reader",
                task_type="paper_analysis",
                action="Analyze research paper",
                reason="Research paper analysis",
                status="done",
                result="Sample analysis completed",
                retries=1,
                rating=4,
            ),
            AgentRun(
                workspace_id=ws.id,
                agent_name="Experiment Runner",
                task_type="run_experiment",
                action="Run AI experiment",
                reason="Researcher approved the plan",
                status="done",
                result="Sample result recorded",
                retries=0,
                rating=5,
            ),
        ]
    )

    db.add_all(
        [
            AgentScore(agent_name="Reader", task_type="paper_analysis", score=0.70, runs_count=1),
            AgentScore(agent_name="Experiment Runner", task_type="run_experiment", score=0.85, runs_count=1),
            AgentScore(agent_name="Debugger", task_type="debugging", score=0.50, runs_count=0),
        ]
    )

    db.add_all(
        [
            ScoreHistory(
                agent_name="Reader",
                task_type="paper_analysis",
                old_score=0.50,
                new_score=0.70,
                why="Sample score improvement",
            ),
            ScoreHistory(
                agent_name="Experiment Runner",
                task_type="run_experiment",
                old_score=0.60,
                new_score=0.85,
                why="Successful sample experiment",
            ),
        ]
    )

    db.add_all(
        [
            Memory(
                workspace_id=ws.id,
                experiment_node_id=n5.id,
                outcome="failure",
                summary="Sample experiment failed due to missing package.",
                agent_name="Experiment Runner",
            ),
            Memory(
                workspace_id=ws.id,
                experiment_node_id=n5.id,
                outcome="fix",
                summary="Installing the required package fixed the issue.",
                agent_name="Debugger",
            ),
        ]
    )

    db.add_all(
        [
            Event(
                workspace_id=ws.id,
                kind="workspace_created",
                payload='{"message":"Research workspace created"}',
            ),
            Event(
                workspace_id=ws.id,
                kind="node_added",
                payload='{"message":"Research paper added"}',
            ),
            Event(
                workspace_id=ws.id,
                kind="agent_action",
                payload='{"agent":"Reader","status":"done"}',
            ),
        ]
    )

    db.flush()

    # Populate node_search index rows
    nodes = [n1, n2, n3, n4, n5, n6]
    notes_by_node: dict[int, list[str]] = {}
    for note in note_rows:
        notes_by_node.setdefault(note.node_id, []).append(note.text)
    tags_by_node: dict[int, list[str]] = {}
    for nid, tag in tag_pairs:
        tags_by_node.setdefault(nid, []).append(tag)

    db.add_all(
        [
            NodeSearch(
                node_id=node.id,
                workspace_id=ws.id,
                title=node.title,
                preview=node.preview,
                notes_text=" ".join(notes_by_node.get(node.id, [])),
                tags_text=" ".join(tags_by_node.get(node.id, [])),
            )
            for node in nodes
        ]
    )

    db.commit()
    return True


class DatabaseManager:
    def __init__(self, settings: Settings | None = None) -> None:
        self.settings = settings or get_settings()
        self.engine, self.dialect = create_db_engine(self.settings)
        self.SessionLocal = sessionmaker(
            bind=self.engine, autoflush=False, autocommit=False, expire_on_commit=False
        )

    def init_db(self) -> None:
        Base.metadata.create_all(bind=self.engine)
        if self.dialect == "mysql":
            # Ensure FULLTEXT index exists if table was created via SQLAlchemy rather than Workbench script
            with self.engine.begin() as conn:
                existing = conn.execute(
                    text(
                        "SELECT COUNT(1) FROM information_schema.STATISTICS "
                        "WHERE table_schema = DATABASE() AND table_name = 'node_search' "
                        "AND index_name = 'idx_fulltext_search'"
                    )
                ).scalar()
                if not existing:
                    conn.execute(
                        text(
                            "ALTER TABLE node_search ADD FULLTEXT INDEX idx_fulltext_search "
                            "(title, preview, notes_text, tags_text)"
                        )
                    )
        if self.settings.auto_seed_demo:
            with self.SessionLocal() as db:
                seed_demo_data(db)


_db_manager: DatabaseManager | None = None


def get_db_manager() -> DatabaseManager:
    global _db_manager
    if _db_manager is None:
        _db_manager = DatabaseManager()
    return _db_manager


def set_db_manager(manager: DatabaseManager) -> None:
    global _db_manager
    _db_manager = manager


def get_db() -> Generator[Session, None, None]:
    manager = get_db_manager()
    db = manager.SessionLocal()
    try:
        yield db
    finally:
        db.close()
