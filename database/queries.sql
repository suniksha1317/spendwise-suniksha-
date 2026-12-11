-- 1. MONTHLY TOTAL PER USER
SELECT
    u.id AS user_id,
    u.name AS user_name,
    TO_CHAR(e.spent_on, 'YYYY-MM') AS month,
    SUM(e.amount) AS monthly_total
FROM users u
JOIN expenses e
    ON u.id = e.user_id
GROUP BY
    u.id,
    u.name,
    TO_CHAR(e.spent_on, 'YYYY-MM')
ORDER BY
    month,
    user_name;

-- 2. SPEND PER CATEGORY FOR A MONTH

SELECT
    c.id AS category_id,
    c.name AS category_name,
    SUM(e.amount) AS total_spent
FROM expenses e
JOIN categories c
    ON e.category_id = c.id
   AND e.user_id = c.user_id
WHERE
    e.spent_on >= DATE '2026-12-01'
    AND e.spent_on < DATE '2027-01-01'
GROUP BY
    c.id,
    c.name
ORDER BY
    total_spent DESC;



-- 3. TOP 5 BIGGEST EXPENSES
SELECT
    e.id AS expense_id,
    u.name AS user_name,
    c.name AS category_name,
    e.amount,
    e.spent_on,
    e.note
FROM expenses e
JOIN users u
    ON e.user_id = u.id
JOIN categories c
    ON e.category_id = c.id
   AND e.user_id = c.user_id
ORDER BY
    e.amount DESC
LIMIT 5;



-- 4. USERS OVER BUDGET
SELECT
    u.id AS user_id,
    u.name AS user_name,
    b.month,
    b.amount AS monthly_budget,
    SUM(e.amount) AS total_spent
FROM budgets b
JOIN users u
    ON b.user_id = u.id
JOIN expenses e
    ON e.user_id = b.user_id
   AND TO_CHAR(e.spent_on, 'YYYY-MM') = b.month
GROUP BY
    u.id,
    u.name,
    b.month,
    b.amount
HAVING
    SUM(e.amount) > b.amount
ORDER BY
    total_spent DESC;



-- 5. DAYS WITH ZERO SPEND IN A MONTH
SELECT
    d.day::DATE AS zero_spend_day
FROM generate_series(
    DATE '2026-12-01',
    DATE '2026-12-31',
    INTERVAL '1 day'
) AS d(day)
LEFT JOIN expenses e
    ON e.spent_on = d.day::DATE
WHERE
    e.id IS NULL
ORDER BY
    zero_spend_day;


-- 6. TOTAL NUMBER OF EXPENSES PER USER
SELECT
    u.id AS user_id,
    u.name AS user_name,
    COUNT(e.id) AS total_expenses
FROM users u
LEFT JOIN expenses e
    ON u.id = e.user_id
GROUP BY
    u.id,
    u.name
ORDER BY
    total_expenses DESC;


-- 7. AVERAGE EXPENSE PER USER AND CATEGORY
SELECT
    u.name AS user_name,
    c.name AS category_name,
    ROUND(AVG(e.amount), 2) AS average_spending
FROM expenses e
JOIN users u
    ON e.user_id = u.id
JOIN categories c
    ON e.category_id = c.id
   AND e.user_id = c.user_id
GROUP BY
    u.id,
    u.name,
    c.id,
    c.name
ORDER BY
    average_spending DESC;



-- 8. LATEST 10 EXPENSES
SELECT
    e.id AS expense_id,
    u.name AS user_name,
    c.name AS category_name,
    e.amount,
    e.spent_on,
    e.note
FROM expenses e
JOIN users u
    ON e.user_id = u.id
JOIN categories c
    ON e.category_id = c.id
   AND e.user_id = c.user_id
ORDER BY
    e.spent_on DESC,
    e.id DESC
LIMIT 10;



-- 9. CATEGORIES THAT HAVE NEVER BEEN USED
SELECT
    c.id AS category_id,
    u.name AS user_name,
    c.name AS category_name
FROM categories c
JOIN users u
    ON c.user_id = u.id
WHERE NOT EXISTS (
    SELECT 1
    FROM expenses e
    WHERE
        e.category_id = c.id
        AND e.user_id = c.user_id
)
ORDER BY
    u.name,
    c.name;


-- 10. MONTHLY BUDGET UTILIZATION
SELECT
    u.name AS user_name,
    b.month,
    b.amount AS monthly_budget,
    COALESCE(SUM(e.amount), 0) AS total_spent,
    ROUND(
        COALESCE(SUM(e.amount), 0) * 100.0 / b.amount,
        2
    ) AS budget_used_percentage
FROM budgets b
JOIN users u
    ON b.user_id = u.id
LEFT JOIN expenses e
    ON e.user_id = b.user_id
   AND TO_CHAR(e.spent_on, 'YYYY-MM') = b.month
GROUP BY
    u.id,
    u.name,
    b.month,
    b.amount
ORDER BY
    budget_used_percentage DESC;
