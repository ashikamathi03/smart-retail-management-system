
import React, { useState } from "react";
import api from "./api";

function Login({ onLogin }) {
    const [isRegister, setIsRegister] = useState(false);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!email.trim() || !password || (isRegister && !name.trim())) {
            setError("Please fill in all required fields.");
            return;
        }

        try {
            setLoading(true);
            setError("");
            setSuccess("");

            if (isRegister) {
                const response = await api.post("/auth/register", {
                    name: name.trim(),
                    email: email.trim(),
                    password
                });

                setSuccess(
                    response.data.message +
                    ". You can now log in with your credentials."
                );

                setIsRegister(false);
                setName("");
                setPassword("");

            } else {
                const response = await api.post("/auth/login", {
                    email: email.trim(),
                    password
                });

                onLogin(response.data.token, response.data.user);
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong. Please check your backend connection."
            );
        } finally {
            setLoading(false);
        }
    };

    const switchMode = () => {
        setIsRegister(!isRegister);
        setName("");
        setEmail("");
        setPassword("");
        setError("");
        setSuccess("");
    };

    return (
        <div className="login-page">
            <div className="login-card">

                <div className="login-brand-icon">S</div>

                <h1>SmartRetail</h1>

                <p className="login-subtitle">
                    Management System
                </p>

                <h2>
                    {isRegister ? "Create Account" : "Welcome Back!"}
                </h2>

                <p className="login-description">
                    {isRegister
                        ? "Register as an employee to get started."
                        : "Sign in to manage your retail business."}
                </p>

                {error && (
                    <div className="login-error">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="login-success">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    {isRegister && (
                        <>
                            <label>Full Name</label>
                            <input
                                type="text"
                                placeholder="Enter your full name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </>
                    )}

                    <label>Email Address</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading
                            ? (isRegister ? "Registering..." : "Signing in...")
                            : (isRegister ? "Register" : "Login")}
                    </button>

                </form>

                <p className="login-switch">
                    {isRegister
                        ? "Already have an account? "
                        : "Don't have an account? "}

                    <button
                        type="button"
                        onClick={switchMode}
                        disabled={loading}
                    >
                        {isRegister ? "Login" : "Register"}
                    </button>
                </p>

                <p className="login-footer">
                    Secure access for authorized users
                </p>

            </div>
        </div>
    );
}

export default Login;
