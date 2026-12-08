import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Register() {
    const [role, setRole] = useState("user");
    const [firstname, setFirstname] = useState("");
    const [lastname, setLastname] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // Driver-only fields
    const [licenseNumber, setLicenseNumber] = useState("");
    const [color, setColor] = useState("");
    const [plate, setPlate] = useState("");
    const [capacity, setCapacity] = useState(4);
    const [vehicleType, setVehicleType] = useState("car");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        const payload = {
            firstname,
            lastname,
            email,
            password,
            role
        };

        if (role === "driver") {
            payload.driverDetails = { licenseNumber };
            payload.vehicle = {
                color,
                plate,
                capacity: Number(capacity),
                vehicleType
            };
        }

        try {
            const res = await api.post("/users/register", payload);
            const { token, user } = res.data;

            login(token, user);

            if (user.role === "driver") {
                navigate("/driver-dashboard");
            } else {
                navigate("/home");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Registration failed.");
        } finally {
            setLoading(false);
        }
    };
    return (
        <div style={styles.container}>
            <form onSubmit={handleSubmit} style={styles.card}>
                <h2 style={styles.title}>Create Account</h2>
                {error && <p style={styles.error}>{error}</p>}

                <div style={styles.roleToggle}>
                    <button
                        type="button"
                        onClick={() => setRole("user")}
                        style={role === "user" ? styles.activeRole : styles.inactiveRole}
                    >
                        Passenger
                    </button>
                    <button
                        type="button"
                        onClick={() => setRole("driver")}
                        style={role === "driver" ? styles.activeRole : styles.inactiveRole}
                    >
                        Driver
                    </button>
                </div>

                <div style={{ display: "flex", gap: "0.5rem" }}>
                    <input
                        type="text"
                        placeholder="First name"
                        value={firstname}
                        onChange={(e) => setFirstname(e.target.value)}
                        required
                        style={{ ...styles.input, flex: 1 }}
                    />
                    <input
                        type="text"
                        placeholder="Last name"
                        value={lastname}
                        onChange={(e) => setLastname(e.target.value)}
                        style={{ ...styles.input, flex: 1 }}
                    />
                </div>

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
                    placeholder="Password (min 6 chars)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={styles.input}
                />

                {role === "driver" && (
                    <>
                        <hr style={{ width: "100%", border: "0.5px solid #eee" }} />
                        <input
                            type="text"
                            placeholder="Driver License Number"
                            value={licenseNumber}
                            onChange={(e) => setLicenseNumber(e.target.value)}
                            required
                            style={styles.input}
                        />
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                            <input
                                type="text"
                                placeholder="Vehicle Color"
                                value={color}
                                onChange={(e) => setColor(e.target.value)}
                                required
                                style={{ ...styles.input, flex: 1 }}
                            />
                            <input
                                type="text"
                                placeholder="Plate Number"
                                value={plate}
                                onChange={(e) => setPlate(e.target.value)}
                                required
                                style={{ ...styles.input, flex: 1 }}
                            />
                        </div>
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                            <select
                                value={vehicleType}
                                onChange={(e) => setVehicleType(e.target.value)}
                                style={{ ...styles.input, flex: 1 }}
                            >
                                <option value="car">Car</option>
                                <option value="auto">Auto</option>
                                <option value="motorcycle">Motorcycle</option>
                            </select>
                            <input
                                type="number"
                                min="1"
                                max="8"
                                placeholder="Capacity"
                                value={capacity}
                                onChange={(e) => setCapacity(e.target.value)}
                                required
                                style={{ ...styles.input, flex: 1 }}
                            />
                        </div>
                    </>
                )}

                <button type="submit" disabled={loading} style={styles.button}>
                    {loading ? "Creating account..." : "Register"}
                </button>

                <p style={styles.footerText}>
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </form>
        </div>
    );
}

const styles = {
    container: { minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f4f4f4", fontFamily: "sans-serif", padding: "1rem" },
    card: { background: "#fff", padding: "2rem", borderRadius: "10px", width: "100%", maxWidth: "420px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", display: "flex", flexDirection: "column", gap: "0.85rem" },
    title: { margin: 0, textAlign: "center" },
    roleToggle: { display: "flex", gap: "0.5rem" },
    activeRole: { flex: 1, padding: "0.6rem", background: "#000", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" },
    inactiveRole: { flex: 1, padding: "0.6rem", background: "#e5e5e5", color: "#333", border: "none", borderRadius: "6px", cursor: "pointer" },
    input: { padding: "0.7rem", borderRadius: "6px", border: "1px solid #ccc", fontSize: "0.95rem" },
    button: { padding: "0.8rem", borderRadius: "6px", border: "none", background: "#000", color: "#fff", fontSize: "1rem", fontWeight: "bold", cursor: "pointer" },
    error: { color: "#d93025", background: "#fce8e6", padding: "0.5rem", borderRadius: "4px", margin: 0, fontSize: "0.9rem" },
    footerText: { textAlign: "center", margin: 0, fontSize: "0.9rem" }
};