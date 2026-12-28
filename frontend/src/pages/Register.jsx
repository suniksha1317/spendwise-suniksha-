
import { useState } from "react";
import { Link } from "react-router-dom";

function Register() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [errors, setErrors] = useState({});

    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    function handleSubmit(e) {
        e.preventDefault();

        const newErrors = {};

        if (!form.name.trim()) newErrors.name = "Name is required";

        if (!form.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/\S+@\S+\.\S+/.test(form.email)) {
            newErrors.email = "Enter a valid email";
        }

        if (form.password.length < 6) {
            newErrors.password = "Password must contain at least 6 characters";
        }

        if (form.confirmPassword !== form.password) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            alert("Registration successful!");
        }
    }

    return (
        <div className="auth-container">
            <h1>Create Account</h1>
            <p>Start managing your expenses with SpendWise.</p>

            <form onSubmit={handleSubmit}>
                <label>Full Name</label>
                <input name="name" value={form.name}
                    onChange={handleChange} placeholder="Your name" />
                {errors.name && <p className="error">{errors.name}</p>}

                <label>Email</label>
                <input name="email" type="email" value={form.email}
                    onChange={handleChange} placeholder="Your email" />
                {errors.email && <p className="error">{errors.email}</p>}

                <label>Password</label>
                <input name="password" type="password" value={form.password}
                    onChange={handleChange} placeholder="Create password" />
                {errors.password && <p className="error">{errors.password}</p>}

                <label>Confirm Password</label>
                <input name="confirmPassword" type="password"
                    value={form.confirmPassword} onChange={handleChange}
                    placeholder="Confirm password" />
                {errors.confirmPassword &&
                    <p className="error">{errors.confirmPassword}</p>}

                <button type="submit">Register</button>
            </form>

            <p>Already registered? <Link to="/login">Login</Link></p>
        </div>
    );
}

export default Register;
