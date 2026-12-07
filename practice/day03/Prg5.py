from decimal import Decimal
expenses = [
    Decimal("104.00"),
    Decimal("100.50"),
    Decimal("200.56"),
    Decimal("50.75"),
    Decimal("89.45"),
    
    ]
total = sum(expenses)
print("Total Spending: ", total)