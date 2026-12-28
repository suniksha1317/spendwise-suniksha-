
function Dashboard() {
    const totalExpenses = 12500;
    const monthlyBudget = 20000;
    const percentage = (totalExpenses / monthlyBudget) * 100;

    return (
        <div className="page-container">
            <h1>Dashboard</h1>
            <p>Welcome to your SpendWise dashboard!</p>

            <div className="dashboard-cards">
                <div className="dashboard-card">
                    <h3>Monthly Budget</h3>
                    <h2>₹{monthlyBudget.toLocaleString("en-IN")}</h2>
                </div>

                <div className="dashboard-card">
                    <h3>Total Expenses</h3>
                    <h2>₹{totalExpenses.toLocaleString("en-IN")}</h2>
                </div>

                <div className="dashboard-card">
                    <h3>Remaining Budget</h3>
                    <h2>₹{(monthlyBudget - totalExpenses).toLocaleString("en-IN")}</h2>
                </div>
            </div>

            <div className="budget-section">
                <h2>Budget Usage</h2>

                <div className="progress-track">
                    <div
                        className="progress-fill"
                        style={{ width: `${percentage}%` }}
                    />
                </div>

                <p>{percentage}% of your monthly budget used</p>
            </div>
        </div>
    );
}

export default Dashboard;
