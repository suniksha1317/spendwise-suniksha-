import logging

logger = logging.getLogger(__name__)


from exceptions import BudgetExceededError


class Wallet:
    def __init__(self, expenses, budget):
        self.expenses = expenses
        self.budget = budget

    def add_expense(self, expense):
        month = expense.date[:7]
        total = self.monthly_total(month)

        if total + expense.amount > self.budget:
            raise BudgetExceededError(
                "Warning: Monthly budget exceeded!"
            )

        self.expenses.append(expense)
        logger.info(
    "Expense recorded: Amount=%s, Category=%s",
    expense.amount,
    expense.category.name
)

        return "Expense added successfully!"

    def monthly_total(self, month):
        total = 0

        for expense in self.expenses:
            if expense.date.startswith(month):
                total += expense.amount

        return total

    def over_budget(self, month):
        return self.monthly_total(month) > self.budget
