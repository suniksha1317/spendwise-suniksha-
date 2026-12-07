def total_spend_per_category(expenses):
    totals = {}
    for expense in expenses:
        category = expense["category"]
        amount = expense["amount"]
        if category in totals:
            
            totals[category] += amount
        else:
            
            totals[category] = amount
        
    return totals
expenses = [
    {"category": "Food", "amount": 250},
    {"category": "Travel", "amount": 100},
    {"category": "Food", "amount": 150},
    {"category": "Travel", "amount": 200}
]

result = total_spend_per_category(expenses)
print(result)

