
import { useEffect, useState } from "react";
import { apiRequest } from "../api/api";

function Categories() {
    const [categories, setCategories] = useState([]);
    const [newCategory, setNewCategory] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Load categories from the backend
    async function fetchCategories() {
        try {
            setLoading(true);
            setError("");

            const data = await apiRequest("/categories/");

            setCategories(data);

        } catch (err) {
            setError(err.message || "Unable to load categories");
        } finally {
            setLoading(false);
        }
    }

    // Load categories when the page opens
    useEffect(() => {
        fetchCategories();
    }, []);

    // Add a new category
    async function handleSubmit(e) {
        e.preventDefault();

        const name = newCategory.trim();

        if (!name) {
            setError("Category name is required");
            return;
        }

        const alreadyExists = categories.some(
            (category) =>
                category.name.toLowerCase() === name.toLowerCase()
        );

        if (alreadyExists) {
            setError("Category already exists");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            await apiRequest("/categories/", {
                method: "POST",
                body: { name }
            });

            setNewCategory("");
            setSuccess("Category added successfully!");

            await fetchCategories();

        } catch (err) {
            setError(err.message || "Unable to add category");
        } finally {
            setSaving(false);
        }
    }

    // Delete a category
    async function handleDelete(id, name) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${name}"?`
        );

        if (!confirmed) {
            return;
        }

        try {
            setDeletingId(id);
            setError("");
            setSuccess("");

            await apiRequest(`/categories/${id}`, {
                method: "DELETE"
            });

            setSuccess("Category deleted successfully!");

            await fetchCategories();

        } catch (err) {
            setError(err.message || "Unable to delete category");
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <div className="page-container">

            <h1>Categories</h1>

            <form onSubmit={handleSubmit}>

            <input
             id="categoryName"
             name="name"
             type="text"
             autoComplete="off"
             value={newCategory}
             onChange={(e) => setNewCategory(e.target.value)}
             placeholder="Enter category name"
             disabled={saving}
            />

                <button type="submit" disabled={saving}>
                    {saving ? "Adding..." : "Add Category"}
                </button>

            </form>

            {error && (
                <p className="error">{error}</p>
            )}

            {success && (
                <p className="success-message">{success}</p>
            )}

            <h2>Your Categories</h2>

            {loading ? (
                <p>Loading categories...</p>
            ) : categories.length === 0 ? (
                <p>No categories found. Add your first category.</p>
            ) : (
                categories.map((category) => (
                    <div
                        className="dashboard-card"
                        key={category.id}
                    >
                        <span>{category.name}</span>

                        <button
                            type="button"
                            onClick={() =>
                                handleDelete(category.id, category.name)
                            }
                            disabled={deletingId === category.id}
                        >
                            {deletingId === category.id
                                ? "Deleting..."
                                : "Delete"}
                        </button>
                    </div>
                ))
            )}

        </div>
    );
}

export default Categories;
