
import Layout from "./layouts/Layout";
import ExpenseCard from "./components/ExpenseCard";
import "./App.css";

function App() {
    const expenses = [
        {
            id: 1,
            title: "Lunch",
            category: "Food",
            amount: 250,
            date: "24-Dec-2026"
        },
        {
            id: 2,
            title: "Bus Ticket",
            category: "Travel",
            amount: 150,
            date: "24-Dec-2026"
        },
        {
            id: 3,
            title: "Shopping",
            category: "Personal",
            amount: 800,
            date: "24-Dec-2026"
        }
    ];

    return (
        <Layout>
            <div className="app">
                <h1>My Expenses</h1>

                <div className="expenses-container">
                    {expenses.map((expense) => (
                        <ExpenseCard
                            key={expense.id}
                            title={expense.title}
                            category={expense.category}
                            amount={expense.amount}
                            date={expense.date}
                        />
                    ))}
                </div>
            </div>
        </Layout>
    );
}

export default App;
