const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Ride = require("../models/Ride");
const authMiddleware = require("../middleware/auth.middleware");
const roleMiddleware = require("../middleware/role.middleware");

// Book a new ride
router.post("/book", authMiddleware, async (req, res) => {
    try {
        const { pickup, destination, fare } = req.body;

        // Validate input
        if (!pickup || !destination || fare === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide pickup, destination and fare"
            });
        }

        if (Number(fare) <= 0 || !Number.isFinite(Number(fare))) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid fare"
            });
        }

        // Create a new ride
        const newRide = new Ride({
            user: req.user.userId,
            pickup,
            destination,
            fare: Number(fare)
        });

        // Save ride in MongoDB
        await newRide.save();

        return res.status(201).json({
            success: true,
            message: "Ride booked successfully",
            ride: newRide
        });

    } catch (error) {
        console.error("Ride Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});

// Get all available rides (Driver only)
router.get(
    "/available",
    authMiddleware,
    roleMiddleware(["driver"]),
    async (req, res) => {
        try {
            const rides = await Ride.find({
                status: "pending"
            }).populate("user", "fullname");

            return res.status(200).json({
                success: true,
                message: "Available rides fetched successfully",
                rides
            });

        } catch (error) {
            console.error("Available Rides Error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }
);

// Accept a ride (Driver only)
router.patch(
    "/:rideId/accept",
    authMiddleware,
    roleMiddleware(["driver"]),
    async (req, res) => {
        try {
            const { rideId } = req.params;

            // Validate MongoDB ObjectId format
            if (!mongoose.Types.ObjectId.isValid(rideId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid ride ID"
                });
            }

            // Atomic conditional update to prevent race conditions
            const ride = await Ride.findOneAndUpdate(
                { _id: rideId, status: "pending" },
                { status: "accepted", driver: req.user.userId },
                { new: true }
            ).populate("user", "fullname");

            if (!ride) {
                return res.status(400).json({
                    success: false,
                    message: "Ride not found or already accepted"
                });
            }

            return res.status(200).json({
                success: true,
                message: "Ride accepted successfully",
                ride
            });

        } catch (error) {
            console.error("Accept Ride Error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }
);
// Start a ride (Assigned driver only: accepted -> ongoing)
router.patch(
    "/:rideId/start",
    authMiddleware,
    roleMiddleware(["driver"]),
    async (req, res) => {
        try {
            const { rideId } = req.params;

            if (!mongoose.Types.ObjectId.isValid(rideId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid ride ID"
                });
            }

            const ride = await Ride.findOneAndUpdate(
                {
                    _id: rideId,
                    driver: req.user.userId,
                    status: "accepted"
                },
                { status: "ongoing" },
                { new: true }
            ).populate("user", "fullname");

            if (!ride) {
                return res.status(400).json({
                    success: false,
                    message: "Ride cannot be started. Ensure it is accepted and assigned to you."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Ride started successfully",
                ride
            });

        } catch (error) {
            console.error("Start Ride Error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }
);

// Complete a ride (Assigned driver only: ongoing -> completed)
router.patch(
    "/:rideId/complete",
    authMiddleware,
    roleMiddleware(["driver"]),
    async (req, res) => {
        try {
            const { rideId } = req.params;

            if (!mongoose.Types.ObjectId.isValid(rideId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid ride ID"
                });
            }

            const ride = await Ride.findOneAndUpdate(
                {
                    _id: rideId,
                    driver: req.user.userId,
                    status: "ongoing"
                },
                { status: "completed" },
                { new: true }
            ).populate("user", "fullname");

            if (!ride) {
                return res.status(400).json({
                    success: false,
                    message: "Ride cannot be completed. Ensure it is currently ongoing and assigned to you."
                });
            }

            return res.status(200).json({
                success: true,
                message: "Ride completed successfully",
                ride
            });

        } catch (error) {
            console.error("Complete Ride Error:", error);

            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }
);
// Get logged-in user's ride history
router.get("/my-rides", authMiddleware, async (req, res) => {
    try {
        const rides = await Ride.find({ user: req.user.userId })
            .populate("driver", "fullname driverDetails vehicle")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "User rides fetched successfully",
            rides
        });

    } catch (error) {
        console.error("My Rides Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});
// Cancel a ride (Ride owner only: pending or accepted -> cancelled)
router.patch("/:rideId/cancel", authMiddleware, async (req, res) => {
    try {
        const { rideId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(rideId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ride ID"
            });
        }

        const ride = await Ride.findOneAndUpdate(
            {
                _id: rideId,
                user: req.user.userId,
                status: { $in: ["pending", "accepted"] }
            },
            { status: "cancelled" },
            { new: true }
        );

        if (!ride) {
            return res.status(400).json({
                success: false,
                message: "Ride cannot be cancelled. It may already be ongoing, completed, or cancelled."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Ride cancelled successfully",
            ride
        });

    } catch (error) {
        console.error("Cancel Ride Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});
// Get single ride details (Ride owner or assigned driver only)
router.get("/:rideId", authMiddleware, async (req, res) => {
    try {
        const { rideId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(rideId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid ride ID"
            });
        }

        const ride = await Ride.findById(rideId)
            .populate("user", "fullname")
            .populate("driver", "fullname driverDetails vehicle");

        if (!ride) {
            return res.status(404).json({
                success: false,
                message: "Ride not found"
            });
        }

        const isPassenger = ride.user._id.toString() === req.user.userId;
        const isAssignedDriver =
            ride.driver && ride.driver._id.toString() === req.user.userId;

        if (!isPassenger && !isAssignedDriver) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You are not authorized to view this ride."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Ride fetched successfully",
            ride
        });

    } catch (error) {
        console.error("Get Single Ride Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
});
module.exports = router;