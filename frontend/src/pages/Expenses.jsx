
import { useState } from "react";
import { Link } from "react-router-dom";

function Expenses() {
    const [category, setCategory] = useState("All");

    const expenses = [
        { id: 1, title: "Lunch", category: "Food", amount: 250, date: "2026-12-24" },
        { id: 2, title: "Bus Ticket", category: "Travel", amount: 150, date: "2026-12-25" },
        { id: 3, title: "Shopping", category: "Personal", amount: 800, date: "2026-12-26" },
        { id: 4, title: "Dinner", category: "Food", amount: 350, date: "2026-12-27" }
    ];

    const filteredExpenses = category === "All"
        ? expenses
        : expenses.filter((expense) => expense.category === category);

    return (
        <div className="page-container">
            <h1>My Expenses</h1>

            <Link to="/expenses/new">
                <button>Add Expense</button>
            </Link>

            <div>
                <label>Filter by Category: </label>

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    <option value="All">All Categories</option>
                    <option value="Food">Food</option>
                    <option value="Travel">Travel</option>
                    <option value="Personal">Personal</option>
                </select>
            </div>

            <div className="expenses-container">
                {filteredExpenses.map((expense) => (
                    <div className="dashboard-card" key={expense.id}>
                        <h3>{expense.title}</h3>
                        <p>Category: {expense.category}</p>
                        <p>Date: {expense.date}</p>
                        <h3>₹{expense.amount}</h3>

                        <Link to={`/expenses/${expense.id}/edit`}>
                            Edit
                        </Link>
                    </div>
                ))}
            </div>

            {filteredExpenses.length === 0 && <p>No expenses found.</p>}
        </div>
    );
}

export default Expenses;
