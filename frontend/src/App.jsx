
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";
import "./App.css";
import { AuthProvider } from "./context/AuthContext.jsx";

import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./layouts/Layout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";
import Expenseform from "./pages/Expenseform";
import Categories from "./pages/Categories";
import Budgets from "./pages/Budgets";

function App() {

    return (
        <BrowserRouter>

            <AuthProvider>

                <Routes>

                    {/* Public routes */}

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />

                    {/* Protected routes */}

                    <Route
                        element={
                            <ProtectedRoute>
                                <Layout />
                            </ProtectedRoute>
                        }
                    >

                        <Route
                            path="/"
                            element={
                                <Navigate
                                    to="/dashboard"
                                    replace
                                />
                            }
                        />

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/expenses"
                            element={<Expenses />}
                        />

                        <Route
                            path="/expenses/new"
                            element={<Expenseform />}
                        />

                        <Route
                            path="/expenses/edit/:id"
                            element={<Expenseform />}
                        />

                        <Route
                            path="/categories"
                            element={<Categories />}
                        />

                        <Route
                            path="/budgets"
                            element={<Budgets />}
                        />

                    </Route>

                    {/* Unknown routes */}

                    <Route
                        path="*"
                        element={<Navigate to="/dashboard" replace />}
                    />

                </Routes>

            </AuthProvider>

        </BrowserRouter>
    );
}

export default App;
