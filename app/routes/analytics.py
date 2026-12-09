import datetime
from typing import Optional

from fastapi import APIRouter, Depends
from sqlalchemy import extract, func
from sqlalchemy.orm import Session

from app import models
from app.auth import get_current_user
from app.database import get_db

router = APIRouter(prefix="/analytics", tags=["Analytics"])


def build_filters(user_id: int, start_date, end_date):
    filters = [models.Expense.user_id == user_id]
    if start_date:
        filters.append(models.Expense.date >= start_date)
    if end_date:
        filters.append(models.Expense.date <= end_date)
    return filters


@router.get("/category")
def spending_by_category(
    start_date: Optional[datetime.date] = None,
    end_date: Optional[datetime.date] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    total = func.sum(models.Expense.amount)
    rows = (
        db.query(models.Expense.category, total.label("total"))
        .filter(*build_filters(current_user.id, start_date, end_date))
        .group_by(models.Expense.category)
        .order_by(total.desc())
        .all()
    )
    return [{"category": r.category, "total": round(float(r.total), 2)} for r in rows]


@router.get("/monthly")
def spending_by_month(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    year = extract("year", models.Expense.date)
    month = extract("month", models.Expense.date)
    total = func.sum(models.Expense.amount)
    rows = (
        db.query(year.label("year"), month.label("month"), total.label("total"))
        .filter(models.Expense.user_id == current_user.id)
        .group_by(year, month)
        .order_by(year, month)
        .all()
    )
    return [
        {"month": f"{int(r.year)}-{int(r.month):02d}", "total": round(float(r.total), 2)}
        for r in rows
    ]


@router.get("/summary")
def summary(
    start_date: Optional[datetime.date] = None,
    end_date: Optional[datetime.date] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    filters = build_filters(current_user.id, start_date, end_date)

    total_spent, expense_count = (
        db.query(
            func.coalesce(func.sum(models.Expense.amount), 0),
            func.count(models.Expense.id),
        )
        .filter(*filters)
        .one()
    )

    category_total = func.sum(models.Expense.amount)
    top = (
        db.query(models.Expense.category, category_total.label("total"))
        .filter(*filters)
        .group_by(models.Expense.category)
        .order_by(category_total.desc())
        .first()
    )

    biggest = (
        db.query(models.Expense)
        .filter(*filters)
        .order_by(models.Expense.amount.desc())
        .first()
    )

    total_spent = float(total_spent)
    return {
        "total_spent": round(total_spent, 2),
        "expense_count": expense_count,
        "average_expense": round(total_spent / expense_count, 2) if expense_count else 0,
        "top_category": top.category if top else None,
        "top_category_total": round(float(top.total), 2) if top else 0,
        "highest_expense": (
            {
                "amount": float(biggest.amount),
                "category": biggest.category,
                "note": biggest.note,
                "date": biggest.date.isoformat(),
            }
            if biggest
            else None
        ),
    }