-- 1. INSERT USERS

INSERT INTO users (name, email, password_hash)
VALUES
('Suniksha', 'suniksha@example.com', 'sample_hash_1'),
('Vandana', 'vandana@example.com', 'sample_hash_2');


-- 2. INSERT CATEGORIES

INSERT INTO categories (user_id, name)
SELECT u.id, c.name
FROM users u
CROSS JOIN (
    VALUES
        ('Food'),
        ('Travel'),
        ('Shopping')
) AS c(name)
WHERE u.email IN (
    'suniksha@example.com',
    'vandana@example.com'
);


-- 3. INSERT REFRESH TOKENS

INSERT INTO refresh_tokens
    (user_id, token_hash, expires_at)
SELECT
    id,
    'sample_token_hash_' || id,
    CURRENT_TIMESTAMP + INTERVAL '7 days'
FROM users
WHERE email IN (
    'suniksha@example.com',
    'vandana@example.com'
);


-- 4. INSERT 50,000 EXPENSES

INSERT INTO expenses
    (user_id, category_id, amount, spent_on, note)

SELECT
    u.id,
    c.id,
    ((gs.n % 50000) + 1)::NUMERIC / 10,
    CURRENT_DATE - (gs.n % 365),
    'Sample expense ' || gs.n

FROM generate_series(1, 50000) AS gs(n)

JOIN users u
    ON u.email = CASE
        WHEN gs.n % 2 = 0
        THEN 'suniksha@example.com'
        ELSE 'vandana@example.com'
    END

JOIN categories c
    ON c.user_id = u.id
    AND c.name = CASE
        WHEN gs.n % 3 = 0 THEN 'Food'
        WHEN gs.n % 3 = 1 THEN 'Travel'
        ELSE 'Shopping'
    END;


-- 5. INSERT MONTHLY BUDGETS

INSERT INTO budgets (user_id, month, amount)
SELECT
    id,
    TO_CHAR(CURRENT_DATE, 'YYYY-MM'),
    8000.00
FROM users
WHERE email IN (
    'suniksha@example.com',
    'vandana@example.com'
);


