const mongoose = require("mongoose");
const User = require("./models/User");

require("dotenv").config();

async function testUser() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected!");

        // Create a test user
        const user = new User({
            fullname: {
                firstname: "Test",
                lastname: "User"
            },
            email: "testuser123@gmail.com",
            password: "hello123"
        });

        // Save user in MongoDB
        await user.save();

        console.log("User Created Successfully!");

        // Check hashed password
        console.log("Stored Password:", user.password);

        // Compare original password
        const isMatch = await user.comparePassword("hello123");

        console.log("Password Match:", isMatch);

        // Compare incorrect password
        const isWrong = await user.comparePassword("wrong123");

        console.log("Wrong Password Match:", isWrong);

        // Delete test user
        await User.deleteOne({ email: "testuser123@gmail.com" });

        console.log("Test User Deleted!");

    } catch (error) {
        console.log("Error:", error.message);

    } finally {
        await mongoose.disconnect();
    }
}

testUser();