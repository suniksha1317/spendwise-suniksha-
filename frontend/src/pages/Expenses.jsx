
import {
    useState,
    useEffect,
    useCallback
} from "react";

import { Link } from "react-router-dom";

import { apiRequest } from "../api/api";
import Table from "../components/Table";
import Modal from "../components/Modal";

const PAGE_SIZE = 10;

function Expenses() {

    // Expense and category data
    const [expenses, setExpenses] = useState([]);
    const [categories, setCategories] = useState([]);

    // Pagination
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    // Category filter
    const [categoryId, setCategoryId] = useState("");

    // Loading and error states
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [categoryError, setCategoryError] = useState("");

    // Delete confirmation
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const totalPages = Math.ceil(total / PAGE_SIZE);

    // 1. Fetch expenses from backend
    const fetchExpenses = useCallback(async () => {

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

            const result = await apiRequest(
                `/expenses/?${params.toString()}`
            );

            setExpenses(result.items);
            setTotal(result.total);
            setError("");

        } catch (err) {

            setError(
                err.message || "Failed to load expenses."
            );

        } finally {

            setLoading(false);

        }

    }, [page, categoryId]);

    // 2. Fetch categories
    const fetchCategories = useCallback(async () => {

        try {

            const result = await apiRequest("/categories/");

            setCategories(result);
            setCategoryError("");

        } catch (err) {

            setCategoryError(
                err.message || "Failed to load categories."
            );

        }

    }, []);

    // 3. Load expenses
   
// 3. Load expenses when page or category changes
useEffect(() => {

    let cancelled = false;

    async function loadExpenses() {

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

            const result = await apiRequest(
                `/expenses/?${params.toString()}`
            );

            if (!cancelled) {
                setExpenses(result.items);
                setTotal(result.total);
                setError("");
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

}, [page, categoryId]);


// 4. Load categories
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

    // 5. Delete expense
    async function handleDelete() {

        if (!selectedExpense) return;

        setDeleting(true);
        setError("");

        try {

            await apiRequest(
                `/expenses/${selectedExpense.id}`,
                {
                    method: "DELETE"
                }
            );

            setSelectedExpense(null);

            if (expenses.length === 1 && page > 1) {

                setLoading(true);
                setPage(previous => previous - 1);

            } else {

                setLoading(true);
                await fetchExpenses();

            }

        } catch (err) {

            setError(
                err.message || "Failed to delete expense."
            );

        } finally {

            setDeleting(false);

        }
    }

    // 6. Define table columns
    const columns = [

        {
            key: "id",
            label: "ID"
        },

        {
            key: "note",
            label: "Description",
            render: (expense) =>
                expense.note || "No description"
        },

        {
            key: "category_id",
            label: "Category",
            render: (expense) => {

                const category = categories.find(
                    item => item.id === expense.category_id
                );

                return category
                    ? category.name
                    : `Category ${expense.category_id}`;

            }
        },

        {
            key: "amount",
            label: "Amount",
            render: (expense) =>
                `₹${Number(expense.amount).toFixed(2)}`
        },

        {
            key: "spent_on",
            label: "Date"
        },

        {
            key: "actions",
            label: "Actions",
            render: (expense) => (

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

    ];

    return (

        <div className="page-container expenses-page">

            {/* Page heading */}

            <div className="expenses-header">

                <div>
                    <h1>My Expenses</h1>

                    <p>
                        Track and manage your daily spending.
                    </p>
                </div>

                <Link
                    to="/expenses/new"
                    className="add-expense-button"
                >
                    + Add Expense
                </Link>

            </div>

            {/* Category filter */}

            <div className="expenses-toolbar">

                <div className="filter-section">

                    <label htmlFor="category-filter">
                        Filter by Category
                    </label>

                    <select
                        id="category-filter"
                        value={categoryId}
                        onChange={(e) => {

                            setLoading(true);
                            setCategoryId(e.target.value);
                            setPage(1);

                        }}
                    >

                        <option value="">
                            All Categories
                        </option>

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

            {/* Category error */}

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

            {/* Expense table */}

            <div className="expenses-table-card">

                {loading ? (

                    <div className="loading-message">
                        <div className="spinner"></div>
                        <p>Loading expenses...</p>
                    </div>

                ) : error ? (

                    <div className="error-message">

                        <p>{error}</p>

                        <button
                            type="button"
                            onClick={() => {
                                setLoading(true);
                                fetchExpenses();
                            }}
                        >
                            Try Again
                        </button>

                    </div>

                ) : (

                    <>

                        <Table
                            columns={columns}
                            data={expenses}
                            emptyMessage="No expenses found. Add your first expense!"
                        />

                        {/* Pagination */}

                        <div className="pagination">

                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => {
                                    setLoading(true);
                                    setPage(previous => previous - 1);
                                }}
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
                                    page >= totalPages ||
                                    totalPages === 0
                                }
                                onClick={() => {
                                    setLoading(true);
                                    setPage(previous => previous + 1);
                                }}
                            >
                                Next →
                            </button>

                        </div>

                    </>

                )}

            </div>

            {/* Delete confirmation */}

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
