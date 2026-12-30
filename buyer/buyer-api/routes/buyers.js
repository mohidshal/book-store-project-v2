
const buyerAuth = require("../middleware/buyerAuth");
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Buyer = require("../models/Buyer");

const router = express.Router();


// ===================================
// BUYER REGISTRATION
// POST /api/buyers/register
// ===================================

router.post("/register", async (req, res) => {

    try {

        const { name, email, phone, password } = req.body;

        // Validate required fields
        if (!name || !email || !phone || !password) {
            return res.status(400).json({
                message: "Please fill in all required fields"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check existing buyer
        const existingBuyer = await Buyer.findOne({
            email: normalizedEmail
        });

        if (existingBuyer) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create buyer account
        const buyer = await Buyer.create({

            name: name.trim(),

            email: normalizedEmail,

            phone: phone.trim(),

            password: hashedPassword

        });

        // Generate JWT token
        const token = jwt.sign(
            { buyerId: buyer._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(201).json({

            message: "Buyer registered successfully",

            token,

            buyer: {
                id: buyer._id,
                name: buyer.name,
                email: buyer.email,
                phone: buyer.phone
            }

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Registration failed"
        });

    }

});


// ===================================
// BUYER LOGIN
// POST /api/buyers/login
// ===================================

router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        // Find buyer
        const buyer = await Buyer.findOne({
            email: email.trim().toLowerCase()
        });

        if (!buyer) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Verify password
        const isMatch = await bcrypt.compare(
            password,
            buyer.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Generate token
        const token = jwt.sign(
            { buyerId: buyer._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({

            message: "Login successful",

            token,

            buyer: {
                id: buyer._id,
                name: buyer.name,
                email: buyer.email,
                phone: buyer.phone
            }

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Login failed"
        });

    }

});

// ===================================
// GET LOGGED-IN BUYER PROFILE
// GET /api/buyers/me
// ===================================

router.get("/me", buyerAuth, async (req, res) => {

    try {

        // Find buyer using authenticated buyer ID
        const buyer = await Buyer.findById(
            req.buyerId
        ).select("-password");

        if (!buyer) {

            return res.status(404).json({
                message: "Buyer account not found"
            });

        }

        res.status(200).json({

            message: "Buyer profile fetched successfully",

            buyer

        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Unable to fetch buyer profile"
        });

    }

});

// ===================================
// UPDATE BUYER PROFILE
// PUT /api/buyers/me
// ===================================

router.put("/me", buyerAuth, async (req, res) => {

    try {

        const { name, email, phone } = req.body;

        // Validate input
        if (!name || !email || !phone) {
            return res.status(400).json({
                message: "Please fill in all fields."
            });
        }

        const cleanName = String(name).trim();
        const cleanEmail = String(email).trim().toLowerCase();
        const cleanPhone = String(phone).trim();

        if (cleanName.length < 2 || cleanName.length > 80) {
            return res.status(400).json({
                message: "Name must contain 2 to 80 characters."
            });
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail)) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        if (cleanPhone.length < 7 || cleanPhone.length > 25) {
            return res.status(400).json({
                message: "Please enter a valid phone number."
            });
        }

        // Find logged-in buyer
        const buyer = await Buyer.findById(req.buyerId);

        if (!buyer) {
            return res.status(404).json({
                message: "Buyer account not found."
            });
        }

        // Check whether another buyer uses this email
        const existingBuyer = await Buyer.findOne({
            email: cleanEmail,
            _id: { $ne: buyer._id }
        });

        if (existingBuyer) {
            return res.status(409).json({
                message: "This email is already registered."
            });
        }

        // Update profile
        buyer.name = cleanName;
        buyer.email = cleanEmail;
        buyer.phone = cleanPhone;

        await buyer.save();

        res.status(200).json({

            message: "Profile updated successfully.",

            buyer: {
                id: buyer._id,
                name: buyer.name,
                email: buyer.email,
                phone: buyer.phone
            }

        });

    } catch (error) {

        console.error("Profile update error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "This email is already registered."
            });
        }

        res.status(500).json({
            message: "Unable to update profile."
        });

    }

});

// ===================================
// CHANGE BUYER PASSWORD
// PUT /api/buyers/change-password
// ===================================

router.put("/change-password", buyerAuth, async (req, res) => {

    try {

        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: "Please enter both passwords."
            });
        }

        if (
            typeof newPassword !== "string" ||
            newPassword.length < 6 ||
            newPassword.length > 72
        ) {
            return res.status(400).json({
                message: "New password must contain 6 to 72 characters."
            });
        }

        // Find logged-in buyer
        const buyer = await Buyer.findById(req.buyerId);

        if (!buyer) {
            return res.status(404).json({
                message: "Buyer account not found."
            });
        }

        // Verify current password
        const passwordMatch = await bcrypt.compare(
            currentPassword,
            buyer.password
        );

        if (!passwordMatch) {
            return res.status(400).json({
                message: "Your current password is incorrect."
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: "New password must be different."
            });
        }

        // Hash the new password before saving
        const hashedPassword = await bcrypt.hash(
            newPassword,
            12
        );

        buyer.password = hashedPassword;

        await buyer.save();

        res.status(200).json({
            message: "Password changed successfully."
        });

    } catch (error) {

        console.error("Password change error:", error);

        res.status(500).json({
            message: "Unable to change password."
        });

    }

});


module.exports = router;
