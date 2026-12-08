import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function DriverDashboard() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [availableRides, setAvailableRides] = useState([]);
    const [activeRide, setActiveRide] = useState(null);
    const [error, setError] = useState("");
    const [loadingId, setLoadingId] = useState(null);

    const fetchAvailableRides = async () => {
        try {
            const res = await api.get("/rides/available");
            setAvailableRides(res.data.rides || []);
        } catch (err) {
            console.error("Failed to fetch available rides:", err);
        }
    };

    // Poll available rides every 4 seconds when driver is free
    useEffect(() => {
        if (activeRide) return;

        fetchAvailableRides();
        const interval = setInterval(fetchAvailableRides, 4000);
        return () => clearInterval(interval);
    }, [activeRide]);

    // Poll active ride status in case passenger cancels before trip starts
    useEffect(() => {
        if (!activeRide || ["completed", "cancelled"].includes(activeRide.status)) {
            return;
        }

        const interval = setInterval(async () => {
            try {
                const res = await api.get(`/rides/${activeRide._id}`);
                const updated = res.data.ride;

                if (updated.status === "cancelled") {
                    setError("Passenger cancelled the ride.");
                    setActiveRide(null);
                } else {
                    setActiveRide(updated);
                }
            } catch (err) {
                console.error("Active ride polling error:", err);
            }
        }, 4000);

        return () => clearInterval(interval);
    }, [activeRide]);

    const handleAcceptRide = async (rideId) => {
        setError("");
        setLoadingId(rideId);
        try {
            const res = await api.patch(`/rides/${rideId}/accept`);
            setActiveRide(res.data.ride);
        } catch (err) {
            setError(err.response?.data?.message || "Could not accept ride.");
            fetchAvailableRides();
        } finally {
            setLoadingId(null);
        }
    };

    const handleStartRide = async () => {
        if (!activeRide) return;
        setError("");
        try {
            const res = await api.patch(`/rides/${activeRide._id}/start`);
            setActiveRide(res.data.ride);
        } catch (err) {
            setError(err.response?.data?.message || "Could not start ride.");
        }
    };

    const handleCompleteRide = async () => {
        if (!activeRide) return;
        setError("");
        try {
            await api.patch(`/rides/${activeRide._id}/complete`);
            setActiveRide(null);
            fetchAvailableRides();
        } catch (err) {
            setError(err.response?.data?.message || "Could not complete ride.");
        }
    };

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div style={styles.page}>
            <header style={styles.header}>
                <h2 style={{ margin: 0 }}>Uber Clone — Driver</h2>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <span>Captain {user?.fullname?.firstname || "Driver"}</span>
                    <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
                </div>
            </header>

            <main style={styles.main}>
                {error && <p style={styles.error}>{error}</p>}

                {/* Active Ride Control Panel */}
                {activeRide ? (
                    <section style={styles.card}>
                        <h3 style={{ marginTop: 0 }}>
                            Current Trip: <span style={styles.badge}>{activeRide.status.toUpperCase()}</span>
                        </h3>
                        <p><strong>Passenger:</strong> {activeRide.user?.fullname?.firstname} {activeRide.user?.fullname?.lastname}</p>
                        <p><strong>Pickup:</strong> {activeRide.pickup}</p>
                        <p><strong>Destination:</strong> {activeRide.destination}</p>
                        <p><strong>Fare:</strong> ₹{activeRide.fare}</p>

                        <div style={{ display: "flex", gap: "0.8rem", marginTop: "1rem" }}>
                            {activeRide.status === "accepted" && (
                                <button onClick={handleStartRide} style={styles.primaryBtn}>
                                    Start Ride
                                </button>
                            )}
                            {activeRide.status === "ongoing" && (
                                <button onClick={handleCompleteRide} style={styles.completeBtn}>
                                    Complete Ride
                                </button>
                            )}
                        </div>
                    </section>
                ) : (
                    /* Available Rides Feed */
                    <section style={styles.card}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <h3 style={{ marginTop: 0 }}>Available Ride Requests</h3>
                            <button onClick={fetchAvailableRides} style={styles.refreshBtn}>Refresh</button>
                        </div>

                        {availableRides.length === 0 ? (
                            <p style={{ color: "#666" }}>No pending rides right now. Waiting for requests...</p>
                        ) : (
                            availableRides.map((ride) => (
                                <div key={ride._id} style={styles.rideItem}>
                                    <div>
                                        <strong>{ride.pickup}</strong> → <strong>{ride.destination}</strong>
                                        <div style={{ fontSize: "0.85rem", color: "#555", marginTop: "4px" }}>
                                            Passenger: {ride.user?.fullname?.firstname || "Rider"} • Fare: ₹{ride.fare}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleAcceptRide(ride._id)}
                                        disabled={loadingId === ride._id}
                                        style={styles.acceptBtn}
                                    >
                                        {loadingId === ride._id ? "Accepting..." : "Accept"}
                                    </button>
                                </div>
                            ))
                        )}
                    </section>
                )}
            </main>
        </div>
    );
}

const styles = {
    page: { minHeight: "100vh", background: "#f4f4f4", fontFamily: "sans-serif" },
    header: { background: "#000", color: "#fff", padding: "1rem 2rem", display: "flex", justifyContent: "space-between", alignItems: "center" },
    logoutBtn: { background: "#333", color: "#fff", border: "none", padding: "0.5rem 1rem", borderRadius: "6px", cursor: "pointer" },
    main: { maxWidth: "620px", margin: "2rem auto", padding: "0 1rem", display: "flex", flexDirection: "column", gap: "1.5rem" },
    card: { background: "#fff", padding: "1.5rem", borderRadius: "10px", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" },
    rideItem: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.9rem 0", borderBottom: "1px solid #eee", gap: "1rem" },
    acceptBtn: { padding: "0.6rem 1.2rem", background: "#000", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" },
    primaryBtn: { padding: "0.8rem 1.4rem", background: "#000", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" },
    completeBtn: { padding: "0.8rem 1.4rem", background: "#1e8e3e", color: "#fff", border: "none", borderRadius: "6px", fontWeight: "bold", cursor: "pointer" },
    refreshBtn: { padding: "0.4rem 0.8rem", background: "#eee", border: "none", borderRadius: "6px", cursor: "pointer" },
    badge: { background: "#000", color: "#fff", padding: "2px 8px", borderRadius: "4px", fontSize: "0.85rem" },
    error: { color: "#d93025", background: "#fce8e6", padding: "0.6rem", borderRadius: "6px", margin: 0 }
};