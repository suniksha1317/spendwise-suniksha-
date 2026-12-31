import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import { lazy, Suspense } from "react";

import "./App.css";
import { AuthProvider } from "./context/AuthContext.jsx";

import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./layouts/Layout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Expenseform from "./pages/Expenseform";
import Categories from "./pages/Categories";
import Budgets from "./pages/Budgets";

// Load Expenses only when its route is visited.
const Expenses = lazy(() => import("./pages/Expenses"));

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />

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
                            element={
                                <Suspense
                                    fallback={
                                        <div className="loading-message">
                                            <div className="spinner"></div>
                                            <p>Loading expenses page...</p>
                                        </div>
                                    }
                                >
                                    <Expenses />
                                </Suspense>
                            }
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

                    <Route
                        path="*"
                        element={
                            <Navigate
                                to="/dashboard"
                                replace
                            />
                        }
                    />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;