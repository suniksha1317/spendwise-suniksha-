
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function ExpenseForm() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        title: "",
        category: "Food",
        amount: "",
        date: ""
    });

    const [errors, setErrors] = useState({});

    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    function handleSubmit(e) {
        e.preventDefault();

        const newErrors = {};

        if (!form.title.trim()) {
            newErrors.title = "Expense title is required";
        }

        if (!form.amount || Number(form.amount) <= 0) {
            newErrors.amount = "Enter an amount greater than zero";
        }

        if (!form.date) {
            newErrors.date = "Please select a date";
        } else if (form.date > new Date().toLocaleDateString("en-CA")) {
            newErrors.date = "Future dates are not allowed";
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            alert(id ? "Expense updated!" : "Expense added!");
            navigate("/expenses");
        }
    }

    return (
        <div className="page-container">
            <h1>{id ? "Edit Expense" : "Add Expense"}</h1>

            <form onSubmit={handleSubmit}>
                <label>Expense Title</label>
                <input name="title" value={form.title}
                    onChange={handleChange} placeholder="e.g. Lunch" />
                {errors.title && <p className="error">{errors.title}</p>}

                <label>Category</label>
                <select name="category" value={form.category}
                    onChange={handleChange}>
                    <option>Food</option>
                    <option>Travel</option>
                    <option>Personal</option>
                    <option>Education</option>
                </select>

                <label>Amount</label>
                <input type="number" name="amount" min="0.01"
                    step="0.01" value={form.amount}
                    onChange={handleChange} placeholder="Enter amount" />
                {errors.amount && <p className="error">{errors.amount}</p>}

                <label>Date</label>
                <input type="date" name="date" value={form.date}
                    max={new Date().toLocaleDateString("en-CA")}
                    onChange={handleChange} />
                {errors.date && <p className="error">{errors.date}</p>}

                <button type="submit">
                    {id ? "Update Expense" : "Save Expense"}
                </button>
            </form>
        </div>
    );
}

export default ExpenseForm;
