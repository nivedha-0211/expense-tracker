import datetime
from typing import Literal, Optional

from decimal import Decimal
from pydantic import BaseModel, EmailStr, Field

Category = Literal["Food", "Travel", "Bills", "Shopping", "Health", "Others"]


class UserCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    token_type: str


class ExpenseCreate(BaseModel):
    amount: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    category: Category
    date: datetime.date
    note: Optional[str] = Field(default=None, max_length=255)


class ExpenseOut(BaseModel):
    id: int
    amount: float
    category: str
    date: datetime.date
    note: Optional[str] = None

    model_config = {"from_attributes": True}
