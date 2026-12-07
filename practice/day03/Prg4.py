import csv

expenses = [
    ["2026-01-05", "Food", 500],
    ["2026-01-06", "Travel", 200],
    ["2026-01-07", "Bills", 1000]
]
with open("expenses.csv", "w", newline="") as file:

    writer = csv.writer(file)

    writer.writerow(["Date", "Category", "Amount"])

    writer.writerows(expenses)

print("CSV file created successfully!")