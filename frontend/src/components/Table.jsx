function Table({
    columns,
    data,
    emptyMessage = "No records found."
}) {
    return (
        <div className="table-container">

            <table className="data-table">

                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th key={column.key}>
                                {column.label}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody>

                    {data.length === 0 ? (
                        <tr>
                            <td colSpan={columns.length}>
                                {emptyMessage}
                            </td>
                        </tr>
                    ) : (

                        data.map((item) => (
                            <tr key={item.id}>

                                {columns.map((column) => (
                                    <td key={column.key}>
                                        {column.render
                                            ? column.render(item)
                                            : item[column.key]}
                                    </td>
                                ))}

                            </tr>
                        ))

                    )}

                </tbody>

            </table>

        </div>
    );
}

export default Table;