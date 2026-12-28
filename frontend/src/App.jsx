
import { Routes, Route, Navigate } from "react-router-dom";

import Layout from "./layouts/Layout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";
import ExpenseForm from "./pages/Expenseform";
import Categories from "./pages/Categories";
import Budgets from "./pages/Budgets";

function App() {
    return (
        <Routes>

            {/* Authentication pages */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Main application pages */}
            <Route
                path="/dashboard"
                element={<Layout><Dashboard /></Layout>}
            />

            <Route
                path="/expenses"
                element={<Layout><Expenses /></Layout>}
            />

            <Route
                path="/expenses/new"
                element={<Layout><ExpenseForm /></Layout>}
            />

            <Route
                path="/expenses/:id/edit"
                element={<Layout><ExpenseForm /></Layout>}
            />

            <Route
                path="/categories"
                element={<Layout><Categories /></Layout>}
            />

            <Route
                path="/budgets"
                element={<Layout><Budgets /></Layout>}
            />

            {/* Default route */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Unknown URLs */}
            <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
    );
}

export default App;
