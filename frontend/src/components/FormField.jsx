
function FormField({
    label,
    name,
    type = "text",
    value,
    onChange,
    error,
    placeholder,
    required = false,
    children,
    ...rest
}) {
    return (
        <div className="form-field">
            <label htmlFor={name}>
                {label}
                {required && " *"}
            </label>

            {type === "select" ? (
                <select
                    id={name}
                    name={name}
                    value={value}
                    onChange={onChange}
                    required={required}
                    {...rest}
                >
                    {children}
                </select>
            ) : (
                <input
                    id={name}
                    name={name}
                    type={type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    required={required}
                    {...rest}
                />
            )}

            {error && <p className="error">{error}</p>}
        </div>
    );
}

export default FormField;
