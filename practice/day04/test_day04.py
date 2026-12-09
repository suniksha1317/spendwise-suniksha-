import pytest
from expenses import Expense
from category import Category
from wallet import Wallet
from exceptions import BudgetExceededError

def create_expense(amount, category="Food",
                   date="2026-12-09",
                   description="Lunch"):

    category_obj = Category(category, 1000)

    return Expense(
        amount,
        category_obj,
        date,
        description
    )


    
    
def test_expense_amount():
    expense = create_expense(500)

    assert expense.amount == 500 
    
def test_expense_category():
    expense = create_expense(500, "Travel")
    assert expense.category.name == "Travel"
    
def test_expense_date():
    expense = create_expense(500, "Travel", '2026-11-28')
    assert expense.date == '2026-11-28'
    
def test_expense_description():
     expense = create_expense(500)
     assert expense.description == "Lunch"
    
def test_category():
    category = Category("Travel", 20000)
    assert category.name == "Travel"
    
def test_category_budget():
    category = Category("Travel", 20000)
    assert category.budget == 20000
    
def test_monthly_total():
    expenses = [
        create_expense(500, date="2026-12-01"),
        create_expense(300, date="2026-12-05")
    ]

    wallet = Wallet(expenses, 5000)

    assert wallet.monthly_total("2026-12") == 800
    

def test_monthly_total_ignores_other_month():
    expenses = [
        create_expense(500, date="2026-12-01"),
        create_expense(300, date="2026-11-05")
    ]

    wallet = Wallet(expenses, 5000)

    assert wallet.monthly_total("2026-12") == 500
    
def test_add_expense():
    wallet = Wallet([], 5000)
    expense = create_expense(500)

    result = wallet.add_expense(expense)

    assert result == "Expense added successfully!"
    assert len(wallet.expenses) == 1
    
def test_budget_exceeded():
    wallet = Wallet([], 1000)
    expense = create_expense(1500)

    with pytest.raises(BudgetExceededError):
        wallet.add_expense(expense)
        
def test_over_budget():
    expenses = [
        create_expense(1500)
    ]

    wallet = Wallet(expenses, 1000)

    assert wallet.over_budget("2026-12") is True