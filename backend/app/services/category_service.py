
from sqlalchemy.orm import Session

from app.models.category import Category
from app.schemas.category import CategoryCreate
from app.schemas.category import CategoryCreate, CategoryUpdate
from app.models.expense import Expense


def create_category(db: Session, user_id: int, data: CategoryCreate):
    category = Category(
        user_id=user_id,
        name=data.name
    )

    db.add(category)
    db.commit()
    db.refresh(category)

    return category


def get_categories(db: Session, user_id: int):
    return (
        db.query(Category)
        .filter(Category.user_id == user_id)
        .order_by(Category.name.asc())
        .all()
    )


def update_category(
    db: Session,
    user_id: int,
    category_id: int,
    data: CategoryUpdate
):
    category = db.query(Category).filter(
        Category.id == category_id,
        Category.user_id == user_id
    ).first()

    if not category:
        return None

    category.name = data.name

    db.commit()
    db.refresh(category)

    return category


def delete_category(db: Session, user_id: int, category_id: int):
    category = db.query(Category).filter(
        Category.id == category_id,
        Category.user_id == user_id
    ).first()

    if not category:
        return "not_found"

    has_expenses = db.query(Expense).filter(
        Expense.category_id == category_id,
        Expense.user_id == user_id
    ).first()

    if has_expenses:
        return "has_expenses"

    db.delete(category)
    db.commit()

    return "deleted"
