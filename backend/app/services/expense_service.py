
from datetime import date
from decimal import Decimal

from sqlalchemy import asc, desc, func
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.core.cache import TTLCache
from app.models.expense import Expense
from app.models.category import Category
from app.schemas.expense import ExpenseCreate, ExpenseUpdate


# Shared monthly summary cache
summary_cache = TTLCache()

# Cache expires after 5 minutes
SUMMARY_CACHE_TTL = 300


def create_expense(db: Session, user_id: int, data: ExpenseCreate):
    category = db.query(Category).filter(
        Category.id == data.category_id,
        Category.user_id == user_id
    ).first()

    if not category:
        raise ValueError("Category not found")

    expense = Expense(
        user_id=user_id,
        category_id=data.category_id,
        amount=data.amount,
        spent_on=data.spent_on,
        note=data.note
    )

    try:
        db.add(expense)
        db.commit()
        db.refresh(expense)

        # Invalidate affected monthly summary
        summary_cache.delete((user_id, expense.spent_on.strftime("%Y-%m")))

        return expense

    except IntegrityError:
        db.rollback()
        raise


def get_expenses(
    db: Session,
    user_id: int,
    start_date: date | None = None,
    end_date: date | None = None,
    category_id: int | None = None,
    min_amount: Decimal | None = None,
    max_amount: Decimal | None = None,
    sort_by: str = "spent_on",
    sort_order: str = "desc",
    search: str | None = None,
    page: int = 1,
    size: int = 10
):
    query = db.query(Expense).filter(
        Expense.user_id == user_id
    )

    if start_date:
        query = query.filter(Expense.spent_on >= start_date)

    if end_date:
        query = query.filter(Expense.spent_on <= end_date)

    if category_id is not None:
        query = query.filter(Expense.category_id == category_id)

    if min_amount is not None:
        query = query.filter(Expense.amount >= min_amount)

    if max_amount is not None:
        query = query.filter(Expense.amount <= max_amount)

    if search:
        query = query.filter(Expense.note.ilike(f"%{search}%"))

    total = query.count()

    sort_columns = {
        "spent_on": Expense.spent_on,
        "amount": Expense.amount
    }

    sort_column = sort_columns[sort_by]

    if sort_order == "asc":
        query = query.order_by(asc(sort_column), Expense.id.asc())
    else:
        query = query.order_by(desc(sort_column), Expense.id.desc())

    offset = (page - 1) * size

    items = query.offset(offset).limit(size).all()

    return {
        "items": items,
        "total": total,
        "page": page,
        "size": size
    }


def get_expense_by_id(db: Session, user_id: int, expense_id: int):
    return db.query(Expense).filter(
        Expense.id == expense_id,
        Expense.user_id == user_id
    ).first()


def update_expense(
    db: Session,
    user_id: int,
    expense_id: int,
    data: ExpenseUpdate
):
    expense = get_expense_by_id(db, user_id, expense_id)

    if not expense:
        return None

    category = db.query(Category).filter(
        Category.id == data.category_id,
        Category.user_id == user_id
    ).first()

    if not category:
        raise ValueError("Category not found")

    old_month = expense.spent_on.strftime("%Y-%m")

    expense.amount = data.amount
    expense.spent_on = data.spent_on
    expense.note = data.note
    expense.category_id = data.category_id

    try:
        db.commit()
        db.refresh(expense)

        # Invalidate both old and new months
        new_month = expense.spent_on.strftime("%Y-%m")

        summary_cache.delete((user_id, old_month))
        summary_cache.delete((user_id, new_month))

        return expense

    except IntegrityError:
        db.rollback()
        raise


def delete_expense(db: Session, user_id: int, expense_id: int):
    expense = get_expense_by_id(db, user_id, expense_id)

    if not expense:
        return False

    month = expense.spent_on.strftime("%Y-%m")

    db.delete(expense)
    db.commit()

    # Invalidate affected monthly summary
    summary_cache.delete((user_id, month))

    return True


def get_monthly_summary(db: Session, user_id: int, month: str):

    # 1. Check cache first
    cache_key = (user_id, month)

    cached_summary = summary_cache.get(cache_key)

    if cached_summary is not None:
        return cached_summary

    # 2. Calculate selected month's date range
    year, month_number = map(int, month.split("-"))

    start_date = date(year, month_number, 1)

    if month_number == 12:
        end_date = date(year + 1, 1, 1)
    else:
        end_date = date(year, month_number + 1, 1)

    # 3. Calculate total expenses
    total_expenses = db.query(
        func.coalesce(func.sum(Expense.amount), 0)
    ).filter(
        Expense.user_id == user_id,
        Expense.spent_on >= start_date,
        Expense.spent_on < end_date
    ).scalar()

    # 4. Count expenses
    expense_count = db.query(
        func.count(Expense.id)
    ).filter(
        Expense.user_id == user_id,
        Expense.spent_on >= start_date,
        Expense.spent_on < end_date
    ).scalar()

    # 5. Calculate category-wise expenses
    category_breakdown = db.query(
        Category.name,
        func.sum(Expense.amount)
    ).join(
        Category,
        Expense.category_id == Category.id
    ).filter(
        Expense.user_id == user_id,
        Expense.spent_on >= start_date,
        Expense.spent_on < end_date
    ).group_by(
        Category.name
    ).all()

    # 6. Prepare response
    summary = {
        "month": month,
        "total_expenses": total_expenses,
        "expense_count": expense_count,
        "category_breakdown": [
            {
                "category": category,
                "total": total
            }
            for category, total in category_breakdown
        ]
    }

    # 7. Store result for 5 minutes
    summary_cache.set(
        cache_key,
        summary,
        SUMMARY_CACHE_TTL
    )

    return summary
