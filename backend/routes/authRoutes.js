
const express = require("express");

const router = express.Router();

const {
    registerUser,
    loginUser
} = require("../controllers/authController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Protected employee route
router.get(
    "/employee-profile",
    protect,
    authorizeRoles("Employee", "Admin"),
    (req, res) => {
        res.json({
            message: "Welcome! You have accessed the protected route.",
            user: req.user
        });
    }
);

module.exports = router;
