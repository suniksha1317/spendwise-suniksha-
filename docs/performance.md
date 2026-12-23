# Database Performance Optimization – P2-T23

## 1. Dataset

- Total expenses: 50,003
- Users with expenses: 3
- Categories used: 7

## 2. Composite Index

Created a composite index on `expenses(user_id, spent_on)`.

```sql
CREATE INDEX ix_expenses_user_id_spent_on
ON expenses (user_id, spent_on);
```

## 3. Performance Comparison

| Metric | Before | After |
|---|---:|---:|
| Scan type | Sequential Scan | Index Scan |
| Execution time | 13.369 ms | 4.418 ms |
| Matching rows | 25,002 | 25,002 |

Performance improvement: approximately 66.96% reduction in execution time.

## 4. SQL Aggregation

Used SQL `SUM()`, `COUNT()` and `GROUP BY` to calculate user-wise expense totals directly in PostgreSQL without Python loops.

| User ID | Expense Count | Total Expenses |
|---|---:|---:|
| 1 | 25,002 | 62,500,901.00 |
| 2 | 25,000 | 62,502,500.00 |
| 5 | 1 | 250.00 |

## 5. Conclusion

Successfully implemented and tested the composite index. Query execution time decreased from 13.369 ms to 4.418 ms. SQL aggregation was also verified on 50,003 expense records.