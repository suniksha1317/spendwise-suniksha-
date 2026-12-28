
import { NavLink, Link } from "react-router-dom";

function Navbar() {
    return (
        <nav className="navbar">

            <Link to="/dashboard" className="logo">
                <h2>SpendWise</h2>
            </Link>

            <ul className="nav-links">

                <li>
                    <NavLink to="/dashboard">
                        Dashboard
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/expenses">
                        Expenses
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/categories">
                        Categories
                    </NavLink>
                </li>

                <li>
                    <NavLink to="/budgets">
                        Budgets
                    </NavLink>
                </li>

            </ul>

        </nav>
    );
}

export default Navbar;
