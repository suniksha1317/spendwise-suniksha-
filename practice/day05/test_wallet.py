"""Tests for wallet.py - DO NOT change this file. Fix wallet.py until all tests pass."""
from datetime import date
from decimal import Decimal

import pytest

from wallet import Expense, Wallet, percentage_of_budget, split_bill


def test_decimal_amounts_are_exact():
    w = Wallet(1000)
    w.add_expense(Expense(0.1, "Snacks", date(2026, 12, 1)))
    w.add_expense(Expense(0.2, "Snacks", date(2026, 12, 2)))
    assert w.monthly_total(2026, 12) == Decimal("0.3")


def test_split_bill_adds_up_exactly():
    parts = split_bill(100, 3)
    assert parts == [Decimal("33.34"), Decimal("33.33"), Decimal("33.33")]
    assert sum(parts) == Decimal("100")


def test_split_bill_even():
    assert split_bill(90, 3) == [Decimal("30"), Decimal("30"), Decimal("30")]


def test_percentage_of_budget():
    assert percentage_of_budget(2500, 5000) == 50.0


def test_percentage_with_zero_budget():
    assert percentage_of_budget(100, 0) == 0.0


def test_zero_amount_is_rejected():
    w = Wallet(1000)
    with pytest.raises(ValueError):
        w.add_expense(Expense(0, "Food", date(2026, 12, 1)))


def test_monthly_total_adds_all_expenses():
    w = Wallet(1000)
    w.add_expense(Expense(100, "Food", date(2026, 12, 1)))
    w.add_expense(Expense(250, "Travel", date(2026, 12, 9)))
    w.add_expense(Expense(999, "Food", date(2026, 11, 30)))
    assert w.monthly_total(2026, 12) == Decimal("350")


def test_total_by_category_respects_year():
    w = Wallet(1000)
    w.add_expense(Expense(100, "Food", date(2026, 12, 1)))
    w.add_expense(Expense(50, "Food", date(2025, 12, 1)))
    assert w.total_by_category(2026, 12) == {"Food": Decimal("100")}


def test_spending_exactly_the_budget_is_not_over():
    w = Wallet(1000)
    w.add_expense(Expense(1000, "Rent", date(2026, 12, 1)))
    assert w.over_budget(2026, 12) is False


def test_spending_more_than_budget_is_over():
    w = Wallet(1000)
    w.add_expense(Expense(1000.5, "Rent", date(2026, 12, 1)))
    assert w.over_budget(2026, 12) is True


def test_top_expenses_biggest_first():
    w = Wallet(5000)
    for amount in (100, 900, 50, 400):
        w.add_expense(Expense(amount, "Misc", date(2026, 12, 1)))
    assert [e.amount for e in w.top_expenses(2)] == [Decimal("900"), Decimal("400")]


def test_csv_round_trip(tmp_path):
    w = Wallet(1000)
    w.add_expense(Expense(120.5, "Food", date(2026, 12, 3), "lunch"))
    path = tmp_path / "expenses.csv"
    w.export_csv(path)

    fresh = Wallet(1000)
    fresh.import_csv(path)
    assert fresh.monthly_total(2026, 12) == Decimal("120.5")
