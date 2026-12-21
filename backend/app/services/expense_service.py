from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.expense import Expense
from app.models.category import Category
from app.schemas.expense import ExpenseCreate, ExpenseUpdate

from sqlalchemy import asc, desc
from datetime import date
from decimal import Decimal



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

    # Date filters
    if start_date:
        query = query.filter(Expense.spent_on >= start_date)

    if end_date:
        query = query.filter(Expense.spent_on <= end_date)

    # Category filter
    if category_id is not None:
        query = query.filter(Expense.category_id == category_id)

    # Amount filters
    if min_amount is not None:
        query = query.filter(Expense.amount >= min_amount)

    if max_amount is not None:
        query = query.filter(Expense.amount <= max_amount)

    # Search expense notes
    if search:
        query = query.filter(Expense.note.ilike(f"%{search}%"))

    # Count matching records before pagination
    total = query.count()

    # Sorting
    sort_columns = {
        "spent_on": Expense.spent_on,
        "amount": Expense.amount
    }

    sort_column = sort_columns[sort_by]

    if sort_order == "asc":
        query = query.order_by(asc(sort_column), Expense.id.asc())
    else:
        query = query.order_by(desc(sort_column), Expense.id.desc())

    # Pagination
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

    expense.amount = data.amount
    expense.spent_on = data.spent_on
    expense.note = data.note
    expense.category_id = data.category_id

    try:
        db.commit()
        db.refresh(expense)
        return expense
    except IntegrityError:
        db.rollback()
        raise


def delete_expense(db: Session, user_id: int, expense_id: int):
    expense = get_expense_by_id(db, user_id, expense_id)

    if not expense:
        return False

    db.delete(expense)
    db.commit()
    return True