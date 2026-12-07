
#Split Bill
def split_bill(total, people):
    """Split a total bill evenly in paise across a number of people and return each share."""

    if people <= 0 or total < 0:
        return []

    total_paise = round(total * 100)
    base_paise = total_paise // people
    remainder = total_paise % people

    shares = []
    for i in range(people):
        if i < remainder:
            share_paise = base_paise + 1
        else:
            share_paise = base_paise
        shares.append(round(share_paise / 100, 2))
    return shares
print(split_bill(1000,3))
print(split_bill.__doc__)

#Percentage of budget spent

def percentage_of_budget(spent, budget):
    """Return the percentage of the monthly budget that has been spent."""
    if budget <= 0 or spent < 0:
        return 0.0
    return round((spent / budget) * 100, 2)
print(percentage_of_budget(1500,6000))
print(percentage_of_budget.__doc__)


#Expenses
def classify_an_expense(amount):
    """Classify an expense amount into 'small', 'medium', or 'large'."""
    if amount <= 0:
        raise ValueError("Amount cannot be less than 0")
    if amount < 500:
        return "Small"
    elif amount <= 2000:
        return "Meduim"
    else:
        return "Large"
print(classify_an_expense(6000)) 


#Total running of expenses
"""Calculate and return the cumulative running total for a list of expenses."""
def running_total(expenses):
    total = 0.0
    history = []
    for expense in expenses:
        total = round(total + expense, 2)
        history.append(total)
    return history
print(running_total([120.50, 45.00, 300.00])) 


#Validating an amount
"""Validating the amount."""
def validate_amount(amount):
    if amount < 0:
        return "Invalid  amount"
    else:
        return "Valid Amount"
print(validate_amount(-636))
print(validate_amount(738))
        