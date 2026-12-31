import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api/api";

function getCurrentMonth() {
    const now = new Date();

    return [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0")
    ].join("-");
}

function Budgets() {
    const [month, setMonth] = useState(getCurrentMonth());
    const [budget, setBudget] = useState("");

    const [savedBudget, setSavedBudget] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const hasBudget = savedBudget !== null;

    const formattedBudget = useMemo(() => {
        if (savedBudget === null) return "";

        return Number(savedBudget).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }, [savedBudget]);

    // Load the budget whenever the selected month changes.
    useEffect(() => {
        let cancelled = false;

        async function loadBudget() {
            setLoading(true);
            setError("");
            setSuccess("");
            setBudget("");
            setSavedBudget(null);

            try {
                const result = await apiRequest(
                    `/budgets/${month}`
                );

                if (!cancelled) {
                    setSavedBudget(Number(result.amount));
                    setBudget(String(result.amount));
                }
            } catch (err) {
                if (!cancelled) {
                    // A 404 means that no budget has been created
                    // for this month yet.
                    if (
                        err.message.toLowerCase().includes("not found")
                    ) {
                        setSavedBudget(null);
                        setBudget("");
                    } else {
                        setError(
                            err.message || "Unable to load budget."
                        );
                    }
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadBudget();

        return () => {
            cancelled = true;
        };
    }, [month]);

    async function handleSubmit(event) {
        event.preventDefault();

        const amount = Number(budget);

        if (!budget.trim() || !Number.isFinite(amount) || amount <= 0) {
            setError("Budget must be greater than zero.");
            return;
        }

        if (!/^\d+(\.\d{1,2})?$/.test(budget.trim())) {
            setError("Enter a valid amount with up to two decimal places.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const result = await apiRequest(
                `/budgets/${month}`,
                {
                    method: "PUT",
                    body: { amount }
                }
            );

            setSavedBudget(Number(result.amount));
            setBudget(String(result.amount));
            setSuccess("Monthly budget saved successfully!");
        } catch (err) {
            setError(err.message || "Unable to save budget.");
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete() {
        const confirmed = window.confirm(
            `Delete the budget for ${month}?`
        );

        if (!confirmed) return;

        try {
            setDeleting(true);
            setError("");
            setSuccess("");

            await apiRequest(`/budgets/${month}`, {
                method: "DELETE"
            });

            setSavedBudget(null);
            setBudget("");
            setSuccess("Budget deleted successfully!");
        } catch (err) {
            setError(err.message || "Unable to delete budget.");
        } finally {
            setDeleting(false);
        }
    }

    return (
        <div className="page-container secondary-page">
            <div className="secondary-page-header">
                <div>
                    <h1>Budget Settings</h1>
                    <p>Manage your monthly spending limit.</p>
                </div>
            </div>

            <section className="secondary-card budget-card">
                <h2>Monthly Budget</h2>

                <form onSubmit={handleSubmit}>
                    <div className="form-field">
                        <label htmlFor="budget-month">
                            Select Month
                        </label>

                        <input
                            id="budget-month"
                            type="month"
                            value={month}
                            onChange={event =>
                                setMonth(event.target.value)
                            }
                            required
                        />
                    </div>

                    <div className="form-field">
                        <label htmlFor="budget-amount">
                            Monthly Budget (₹)
                        </label>

                        <input
                            id="budget-amount"
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={budget}
                            onChange={event =>
                                setBudget(event.target.value)
                            }
                            placeholder="Enter monthly budget"
                            required
                        />
                    </div>

                    {error && (
                        <div className="error-message" role="alert">
                            {error}
                        </div>
                    )}

                    {success && (
                        <p className="success-message" role="status">
                            {success}
                        </p>
                    )}

                    <div className="form-actions">
                        <button
                            type="submit"
                            className="primary-button"
                            disabled={saving || loading}
                        >
                            {saving ? "Saving..." : "Save Budget"}
                        </button>

                        {hasBudget && (
                            <button
                                type="button"
                                className="danger-button"
                                onClick={handleDelete}
                                disabled={deleting || loading}
                            >
                                {deleting ? "Deleting..." : "Delete Budget"}
                            </button>
                        )}
                    </div>
                </form>
            </section>

            <section className="secondary-card current-budget-card">
                <h2>Current Budget</h2>

                {loading ? (
                    <div className="loading-message">
                        <div className="spinner"></div>
                        <p>Loading budget...</p>
                    </div>
                ) : hasBudget ? (
                    <>
                        <p className="budget-amount">
                            ₹{formattedBudget}
                        </p>
                        <p className="budget-month">
                            Month: {month}
                        </p>
                    </>
                ) : (
                    <p className="empty-state">
                        No budget has been set for {month}.
                    </p>
                )}
            </section>
        </div>
    );
}

export default Budgets;