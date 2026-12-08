import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await api.post("/users/login", { email, password });
            const { token, user } = res.data;

            login(token, user);

            if (user.role === "driver") {
                navigate("/driver-dashboard");
            } else {
                navigate("/home");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Login failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <form onSubmit={handleSubmit} style={styles.card}>
                <h2 style={styles.title}>Uber Clone — Sign In</h2>
                {error && <p style={styles.error}>{error}</p>}

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={styles.input}
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={styles.input}
                />

                <button type="submit" disabled={loading} style={styles.button}>
                    {loading ? "Signing in..." : "Login"}
                </button>

                <p style={styles.footerText}>
                    New here? <Link to="/register">Create an account</Link>
                </p>
            </form>
        </div>
    );
}

const styles = {
    container: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f4f4f4", fontFamily: "sans-serif" },
    card: { background: "#fff", padding: "2rem", borderRadius: "10px", width: "100%", maxWidth: "380px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", display: "flex", flexDirection: "column", gap: "1rem" },
    title: { margin: 0, textAlign: "center" },
    input: { padding: "0.75rem", borderRadius: "6px", border: "1px solid #ccc", fontSize: "1rem" },
    button: { padding: "0.8rem", borderRadius: "6px", border: "none", background: "#000", color: "#fff", fontSize: "1rem", fontWeight: "bold", cursor: "pointer" },
    error: { color: "#d93025", background: "#fce8e6", padding: "0.5rem", borderRadius: "4px", margin: 0, fontSize: "0.9rem" },
    footerText: { textAlign: "center", margin: 0, fontSize: "0.9rem" }
};