"""SpendWise - mini expense module (Day 5 Debugging Drill).

Run the demo:   python wallet.py
Run the tests:  python -m pytest -v
"""
import csv
from datetime import date
from decimal import Decimal


class Expense:
    def __init__(self, amount, category, spent_on, note=""):
        self.amount = Decimal(str(amount))
        self.category = category
        self.spent_on = spent_on
        self.note = note


def split_bill(total, people):
    """Split total rupees between people.

    Returns Decimal amounts that add up EXACTLY to total.
    Extra paise go to the first people in the list:
    split_bill(100, 3) -> [33.34, 33.33, 33.33]
    """
    if people <= 0:
        raise ValueError("people must be at least 1")
    total_paise = int(Decimal(str(total)) * 100)
    # FIX 2: Used integer division and Decimal to avoid floating-point precision errors during bill splitting.
    share = total_paise // people
    remainder = total_paise % people
    result = []
    for i in range(people):
        # FIX 9: Distributed the remaining paise among the first participants to ensure the split adds up exactly.
        paise = share + (1 if i < remainder else 0)
        result.append(Decimal(paise) / 100)
    return result


def percentage_of_budget(spent, budget):
    """Percent of the budget used, rounded to 1 decimal. A budget of 0 returns 0.0."""
    # FIX 1: Added a condition to check if budget is zero or negative and return 0.0 to prevent ZeroDivisionError.

    if budget<=0:
        return 0.0
    return round(float(spent) / float(budget) * 100, 1)


class Wallet:
    def __init__(self, monthly_budget):
        self.monthly_budget = Decimal(str(monthly_budget))
        self.expenses = []

    def add_expense(self, expense):
        """Amount must be greater than zero."""
        # FIX 3: Changed the condition from amount < 0 to amount <= 0 to reject zero as well as negative amounts.
        if expense.amount <= 0:
            raise ValueError("Amount must be greater than zero")
        self.expenses.append(expense)

    def monthly_total(self, year, month):
        total = Decimal("0")
        for e in self.expenses:
            if e.spent_on.year == year and e.spent_on.month == month:
    # FIX 4: Changed total = e.amount to total += e.amount to calculate total accumulated amount.
                total += e.amount
        return total

    def total_by_category(self, year, month):
        """{category: total} for one month of one year."""
        totals = {}
        for e in self.expenses:
    # FIX 5: Added a year condition along with the month condition to get expenses for the selected month and year.
            if e.spent_on.year == year and e.spent_on.month == month:
                totals[e.category] = totals.get(e.category, Decimal("0")) + e.amount
        return totals

    def over_budget(self, year, month):
        """True only when spending is MORE than the budget (exactly equal is fine)."""
    # FIX 6: Changed the comparison operator from >= to > so spending exactly equal to the budget is not considered over budget.
        return self.monthly_total(year, month) > self.monthly_budget

    def top_expenses(self, n=3):
        """The n biggest expenses, biggest first."""
        # FIX 7: Added reverse=True to sort expenses in descending order to display the highest expenses first.
        return sorted(self.expenses, key=lambda e: e.amount, reverse=True)[:n]

    def export_csv(self, path):
        with open(path, "w", newline="", encoding="utf-8") as f:
            writer = csv.writer(f)
            writer.writerow(["amount", "category", "spent_on", "note"])
            for e in self.expenses:
                writer.writerow([e.amount, e.category, e.spent_on.isoformat(), e.note])

    def import_csv(self, path):
        with open(path, newline="", encoding="utf-8") as f:
            for row in csv.DictReader(f):
         # FIX 8: Used date.fromisoformat() to convert the imported date string into a proper date object.
                spent_on = date.fromisoformat(row["spent_on"])
                self.add_expense(Expense(row["amount"], row["category"], spent_on, row["note"]))


def main():
    wallet = Wallet(monthly_budget=5000)
    wallet.add_expense(Expense(0.1, "Snacks", date(2026, 12, 2)))
    wallet.add_expense(Expense(0.2, "Snacks", date(2026, 12, 3)))
    wallet.add_expense(Expense(1200, "Food", date(2026, 12, 4)))
    wallet.add_expense(Expense(3799.7, "Rent", date(2026, 12, 5)))

    print("December total: Rs", wallet.monthly_total(2026, 12))
    print("Over budget?", wallet.over_budget(2026, 12))
    print("Split Rs 100 in 3:", split_bill(100, 3))
    print("Budget used:", percentage_of_budget(2500, 5000), "%")
    print("Biggest expense:", wallet.top_expenses(1)[0].category)


if __name__ == "__main__":
    main()
