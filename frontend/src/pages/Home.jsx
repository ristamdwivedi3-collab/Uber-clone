import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Home() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [pickup, setPickup] = useState("");
    const [destination, setDestination] = useState("");
    const [fare, setFare] = useState(150);

    const [activeRide, setActiveRide] = useState(null);
    const [rideHistory, setRideHistory] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchMyRides = async () => {
        try {
            const res = await api.get("/rides/my-rides");
            const rides = res.data.rides || [];
            setRideHistory(rides);

            // Resume tracking if there is already an ongoing/accepted/pending ride
            const ongoing = rides.find((r) =>
                ["pending", "accepted", "ongoing"].includes(r.status)
            );
            setActiveRide(ongoing || null);
        } catch (err) {
            console.error("Failed to fetch rides:", err);
        }
    };

    useEffect(() => {
        fetchMyRides();
    }, []);

    // Poll active ride every 4 seconds for live driver updates
    useEffect(() => {
        if (!activeRide || ["completed", "cancelled"].includes(activeRide.status)) {
            return;
        }

        const interval = setInterval(async () => {
            try {
                const res = await api.get(`/rides/${activeRide._id}`);
                const updated = res.data.ride;
                setActiveRide(updated);

                if (["completed", "cancelled"].includes(updated.status)) {
                    fetchMyRides();
                }
            } catch (err) {
                console.error("Polling error:", err);
            }
        }, 4000);

        return () => clearInterval(interval);
    }, [activeRide]);

    const handleBookRide = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await api.post("/rides/book", {
                pickup,
                destination,
                fare: Number(fare)
            });
            setActiveRide(res.data.ride);
            setPickup("");
            setDestination("");
            fetchMyRides();
        } catch (err) {
            setError(err.response?.data?.message || "Could not book ride.");
        } finally {
            setLoading(false);
        }
    };

    const handleCancelRide = async () => {
        if (!activeRide) return;
        try {
            const res = await api.patch(`/rides/${activeRide._id}/cancel`);
            setActiveRide(res.data.ride);
            fetchMyRides();
        } catch (err) {
            setError(err.response?.data?.message || "Could not cancel ride.");
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div style={styles.page}>
            <header style={styles.header}>
                <h2 style={{ margin: 0 }}>Uber Clone — Passenger</h2>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <span>Hi, {user?.fullname?.firstname || "Rider"}</span>
                    <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
                </div>
            </header>

            <main style={styles.main}>
                {error && <p style={styles.error}>{error}</p>}

                {/* Live Ride Tracker OR Booking Form */}
                {activeRide && ["pending", "accepted", "ongoing"].includes(activeRide.status) ? (
                    <section style={styles.card}>
                        <h3>Live Ride Status: <span style={styles.badge}>{activeRide.status.toUpperCase()}</span></h3>
                        <p><strong>Pickup:</strong> {activeRide.pickup}</p>
                        <p><strong>Destination:</strong> {activeRide.destination}</p>
                        <p><strong>Fare:</strong> ₹{activeRide.fare}</p>

                        {activeRide.driver ? (
                            <div style={styles.driverBox}>
                                <p style={{ margin: "0 0 4px" }}>
                                    <strong>Driver:</strong> {activeRide.driver.fullname?.firstname} {activeRide.driver.fullname?.lastname}
                                </p>
                                <p style={{ margin: 0 }}>
                                    <strong>Vehicle:</strong> {activeRide.driver.vehicle?.color} {activeRide.driver.vehicle?.vehicleType} ({activeRide.driver.vehicle?.plate})
                                </p>
                            </div>
                        ) : (
                            <p style={{ color: "#666" }}>Searching for nearby drivers...</p>
                        )}

                        {["pending", "accepted"].includes(activeRide.status) && (
                            <button onClick={handleCancelRide} style={styles.cancelBtn}>
                                Cancel Ride
                            </button>
                        )}
                    </section>
                ) : (
                    <section style={styles.card}>
                        <h3 style={{ marginTop: 0 }}>Book a Ride</h3>
                        <form onSubmit={handleBookRide} style={styles.form}>
                            <input
                                type="text"
                                placeholder="Pickup location"
                                value={pickup}
                                onChange={(e) => setPickup(e.target.value)}
                                required
                                style={styles.input}
                            />
                            <input
                                type="text"
                                placeholder="Destination"
                                value={destination}
                                onChange={(e) => setDestination(e.target.value)}
                                required
                                style={styles.input}
                            />
                            <input
                                type="number"
                                min="20"
                                placeholder="Fare (₹)"
                                value={fare}
                                onChange={(e) => setFare(e.target.value)}
                                required
                                style={styles.input}
                            />
                            <button type="submit" disabled={loading} style={styles.primaryBtn}>
                                {loading ? "Requesting..." : "Request Ride"}
                            </button>
                        </form>
                    </section>
                )}

                {/* Ride History */}
                <section style={styles.card}>
                    <h3 style={{ marginTop: 0 }}>Your Rides</h3>
                    {rideHistory.length === 0 ? (
                        <p style={{ color: "#666" }}>No rides yet.</p>
                    ) : (
                        rideHistory.map((ride) => (
                            <div key={ride._id} style={styles.historyItem}>
                                <div>
                                    <strong>{ride.pickup}</strong> → <strong>{ride.destination}</strong>
                                    <div style={{ fontSize: "0.85rem", color: "#555" }}>
                                        Fare: ₹{ride.fare} • Status: {ride.status}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </section>
            </main>
        </div>
    );
}

const styles = {
    page: { minHeight: "100vh", background: "#f4f4f4", fontFamily: "sans-serif" },
    header: { background: "#000", color: "#fff", padding: "1rem 2rem", display: "flex", justifyContent: "space-between", alignItems: "center" },
    logoutBtn: { background: "#333", color: "#fff", border: "none", padding: "0.5rem 1rem", borderRadius: "6px", cursor: "pointer" },
    main: { maxWidth: "600px", margin: "2rem auto", padding: "0 1rem", display: "flex", flexDirection: "column", gap: "1.5rem" },
    card: { background: "#fff", padding: "1.5rem", borderRadius: "10px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" },
    form: { display: "flex", flexDirection: "column", gap: "0.8rem" },
    input: { padding: "0.75rem", borderRadius: "6px", border: "1px solid #ccc", fontSize: "1rem" },
    primaryBtn: { padding: "0.8rem", background: "#000", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" },
    cancelBtn: { marginTop: "1rem", padding: "0.7rem 1.2rem", background: "#d93025", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" },
    badge: { background: "#000", color: "#fff", padding: "2px 8px", borderRadius: "4px", fontSize: "0.85rem" },
    driverBox: { background: "#f0f7ff", padding: "0.8rem", borderRadius: "6px", marginTop: "0.5rem" },
    historyItem: { padding: "0.75rem 0", borderBottom: "1px solid #eee" },
    error: { color: "#d93025", background: "#fce8e6", padding: "0.6rem", borderRadius: "6px", margin: 0 }
};