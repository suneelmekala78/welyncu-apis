import express from "express";
import { ForgotPassword, login, logout, refreshToken, register, resetPassword, verifyRegisterEmailByOTP } from "../controllers/authController.js";

const router = express.Router();

router.post("/register",register);
router.post("/login",login);
router.post("/verify-on-register-email", verifyRegisterEmailByOTP);
router.post("/forgot-password", ForgotPassword);
router.post("/reset-password", resetPassword);
router.post("/refresh-token", refreshToken);
router.post("/logout", logout);


export default router;