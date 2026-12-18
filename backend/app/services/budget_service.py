
from sqlalchemy.orm import Session

from app.models.budget import Budget


def get_budget(db: Session, user_id: int, month: str):
    return (
        db.query(Budget)
        .filter(
            Budget.user_id == user_id,
            Budget.month == month
        )
        .first()
    )


def create_or_update_budget(
    db: Session,
    user_id: int,
    month: str,
    amount
):
    budget = get_budget(db, user_id, month)

    if budget:
        budget.amount = amount
    else:
        budget = Budget(
            user_id=user_id,
            month=month,
            amount=amount
        )
        db.add(budget)

    db.commit()
    db.refresh(budget)

    return budget
