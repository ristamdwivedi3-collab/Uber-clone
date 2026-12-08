import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import DriverDashboard from "./pages/DriverDashboard";

function ProtectedRoute({ children, allowedRole }) {
    const { token, user } = useAuth();

    if (!token || !user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRole && user.role !== allowedRole) {
        return (
            <Navigate
                to={user.role === "driver" ? "/driver-dashboard" : "/home"}
                replace
            />
        );
    }

    return children;
}

export default function App() {
    const { token, user } = useAuth();

    const defaultRedirect = !token || !user
        ? "/login"
        : user.role === "driver"
            ? "/driver-dashboard"
            : "/home";

    return (
        <Routes>
            <Route path="/" element={<Navigate to={defaultRedirect} replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
                path="/home"
                element={
                    <ProtectedRoute allowedRole="user">
                        <Home />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/driver-dashboard"
                element={
                    <ProtectedRoute allowedRole="driver">
                        <DriverDashboard />
                    </ProtectedRoute>
                }
            />
            <Route path="*" element={<Navigate to={defaultRedirect} replace />} />
        </Routes>
    );
}