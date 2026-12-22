
from datetime import date
from decimal import Decimal

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    Query
)
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.db.session import get_db
from app.schemas.expense import (
    ExpenseCreate,
    ExpenseUpdate,
    ExpenseResponse,
    PaginatedExpenseResponse,
    MonthlySummaryResponse
)
from app.services import expense_service
from app.core.dependencies import get_current_user
from app.models.user import User


router = APIRouter(
    prefix="/expenses",
    tags=["Expenses"]
)


# 1. CREATE EXPENSE
@router.post(
    "/",
    response_model=ExpenseResponse,
    status_code=status.HTTP_201_CREATED
)
def create_expense(
    data: ExpenseCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        return expense_service.create_expense(
            db, current_user.id, data
        )
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="Database conflict"
        )


# 2. LIST EXPENSES WITH FILTERING AND PAGINATION
@router.get(
    "/",
    response_model=PaginatedExpenseResponse
)
def list_expenses(
    start_date: date | None = None,
    end_date: date | None = None,
    category_id: int | None = None,
    min_amount: Decimal | None = None,
    max_amount: Decimal | None = None,
    sort_by: str = Query(
        "spent_on",
        regex="^(spent_on|amount)$"
    ),
    sort_order: str = Query(
        "desc",
        regex="^(asc|desc)$"
    ),
    search: str | None = None,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=50),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return expense_service.get_expenses(
        db=db,
        user_id=current_user.id,
        start_date=start_date,
        end_date=end_date,
        category_id=category_id,
        min_amount=min_amount,
        max_amount=max_amount,
        sort_by=sort_by,
        sort_order=sort_order,
        search=search,
        page=page,
        size=size
    )


# 3. GET EXPENSE BY ID
@router.get(
    "/{expense_id}",
    response_model=ExpenseResponse
)
def get_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    expense = expense_service.get_expense_by_id(
        db, current_user.id, expense_id
    )

    if not expense:
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    return expense


# 4. UPDATE EXPENSE
@router.put(
    "/{expense_id}",
    response_model=ExpenseResponse
)
def update_expense(
    expense_id: int,
    data: ExpenseUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        expense = expense_service.update_expense(
            db, current_user.id, expense_id, data
        )

        if not expense:
            raise HTTPException(
                status_code=404,
                detail="Expense not found"
            )

        return expense

    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="Database conflict"
        )


# 5. DELETE EXPENSE
@router.delete(
    "/{expense_id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def delete_expense(
    expense_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    deleted = expense_service.delete_expense(
        db, current_user.id, expense_id
    )

    if not deleted:
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    return None


# 6. GET MONTHLY EXPENSE SUMMARY
@router.get(
    "/summary/{month}",
    response_model=MonthlySummaryResponse
)
def monthly_expense_summary(
    month: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Validate month format
    try:
        year, month_number = map(int, month.split("-"))

        if len(month) != 7 or month[4] != "-":
            raise ValueError

        if not (1 <= month_number <= 12):
            raise ValueError

        if not (1 <= year <= 9999):
            raise ValueError

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid month format. Use YYYY-MM."
        )

    return expense_service.get_monthly_summary(
        db=db,
        user_id=current_user.id,
        month=month
    )
    
