
import re

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.budget import BudgetCreate, BudgetResponse
from app.services import budget_service


router = APIRouter(
    prefix="/budgets",
    tags=["Budgets"]
)


def validate_month(month: str):
    if not re.fullmatch(r"\d{4}-(0[1-9]|1[0-2])", month):
        raise HTTPException(
            status_code=422,
            detail="Month must be in YYYY-MM format"
        )


@router.get("/{month}", response_model=BudgetResponse)
def get_budget(
    month: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    validate_month(month)

    budget = budget_service.get_budget(
        db, current_user.id, month
    )

    if budget is None:
        raise HTTPException(
            status_code=404,
            detail="Budget not found"
        )

    return budget


@router.put("/{month}", response_model=BudgetResponse)
def create_or_update_budget(
    month: str,
    data: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    validate_month(month)

    return budget_service.create_or_update_budget(
        db=db,
        user_id=current_user.id,
        month=month,
        amount=data.amount
    )

@router.delete("/{month}", status_code=204)
def delete_budget(
    month: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    validate_month(month)

    budget = budget_service.get_budget(
        db, current_user.id, month
    )

    if budget is None:
        raise HTTPException(
            status_code=404,
            detail="Budget not found"
        )

    db.delete(budget)
    db.commit()

    return None