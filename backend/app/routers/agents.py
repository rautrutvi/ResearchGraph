from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AgentRun, AgentScore, ScoreHistory
from app.schemas import (
    AgentRunCreate,
    AgentRunOut,
    AgentRunUpdate,
    AgentScoreOut,
    AgentScoreUpsert,
    ScoreHistoryCreate,
    ScoreHistoryOut,
)
from app.services.common import ensure_workspace_exists, get_or_404

router = APIRouter(tags=["Agents"])


# ------------------------------------------------------------------
# Agent Runs
# ------------------------------------------------------------------


@router.get("/agent-runs", response_model=list[AgentRunOut])
def list_agent_runs(
    workspace_id: int | None = Query(default=None),
    run_status: str | None = Query(default=None, alias="status"),
    agent_name: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = db.query(AgentRun)
    if workspace_id is not None:
        stmt = stmt.filter(AgentRun.workspace_id == workspace_id)
    if run_status is not None:
        stmt = stmt.filter(AgentRun.status == run_status)
    if agent_name is not None:
        stmt = stmt.filter(AgentRun.agent_name == agent_name)
    return stmt.order_by(AgentRun.id.desc()).all()


@router.post(
    "/agent-runs", response_model=AgentRunOut, status_code=status.HTTP_201_CREATED
)
def create_agent_run(payload: AgentRunCreate, db: Session = Depends(get_db)):
    ensure_workspace_exists(db, payload.workspace_id)
    run = AgentRun(
        workspace_id=payload.workspace_id,
        agent_name=payload.agent_name,
        task_type=payload.task_type,
        action=payload.action,
        reason=payload.reason,
        status=payload.status,
        result=payload.result,
        retries=payload.retries,
        rating=payload.rating,
    )
    if payload.status in ("done", "failed", "rejected"):
        run.finished_at = datetime.now(timezone.utc).replace(tzinfo=None)
    db.add(run)
    db.commit()
    db.refresh(run)
    return run


@router.get("/agent-runs/{run_id}", response_model=AgentRunOut)
def get_agent_run(run_id: int, db: Session = Depends(get_db)):
    return get_or_404(db, AgentRun, run_id, "AgentRun")


@router.patch("/agent-runs/{run_id}", response_model=AgentRunOut)
def update_agent_run(
    run_id: int, payload: AgentRunUpdate, db: Session = Depends(get_db)
):
    run = get_or_404(db, AgentRun, run_id, "AgentRun")
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(run, field, value)

    if (
        updates.get("status") in ("done", "failed", "rejected")
        and "finished_at" not in updates
        and run.finished_at is None
    ):
        run.finished_at = datetime.now(timezone.utc).replace(tzinfo=None)

    db.commit()
    db.refresh(run)
    return run


@router.delete("/agent-runs/{run_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_agent_run(run_id: int, db: Session = Depends(get_db)):
    run = get_or_404(db, AgentRun, run_id, "AgentRun")
    db.delete(run)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


# ------------------------------------------------------------------
# Agent Scores & Score History
# ------------------------------------------------------------------


@router.get("/agent-scores", response_model=list[AgentScoreOut])
def list_agent_scores(
    agent_name: str | None = Query(default=None),
    task_type: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = db.query(AgentScore)
    if agent_name is not None:
        stmt = stmt.filter(AgentScore.agent_name == agent_name)
    if task_type is not None:
        stmt = stmt.filter(AgentScore.task_type == task_type)
    return stmt.order_by(AgentScore.agent_name, AgentScore.task_type).all()


@router.put("/agent-scores/{agent_name}/{task_type}", response_model=AgentScoreOut)
def upsert_agent_score(
    agent_name: str,
    task_type: str,
    payload: AgentScoreUpsert,
    db: Session = Depends(get_db),
):
    record = db.get(AgentScore, (agent_name, task_type))
    old_score = record.score if record is not None else None
    if record is None:
        record = AgentScore(
            agent_name=agent_name,
            task_type=task_type,
            score=payload.score,
            runs_count=payload.runs_count,
        )
        db.add(record)
    else:
        record.score = payload.score
        record.runs_count = payload.runs_count

    if payload.why or (old_score is not None and old_score != payload.score):
        db.add(
            ScoreHistory(
                agent_name=agent_name,
                task_type=task_type,
                old_score=old_score,
                new_score=payload.score,
                why=payload.why,
            )
        )

    db.commit()
    db.refresh(record)
    return record


@router.delete(
    "/agent-scores/{agent_name}/{task_type}", status_code=status.HTTP_204_NO_CONTENT
)
def delete_agent_score(
    agent_name: str, task_type: str, db: Session = Depends(get_db)
):
    record = db.get(AgentScore, (agent_name, task_type))
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"AgentScore ({agent_name}, {task_type}) not found",
        )
    db.delete(record)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/score-history", response_model=list[ScoreHistoryOut])
def list_score_history(
    agent_name: str | None = Query(default=None),
    task_type: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    stmt = db.query(ScoreHistory)
    if agent_name is not None:
        stmt = stmt.filter(ScoreHistory.agent_name == agent_name)
    if task_type is not None:
        stmt = stmt.filter(ScoreHistory.task_type == task_type)
    return stmt.order_by(ScoreHistory.id.desc()).all()


@router.post(
    "/score-history",
    response_model=ScoreHistoryOut,
    status_code=status.HTTP_201_CREATED,
)
def create_score_history(payload: ScoreHistoryCreate, db: Session = Depends(get_db)):
    entry = ScoreHistory(
        agent_name=payload.agent_name,
        task_type=payload.task_type,
        old_score=payload.old_score,
        new_score=payload.new_score,
        why=payload.why,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry
