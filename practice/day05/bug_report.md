# Bug Report: SpendWise Debugging Drill

**Name:** Suniksha Jujare
**Date:** 09-12-2026
**Total time taken:** 3 Hrs

| # | File : Line | Failing test / symptom | Root cause (in my own words) | What I changed | How I found it (where was my breakpoint? what did I watch?) | Time taken |
|---|---|---|---|---|---|---|
| 1 | wallet.py : 42 |test_wallet.py:32 failed with ZeroDivisionError|Budget was zero, causing a division-by-zero error|Added if budget <= 0: return 0.0 before the division |Set a breakpoint inside percentage_of_budget() and watched the values of spent and budget. Identified that budget was 0 and the division caused the error| 5 minutes  |
| 2 | wallet.py : 25 | test_decimal_amounts_are_exact failed | used normal division instead of integer division causing incoorect decimal values  | changed / to // and used Decimal| Set breakpoint inside split_bill() and watched total_paise, share and remainder. | 15 min  |
| 3 | wallet.py:35  |test_zero_amount_is_rejected failed|The condition rejected negative amounts but allowed zero amounts|Changed expense.amount < 0 to expense.amount <= 0 |Set breakpoint inside add_expense() and checked the expense amount and condition. |10 min  |
| 4 |wallet.py : 58 | test_monthly_total_adds_all_expenses| I was replacing the previous total instead of adding each expense|Changed total = e.amount to total += e.amount|Set breakpoint inside monthly_total() and watched how total changed during each loop iteration|20 min  |
| 5 | wallet.py :68 |test_total_by_category_respects_year failed |I checked only the month and forgot to check the year|Added e.spent_on.year == year to the condition|Set breakpoint inside total_by_category() and watched the year and month of each expense | 34 min |
| 6 | wallet.py : 75 |test_spending_exactly_the_budget_is_not_over failed |Used >=, which considered spending exactly equal to the budget as over budget|Changed >= to > |Set breakpoint inside over_budget() and watched the monthly total and budget values.  |25 min  |
| 7 |wallet.py : 80 |test_top_expenses_biggest_first failed|Sorting was in ascending order, showing the smallest expenses first|Added reverse=True to the sorted function| Set breakpoint inside top_expenses() and watched the sorted expense amounts. |15 min  |
| 8 |wallet.py : 99  |test_csv_round_trip failed  |The imported date was stored as a string instead of a date object. |Used date.fromisoformat() to convert the string into a date.  |Set breakpoint inside import_csv() and checked the type and value of spent_on.  |35 min |
| 9 |wallet.py : 23  |test_split_bill_adds_up_exactly failed  |Normal division produced fractional paise values instead of distributing whole paise correctly. |Used integer division //, remainder % and Decimal to distribute the extra paise.  |Set breakpoint inside split_bill() and watched total_paise, share, remainder and individual split amounts.  |20 min  |

## What I learned today
- Learned how to debug Python programs using breakpoints and variable inspection.
- Understood how to identify root causes of failing pytest test cases.
- Practised handling Decimal values accurately in calculations.
- Learned to validate inputs and handle edge cases like zero values.
- Improved my understanding of lists, sorting, date handling, and CSV import/export.
- Learned how to fix bugs, rerun pytest, and verify that all test cases pass

