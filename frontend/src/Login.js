
import React, { useState } from "react";
import api from "./api";

function Login({ onLogin }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (event) => {
        event.preventDefault();

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await api.post(
                "/auth/login",
                {
                    email: email.trim(),
                    password
                }
            );

            onLogin(response.data.token, response.data.user);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login failed. Please check your backend connection."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">

                <div className="login-brand-icon">S</div>

                <h1>SmartRetail</h1>
                <p className="login-subtitle">
                    Management System
                </p>

                <h2>Welcome Back!</h2>
                <p className="login-description">
                    Sign in to manage your retail business.
                </p>

                {error && (
                    <div className="login-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin}>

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

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Login"}
                    </button>

                </form>

                <p className="login-footer">
                    Secure access for authorized users
                </p>

            </div>
        </div>
    );
}

export default Login;
