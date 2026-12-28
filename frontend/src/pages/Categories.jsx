
import { useState } from "react";

function Categories() {
    const [categories, setCategories] = useState([
        "Food",
        "Travel",
        "Personal",
        "Education"
    ]);

    const [newCategory, setNewCategory] = useState("");
    const [error, setError] = useState("");

    function handleSubmit(e) {
        e.preventDefault();

        const name = newCategory.trim();

        if (!name) {
            setError("Category name is required");
            return;
        }

        if (categories.some(
            (category) => category.toLowerCase() === name.toLowerCase()
        )) {
            setError("Category already exists");
            return;
        }

        setCategories([...categories, name]);
        setNewCategory("");
        setError("");
    }

    function deleteCategory(name) {
        setCategories(categories.filter((category) => category !== name));
    }

    return (
        <div className="page-container">
            <h1>Categories</h1>

            <form onSubmit={handleSubmit}>
                <input
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Enter category name"
                />

                <button type="submit">Add Category</button>

                {error && <p className="error">{error}</p>}
            </form>

            <h2>Your Categories</h2>

            {categories.map((category) => (
                <div className="dashboard-card" key={category}>
                    <span>{category}</span>

                    <button onClick={() => deleteCategory(category)}>
                        Delete
                    </button>
                </div>
            ))}
        </div>
    );
}

export default Categories;
