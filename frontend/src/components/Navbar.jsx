
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

function Navbar() {

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    async function handleLogout() {

        await logout();

        navigate("/login", {
            replace: true
        });
    }

    return (
        <nav className="navbar">

            {/* SpendWise Logo */}
            <Link to="/dashboard" className="logo">
                <h2>SpendWise</h2>
            </Link>

            {/* Navigation Links */}
            <div className="nav-links">

                <Link to="/dashboard">
                    Dashboard
                </Link>

                <Link to="/expenses">
                    Expenses
                </Link>

                <Link to="/categories">
                    Categories
                </Link>

                <Link to="/budgets">
                    Budgets
                </Link>

            </div>

            {/* User Information and Logout */}
            <div className="nav-user">

                <span>
                    {user?.name || user?.email || "User"}
                </span>

                <button onClick={handleLogout}>
                    Logout
                </button>

            </div>

        </nav>
    );
}

export default Navbar;
