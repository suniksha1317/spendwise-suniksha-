from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.expense import Expense
from app.models.category import Category
from app.schemas.expense import ExpenseCreate, ExpenseUpdate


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


def get_expenses(db: Session, user_id: int):
    return (
        db.query(Expense)
        .filter(Expense.user_id == user_id)
        .order_by(Expense.spent_on.desc())
        .all()
    )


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
    print("USER ID:", user_id)
    print("CATEGORY ID:", data.category_id)
    print("CATEGORY FOUND:", category)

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