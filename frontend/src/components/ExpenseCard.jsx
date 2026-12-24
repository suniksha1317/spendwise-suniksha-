function ExpenseCard(props) {
    return (
        <div className="expense-card">
            <h3>{props.title}</h3>

            <p>Category: {props.category}</p>

            <h2>₹{props.amount}</h2>

            <p>Date: {props.date}</p>
        </div>
    );
}

export default ExpenseCard;