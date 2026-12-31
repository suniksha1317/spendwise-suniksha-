import {
    useState,
    useEffect,
    useMemo
} from "react";

import { Link } from "react-router-dom";

import { apiRequest } from "../api/api";
import Table from "../components/Table";
import Modal from "../components/Modal";
import useDebouncedValue from "../hooks/useDebouncedValue";

const PAGE_SIZE = 10;

function Expenses() {
    const [expenses, setExpenses] = useState([]);
    const [categories, setCategories] = useState([]);

    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [categoryId, setCategoryId] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const debouncedSearch = useDebouncedValue(searchTerm, 300);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [categoryError, setCategoryError] = useState("");

    const [selectedExpense, setSelectedExpense] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);

    const totalPages = Math.ceil(total / PAGE_SIZE);

    // Avoid requesting the API while the user is still typing.
    const isDebouncing = searchTerm !== debouncedSearch;

    // Build a category lookup once whenever categories change.
    const categoryMap = useMemo(() => {
        return new Map(
            categories.map(category => [
                category.id,
                category.name
            ])
        );
    }, [categories]);

    // Load expenses when the settled search, category or page changes.
    useEffect(() => {
        if (isDebouncing) return;

        let cancelled = false;

        async function loadExpenses() {
            setLoading(true);
            setError("");

            try {
                const params = new URLSearchParams({
                    page: String(page),
                    size: String(PAGE_SIZE),
                    sort_by: "spent_on",
                    sort_order: "desc"
                });

                if (categoryId) {
                    params.append("category_id", categoryId);
                }

                if (debouncedSearch.trim()) {
                    params.append("search", debouncedSearch.trim());
                }

                const result = await apiRequest(
                    `/expenses/?${params.toString()}`
                );

                if (!cancelled) {
                    setExpenses(result.items);
                    setTotal(result.total);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || "Failed to load expenses."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadExpenses();

        return () => {
            cancelled = true;
        };
    }, [
        page,
        categoryId,
        debouncedSearch,
        isDebouncing,
        reloadKey
    ]);

    // Reset to page one when the search or category changes.
    // While the search is settling, the fetch effect waits.


    // Load categories.
    async function fetchCategories() {
        try {
            const result = await apiRequest("/categories/");
            setCategories(result);
            setCategoryError("");
        } catch (err) {
            setCategoryError(
                err.message || "Failed to load categories."
            );
        }
    }

    useEffect(() => {
        let cancelled = false;

        async function loadCategories() {
            try {
                const result = await apiRequest("/categories/");

                if (!cancelled) {
                    setCategories(result);
                    setCategoryError("");
                }
            } catch (err) {
                if (!cancelled) {
                    setCategoryError(
                        err.message || "Failed to load categories."
                    );
                }
            }
        }

        loadCategories();

        return () => {
            cancelled = true;
        };
    }, []);

    async function handleDelete() {
        if (!selectedExpense) return;

        setDeleting(true);
        setError("");

        try {
            await apiRequest(
                `/expenses/${selectedExpense.id}`,
                { method: "DELETE" }
            );

            setSelectedExpense(null);

            if (expenses.length === 1 && page > 1) {
                setPage(previous => previous - 1);
            } else {
                setReloadKey(previous => previous + 1);
            }
        } catch (err) {
            setError(
                err.message || "Failed to delete expense."
            );
        } finally {
            setDeleting(false);
        }
    }

    // Memoize the table column definitions.
    const columns = useMemo(() => [
        {
            key: "id",
            label: "ID"
        },
        {
            key: "note",
            label: "Description",
            render: expense =>
                expense.note || "No description"
        },
        {
            key: "category_id",
            label: "Category",
            render: expense =>
                categoryMap.get(expense.category_id) ||
                `Category ${expense.category_id}`
        },
        {
            key: "amount",
            label: "Amount",
            render: expense =>
                `₹${Number(expense.amount).toFixed(2)}`
        },
        {
            key: "spent_on",
            label: "Date"
        },
        {
            key: "actions",
            label: "Actions",
            render: expense => (
                <div className="action-buttons">
                    <Link
                        to={`/expenses/edit/${expense.id}`}
                        className="edit-button"
                    >
                        Edit
                    </Link>

                    <button
                        type="button"
                        className="delete-button"
                        onClick={() => setSelectedExpense(expense)}
                    >
                        Delete
                    </button>
                </div>
            )
        }
    ], [categoryMap]);

    return (
        <div className="page-container expenses-page">
            <div className="expenses-header">
                <div>
                    <h1>My Expenses</h1>
                    <p>Track and manage your daily spending.</p>
                </div>

                <Link
                    to="/expenses/new"
                    className="add-expense-button"
                >
                    + Add Expense
                </Link>
            </div>

            <div className="expenses-toolbar">
                <div className="filter-section search-section">
                    <label htmlFor="expense-search">
                        Search Expenses
                    </label>

                    <input
                        id="expense-search"
                        type="search"
                        value={searchTerm}
                        placeholder="Search descriptions..."
                        onChange={event => {
                            setSearchTerm(event.target.value);
                            setPage(1);
                        }}
                    />
                </div>

                <div className="filter-section">
                    <label htmlFor="category-filter">
                        Filter by Category
                    </label>

                    <select
                        id="category-filter"
                        value={categoryId}
                        onChange={event => {
                            setCategoryId(event.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All Categories</option>

                        {categories.map(category => (
                            <option
                                key={category.id}
                                value={category.id}
                            >
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {categoryError && (
                <div className="error-message">
                    {categoryError}
                    <button
                        type="button"
                        onClick={fetchCategories}
                    >
                        Retry
                    </button>
                </div>
            )}

            <div className="expenses-table-card">
                {loading || isDebouncing ? (
                    <div className="loading-message">
                        <div className="spinner"></div>
                        <p>Loading expenses...</p>
                    </div>
                ) : error ? (
                    <div className="error-message">
                        <p>{error}</p>
                        <button
                            type="button"
                            onClick={() =>
                                setReloadKey(previous => previous + 1)
                            }
                        >
                            Try Again
                        </button>
                    </div>
                ) : (
                    <>
                        <Table
                            columns={columns}
                            data={expenses}
                            emptyMessage="No expenses found. Try another search or add an expense."
                        />

                        <div className="pagination">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage(previous => previous - 1)}
                            >
                                ← Previous
                            </button>

                            <span>
                                Page {page} of {Math.max(totalPages, 1)}
                                {" | "}
                                {total} expenses
                            </span>

                            <button
                                type="button"
                                disabled={
                                    page >= totalPages || totalPages === 0
                                }
                                onClick={() => setPage(previous => previous + 1)}
                            >
                                Next →
                            </button>
                        </div>
                    </>
                )}
            </div>

            {selectedExpense && (
                <Modal
                    title="Delete Expense"
                    message={`Are you sure you want to delete "${selectedExpense.note || "this expense"}"? This action cannot be undone.`}
                    onConfirm={handleDelete}
                    onCancel={() => setSelectedExpense(null)}
                    loading={deleting}
                />
            )}
        </div>
    );
}

export default Expenses;