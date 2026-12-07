expenses = [
    ("2026-01-05", 100),
    ("2026-01-15", 200),
    ("2026-02-10", 400),
    ("2026-02-20", 500),
    ("2026-03-05", 100)
]
def highest_spending_month(expenses):
    monthly_totals = {}
    
    for expense in expenses:
        date = expense[0]
        amount = expense[1]
        month = date[:7]
        if month in monthly_totals:
            monthly_totals[month] += amount
        else:
            monthly_totals[month] = amount
            
        if not monthly_totals:
          return None

    highest_month = max(monthly_totals, key=monthly_totals.get)

    highest_amount = monthly_totals[highest_month]

    return highest_month, highest_amount
result = highest_spending_month(expenses)

print("Highest spending month:", result[0])
print("Total spending:", result[1])
    