
import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { apiRequest } from "../api/api";

function ExpenseForm() {

    const { id } = useParams();
    const navigate = useNavigate();

    const isEditMode = Boolean(id);

    // Form data
    const [form, setForm] = useState({
        note: "",
        category_id: "",
        amount: "",
        spent_on: ""
    });

    // Categories from backend
    const [categories, setCategories] = useState([]);

    // Loading and error states
    const [loading, setLoading] = useState(isEditMode);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [errors, setErrors] = useState({});

    // Get today's date in YYYY-MM-DD format
    const today = new Date().toLocaleDateString("en-CA");

    // 1. Load categories and existing expense
    useEffect(() => {

        let cancelled = false;

        async function loadFormData() {

            try {

                setError("");

                // Fetch categories
                const categoryData = await apiRequest(
                    "/categories/"
                );

                if (cancelled) return;

                setCategories(categoryData);

                // If editing, fetch existing expense
                if (isEditMode) {

                    const expense = await apiRequest(
                        `/expenses/${id}`
                    );

                    if (cancelled) return;

                    setForm({
                        note: expense.note || "",
                        category_id: String(expense.category_id),
                        amount: String(expense.amount),
                        spent_on: expense.spent_on
                    });
                }

            } catch (err) {

                if (!cancelled) {
                    setError(
                        err.message || "Failed to load form data."
                    );
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }

            }
        }

        loadFormData();

        return () => {
            cancelled = true;
        };

    }, [id, isEditMode]);

    // 2. Handle input changes
    function handleChange(e) {

        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));

        // Clear validation error for changed field
        setErrors(previous => ({
            ...previous,
            [name]: ""
        }));
    }

    // 3. Validate form
    function validateForm() {

        const newErrors = {};

        if (!form.note.trim()) {
            newErrors.note = "Expense description is required.";
        }

        if (!form.category_id) {
            newErrors.category_id = "Please select a category.";
        }

        if (
            !form.amount ||
            !Number.isFinite(Number(form.amount)) ||
            Number(form.amount) <= 0
        ) {
            newErrors.amount = "Enter an amount greater than zero.";
        } else if (
            !/^\d+(\.\d{1,2})?$/.test(form.amount)
        ) {
            newErrors.amount = "Enter a maximum of two decimal places.";
        }

        if (!form.spent_on) {
            newErrors.spent_on = "Please select an expense date.";
        } else if (form.spent_on > today) {
            newErrors.spent_on = "Future dates are not allowed.";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    }

    // 4. Submit expense to backend
    async function handleSubmit(e) {

        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setSaving(true);
        setError("");

        const expenseData = {
            note: form.note.trim(),
            category_id: Number(form.category_id),
            amount: Number(form.amount),
            spent_on: form.spent_on
        };

        try {

            if (isEditMode) {

                // Update existing expense
                await apiRequest(
                    `/expenses/${id}`,
                    {
                        method: "PUT",
                        body: expenseData
                    }
                );

            } else {

                // Create new expense
                await apiRequest(
                    "/expenses/",
                    {
                        method: "POST",
                        body: expenseData
                    }
                );

            }

            // Return to expense list
            navigate("/expenses");

        } catch (err) {

            setError(
                err.message || "Failed to save expense."
            );

        } finally {

            setSaving(false);

        }
    }

    // 5. Loading screen
    if (loading) {

        return (
            <div className="page-container loading-message">
                <div className="spinner"></div>
                <p>Loading expense details...</p>
            </div>
        );
    }

    return (

        <div className="page-container expense-form-page">

            <div className="expenses-header">

                <div>
                    <h1>
                        {isEditMode
                            ? "Edit Expense"
                            : "Add New Expense"}
                    </h1>

                    <p>
                        {isEditMode
                            ? "Update your expense details."
                            : "Enter the details of your expense."}
                    </p>
                </div>

                <Link
                    to="/expenses"
                    className="secondary-button"
                >
                    ← Back to Expenses
                </Link>

            </div>

            <div className="expense-form-card">

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    {/* Description */}

                    <div className="form-field">

                        <label htmlFor="note">
                            Expense Description
                        </label>

                        <input
                            id="note"
                            type="text"
                            name="note"
                            value={form.note}
                            onChange={handleChange}
                            placeholder="Example: Lunch, Bus ticket"
                            maxLength={200}
                        />

                        {errors.note && (
                            <p className="error">
                                {errors.note}
                            </p>
                        )}

                    </div>

                    {/* Category */}

                    <div className="form-field">

                        <label htmlFor="category_id">
                            Category
                        </label>

                        <select
                            id="category_id"
                            name="category_id"
                            value={form.category_id}
                            onChange={handleChange}
                        >

                            <option value="">
                                Select a category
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

                        {errors.category_id && (
                            <p className="error">
                                {errors.category_id}
                            </p>
                        )}

                        {categories.length === 0 && (
                            <p className="error">
                                Create a category before adding an expense.
                            </p>
                        )}

                    </div>

                    {/* Amount */}

                    <div className="form-field">

                        <label htmlFor="amount">
                            Amount (₹)
                        </label>

                        <input
                            id="amount"
                            type="number"
                            name="amount"
                            value={form.amount}
                            onChange={handleChange}
                            placeholder="Enter amount"
                            min="0.01"
                            step="0.01"
                        />

                        {errors.amount && (
                            <p className="error">
                                {errors.amount}
                            </p>
                        )}

                    </div>

                    {/* Date */}

                    <div className="form-field">

                        <label htmlFor="spent_on">
                            Expense Date
                        </label>

                        <input
                            id="spent_on"
                            type="date"
                            name="spent_on"
                            value={form.spent_on}
                            max={today}
                            onChange={handleChange}
                        />

                        {errors.spent_on && (
                            <p className="error">
                                {errors.spent_on}
                            </p>
                        )}

                    </div>

                    {/* Buttons */}

                    <div className="form-actions">

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={saving || categories.length === 0}
                        >

                            {saving
                                ? "Saving..."
                                : isEditMode
                                    ? "Update Expense"
                                    : "Save Expense"}

                        </button>

                        <button
                            type="button"
                            className="secondary-button"
                            disabled={saving}
                            onClick={() => navigate("/expenses")}
                        >
                            Cancel
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default ExpenseForm;
