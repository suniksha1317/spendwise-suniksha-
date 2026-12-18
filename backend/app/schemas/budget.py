
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class BudgetCreate(BaseModel):
    amount: Decimal = Field(
        gt=0,
        max_digits=10,
        decimal_places=2
    )


class BudgetUpdate(BaseModel):
    amount: Decimal = Field(
        gt=0,
        max_digits=10,
        decimal_places=2
    )


class BudgetResponse(BaseModel):
    id: int
    user_id: int
    month: str
    amount: Decimal

    model_config = ConfigDict(from_attributes=True)
