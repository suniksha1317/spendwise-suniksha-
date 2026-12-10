import logging
logging.basicConfig(
    filename="spendwise.log",
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)

logger = logging.getLogger(__name__)
from expenses import Expense
from exceptions import BudgetExceededError
from wallet import Wallet
from category import Category


logger.info("SpendWise application started")


budget = float(input("Enter your monthly budget: "))

wallet = Wallet([], budget)
while True:
    print("\n===== SPENDWISE =====")
    print("1. Add Expenses")
    print("2. View Monthly Total")
    print("3. Check Budget Status")
    print("4. View All Expenses")
    print("5. Exit")

    choice = input("Enter your choice: ")

   
    if choice == "1":
        amount = float(input("Enter expense amount: "))
        category_name = input("Enter category: ")
        category = Category(category_name, budget)
        date = input("Enter date (YYYY-MM-DD): ")
        description = input("Enter description: ")

        expense = Expense(amount, category, date, description)

        try:
            message = wallet.add_expense(expense)
            logger.info(
              "Expense added successfully. Amount: %s, Category: %s",
                  amount,
                  category_name
                 )

            print(message)

        except BudgetExceededError as error:
            logger.warning("Budget exceeded: %s", error)
            print(error)

    elif choice == "2":
        month = input("Enter month (YYYY-MM): ")
        total = wallet.monthly_total(month)
        print("Monthly spending:", total)

    elif choice == "3":
        
       
        month = input("Enter month (YYYY-MM): ")

        if wallet.over_budget(month):
            print("You have exceeded your monthly budget!")
        else:
            print("You are within your budget!")

    elif choice == "4":
        print("\n=======View All Expenses selected==========")

        for expense in wallet.expenses:
            print("\n--------------------")
            print("Amount:", expense.amount)
            print("Category:", expense.category.name)
            print("Date:", expense.date)
            print("Description:", expense.description)
        

    elif choice == "5":
         logger.info("SpendWise application closed")
         print("Thank you for using SpendWise!")
         break

    else:
        print("Invalid choice!")