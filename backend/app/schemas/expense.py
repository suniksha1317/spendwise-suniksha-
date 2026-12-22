from datetime import date
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ExpenseCreate(BaseModel):
    amount: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    spent_on: date
    note: str | None = Field(default=None, max_length=200)
    category_id: int

    @field_validator("spent_on")
    @classmethod
    def validate_spent_on(cls, value):
        if value > date.today():
            raise ValueError("Expense date cannot be in the future")
        return value


class ExpenseUpdate(BaseModel):
    amount: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    spent_on: date
    note: str | None = Field(default=None, max_length=200)
    category_id: int

    @field_validator("spent_on")
    @classmethod
    def validate_spent_on(cls, value):
        if value > date.today():
            raise ValueError("Expense date cannot be in the future")
        return value


class ExpenseResponse(BaseModel):
    id: int
    user_id: int
    category_id: int
    amount: Decimal
    spent_on: date
    note: str | None

    model_config = ConfigDict(from_attributes=True)
    
    
class PaginatedExpenseResponse(BaseModel):
    items: list[ExpenseResponse]
    total: int
    page: int
    size: int


class CategorySummary(BaseModel):
    category: str
    total: Decimal


class MonthlySummaryResponse(BaseModel):
    month: str
    total_expenses: Decimal
    expense_count: int
    category_breakdown: list[CategorySummary]
