const mongoose = require("mongoose");

const rideSchema = new mongoose.Schema({

    // User who booked the ride
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Driver who accepts the ride
    driver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    // Pickup location
    pickup: {
        type: String,
        required: true
    },

    // Destination location
    destination: {
        type: String,
        required: true
    },

    // Ride fare
    fare: {
        type: Number,
        required: true
    },

    // Current ride status
    status: {
        type: String,
        enum: ["pending", "accepted", "ongoing", "completed", "cancelled"],
        default: "pending"
    }

}, { timestamps: true });

const Ride = mongoose.model("Ride", rideSchema);

module.exports = Ride;