
import {
    useEffect,
    useMemo,
    useState
} from "react";

import { apiRequest } from "../api/api";

function Categories() {
    const [categories, setCategories] = useState([]);
    const [newCategory, setNewCategory] = useState("");
    const [searchTerm, setSearchTerm] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Fetch categories when the page opens.
    useEffect(() => {
        let cancelled = false;

        async function loadCategories() {
            try {
                const data = await apiRequest("/categories/");

                if (!cancelled) {
                    setCategories(data);
                    setError("");
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err.message || "Unable to load categories."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadCategories();

        return () => {
            cancelled = true;
        };
    }, []);

    // Reusable function to refresh categories after add/delete.
    async function fetchCategories() {
        try {
            const data = await apiRequest("/categories/");
            setCategories(data);
            setError("");
        } catch (err) {
            setError(
                err.message || "Unable to load categories."
            );
        }
    }

    // Filter categories using useMemo.
    const filteredCategories = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        if (!search) {
            return categories;
        }

        return categories.filter(category =>
            category.name.toLowerCase().includes(search)
        );
    }, [categories, searchTerm]);

    // Add a category.
    async function handleSubmit(event) {
        event.preventDefault();

        const name = newCategory.trim();

        if (!name) {
            setError("Category name is required.");
            return;
        }

        const alreadyExists = categories.some(
            category =>
                category.name.toLowerCase() === name.toLowerCase()
        );

        if (alreadyExists) {
            setError("Category already exists.");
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
            setError(
                err.message || "Unable to add category."
            );
        } finally {
            setSaving(false);
        }
    }

    // Delete a category.
    async function handleDelete(id, name) {
        const confirmed = window.confirm(
            `Are you sure you want to delete "${name}"?`
        );

        if (!confirmed) return;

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
            setError(
                err.message || "Unable to delete category."
            );
        } finally {
            setDeletingId(null);
        }
    }

    // Retry loading categories.
    async function handleRetry() {
        setLoading(true);
        setError("");
        await fetchCategories();
        setLoading(false);
    }

    return (
        <div className="page-container secondary-page">

            {/* Page heading */}
            <div className="secondary-page-header">
                <div>
                    <h1>Categories</h1>
                    <p>
                        Organize your expenses into categories.
                    </p>
                </div>
            </div>

            {/* Add category */}
            <section className="secondary-card">
                <h2>Add a Category</h2>

                <form
                    className="category-form"
                    onSubmit={handleSubmit}
                >
                    <input
                        id="categoryName"
                        name="name"
                        type="text"
                        autoComplete="off"
                        value={newCategory}
                        onChange={event =>
                            setNewCategory(event.target.value)
                        }
                        placeholder="Enter category name"
                        disabled={saving}
                        maxLength={100}
                    />

                    <button
                        type="submit"
                        className="primary-button"
                        disabled={saving}
                    >
                        {saving ? "Adding..." : "Add Category"}
                    </button>
                </form>
            </section>

            {/* Error message */}
            {error && (
                <div className="error-message" role="alert">
                    <p>{error}</p>

                    <button
                        type="button"
                        onClick={handleRetry}
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* Success message */}
            {success && (
                <p className="success-message" role="status">
                    {success}
                </p>
            )}

            {/* Category list */}
            <section className="secondary-card">

                <div className="secondary-list-header">
                    <div>
                        <h2>Your Categories</h2>
                        <p>
                            {categories.length} categories
                        </p>
                    </div>

                    <input
                        className="secondary-search"
                        type="search"
                        aria-label="Search categories"
                        placeholder="Search categories..."
                        value={searchTerm}
                        onChange={event =>
                            setSearchTerm(event.target.value)
                        }
                    />
                </div>

                {loading ? (
                    <div className="loading-message">
                        <div className="spinner"></div>
                        <p>Loading categories...</p>
                    </div>
                ) : filteredCategories.length === 0 ? (
                    <p className="empty-state">
                        {categories.length === 0
                            ? "No categories found. Add your first category."
                            : "No categories match your search."}
                    </p>
                ) : (
                    <div className="category-list">
                        {filteredCategories.map(category => (
                            <div
                                className="category-item"
                                key={category.id}
                            >
                                <span>{category.name}</span>

                                <button
                                    type="button"
                                    className="delete-button"
                                    onClick={() =>
                                        handleDelete(
                                            category.id,
                                            category.name
                                        )
                                    }
                                    disabled={
                                        deletingId === category.id
                                    }
                                >
                                    {deletingId === category.id
                                        ? "Deleting..."
                                        : "Delete"}
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Categories;
