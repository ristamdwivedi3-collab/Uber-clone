const express = require("express");
const jwt=require("jsonwebtoken");
const authMiddleware=require("../middleware/auth.middleware");
const roleMiddleware=require("../middleware/role.middleware");
const router = express.Router();

// Import User Model
const User = require("../models/User");

// Register route
router.post("/register", async (req, res) => {

    try {

        console.log("Registration request received!");

        const { firstname, lastname, email, password } = req.body;

        // Step 1: Validate required fields
        if (!firstname || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide firstname, email and password"
            });
        }

        // Step 2: Check existing user
        const existingUser = await User.findOne({ email });

        console.log("Email check completed!");

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already registered"
            });
        }

        // Step 3: Create new user
        const newUser = new User({
            fullname: {
                firstname,
                lastname
            },
            email,
            password
        });

        console.log("User object created!");

        // Step 4: Save user in MongoDB
        await newUser.save();

        console.log("User saved successfully!");

        // Step 5: Send success response
        return res.status(201).json({
            success: true,
            message: "User registered successfully",

            user: {
                id: newUser._id,
                firstname: newUser.fullname.firstname,
                lastname: newUser.fullname.lastname,
                email: newUser.email,
                role: newUser.role
            }
        });

    } catch (error) {

        console.error("JWT Verification Error:", error.message);

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }

});
// Driver Registration Route
router.post("/driver-register", async (req, res) => {

    try {

        const { firstname, lastname, email, password } = req.body;

        // Step 1: Validate required fields
        if (!firstname || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide firstname, email and password"
            });
        }

        // Step 2: Check existing user
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already registered"
            });
        }

        // Step 3: Create driver
        const newDriver = new User({
            fullname: {
                firstname,
                lastname
            },
            email,
            password,
            role: "driver"
        });

        // Step 4: Save driver
        await newDriver.save();

        // Step 5: Send response
        return res.status(201).json({
            success: true,
            message: "Driver registered successfully",
            driver: {
                id: newDriver._id,
                firstname: newDriver.fullname.firstname,
                lastname: newDriver.fullname.lastname,
                email: newDriver.email,
                role: newDriver.role
            }
        });

    } catch (error) {

        console.error("Driver Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }

});
router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password"
            });
        }

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                userId: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: user._id,
                firstname: user.fullname.firstname,
                lastname: user.fullname.lastname,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {

        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    }

});
// Protected Profile Route
router.get("/profile", authMiddleware, async (req, res) => {

    try {

        const user = await User.findById(req.user.userId).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user
        });

    } catch (error) {

        console.error("Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    }

});
// Driver Only Route
// Driver Only Route
router.get(
    "/driver-dashboard",
    authMiddleware,
    roleMiddleware(["driver"]),
    (req, res) => {

        return res.status(200).json({
            success: true,
            message: "Welcome to Driver Dashboard!",
            user: req.user
        });

    }
);
// Driver Details Route
router.post(
    "/driver-details",
    authMiddleware,
    roleMiddleware(["driver"]),
    async (req, res) => {

        try {

            const {
                phone,
                licenseNumber,
                vehicleType,
                vehicleNumber,
                vehicleColor
            } = req.body;

            // Step 1: Validate fields
            if (
                !phone ||
                !licenseNumber ||
                !vehicleType ||
                !vehicleNumber ||
                !vehicleColor
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide all driver and vehicle details"
                });
            }

            // Step 2: Update driver details
            const driver = await User.findByIdAndUpdate(
                req.user.userId,
                {
                    $set: {
                        driverDetails: {
                            phone,
                            licenseNumber
                        },
                        vehicle: {
                            vehicleType,
                            vehicleNumber,
                            vehicleColor
                        }
                    }
                },
                {
                    new: true,
                    runValidators: true
                }
            ).select("-password");

            // Step 3: Check driver existence
            if (!driver) {
                return res.status(404).json({
                    success: false,
                    message: "Driver not found"
                });
            }

            // Step 4: Send response
            return res.status(200).json({
                success: true,
                message: "Driver details updated successfully",
                driver
            });

        } catch (error) {

            console.error("Driver Details Error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });

        }

    }
);
// Get Driver Details Route
router.get(
    "/driver-details",
    authMiddleware,
    roleMiddleware(["driver"]),
    async (req, res) => {

        try {

            // Step 1: Find logged-in driver
            const driver = await User.findById(req.user.userId)
                .select("-password");

            // Step 2: Check driver existence
            if (!driver) {
                return res.status(404).json({
                    success: false,
                    message: "Driver not found"
                });
            }

            // Step 3: Send driver details
            return res.status(200).json({
                success: true,
                message: "Driver details fetched successfully",
                driver: {
                    fullname: driver.fullname,
                    email: driver.email,
                    role: driver.role,
                    driverDetails: driver.driverDetails,
                    vehicle: driver.vehicle
                }
            });

        } catch (error) {

            console.error("Get Driver Details Error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });

        }

    }
);
module.exports=router;