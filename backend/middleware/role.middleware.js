const roleMiddleware = (allowedRoles) => {

    return (req, res, next) => {

        // Check user's role
        if (!allowedRoles.includes(req.user.role)) {

            return res.status(403).json({
                success: false,
                message: "Access denied. You don't have permission."
            });

        }

        // Allow access
        next();

    };

};

module.exports = roleMiddleware;