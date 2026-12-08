const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
console.log("AUTH MIDDLEWARE EXECUTED!");
    try {

        // Step 1: Get token from request header
        const token = req.headers.authorization?.split(" ")[1];
console.log("Token received:",!!token);
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access denied. No token provided."
            });
        }

        // Step 2: Verify JWT token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
console.log("JWT VERIFIED SUCCESSFULLY!");
        // Step 3: Store decoded user information
        req.user = decoded;

        // Step 4: Move to next middleware or route
        next();

    } catch (error) {
console.error("JWT Verification Error:",error.message);
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });

    }

};

module.exports = authMiddleware;