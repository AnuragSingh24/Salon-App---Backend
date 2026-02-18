const express = require('express');
const router = express.Router();
const jwt = require("jsonwebtoken");
const authController = require('../controllers/authController');
const passport = require("passport");
router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.put("/change-password", authController.changePassword);
router.post("/send-otp", authController.sendOtp);
router.post("/verify-otp", authController.verifyOtp);
router.post("/reset-password", authController.resetPassword);
router.get(
    "/google",
    passport.authenticate("google", {
        scope: ["profile", "email"]
    })
);

router.get(
  "/google/callback",
  passport.authenticate("google", { session: false }),
  (req, res) => {
    console.log("GOOGLE CALLBACK HIT", req.user); // 👈

    if (!req.user) {
      return res.redirect("http://localhost:3002/auth?error=user_not_found");
    }

    const token = jwt.sign(
      { id: req.user._id, role: req.user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.redirect(
      `http://localhost:3002/auth-success?token=${encodeURIComponent(token)}&role=${req.user.role}`
    );
  }
);



module.exports = router;
