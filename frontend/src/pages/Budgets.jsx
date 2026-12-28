
import { useState } from "react";

function Budgets() {
    const [month, setMonth] = useState("2026-12");
    const [budget, setBudget] = useState("20000");
    const [savedBudget, setSavedBudget] = useState(20000);
    const [error, setError] = useState("");

    function handleSubmit(e) {
        e.preventDefault();

        if (!month) {
            setError("Please select a month");
            return;
        }

        if (!budget || Number(budget) <= 0) {
            setError("Budget must be greater than zero");
            return;
        }

        setSavedBudget(Number(budget));
        setError("");
        alert("Budget updated successfully!");
    }

    return (
        <div className="page-container">
            <h1>Budget Settings</h1>
            <p>Manage your monthly spending limit.</p>

            <form onSubmit={handleSubmit}>
                <label>Select Month</label>
                <input
                    type="month"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                />

                <label>Monthly Budget (₹)</label>
                <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                />

                {error && <p className="error">{error}</p>}

                <button type="submit">Save Budget</button>
            </form>

            <div className="dashboard-card">
                <h3>Current Budget</h3>
                <h2>₹{savedBudget.toLocaleString("en-IN")}</h2>
                <p>Month: {month}</p>
            </div>
        </div>
    );
}

export default Budgets;
