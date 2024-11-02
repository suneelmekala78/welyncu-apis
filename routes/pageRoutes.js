import express from "express";
import { createPage } from "../controllers/pageController.js";
import userAuth from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/create-page", userAuth, createPage)

export default router;