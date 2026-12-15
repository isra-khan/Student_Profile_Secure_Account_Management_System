const express = require("express");
const { register, login } = require("../controllers/authController");
const {
  validateRegistration,
  validateLogin,
} = require("../middleware/validationMiddleware");
const {
  uploadProfileImage,
  handleUploadError,
} = require("../middleware/uploadMiddleware");
const { loginLimiter } = require("../middleware/rateLimitMiddleware");

const router = express.Router();

router.post(
  "/register",
  uploadProfileImage,
  handleUploadError,
  validateRegistration,
  register,
);

router.post("/login", loginLimiter, validateLogin, login);

module.exports = router;
