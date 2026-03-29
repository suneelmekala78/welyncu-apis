import express from "express";
import authRoute from "./authRoutes.js";
import userRoute from "./userRoutes.js";
import postRoute from "./postRoutes.js";
import pageRoute from "./pageRoutes.js";
import tictactoeRoute from "./tictactoeRoutes.js";
import conversationRoute from "./conversationRoutes.js";
import messageRoute from "./messageRoutes.js";
import notificationRoute from "./notificationRoutes.js";
import storyRoute from "./storyRoutes.js";
import jobRoute from "./jobRoutes.js";
import resumeRoute from "./resumeRoutes.js";
import startupRoute from "./startupRoutes.js";
import pitchRoute from "./pitchRoutes.js";
import mentorshipRoute from "./mentorshipRoutes.js";

const router = express.Router();

router.use("/auth", authRoute);
router.use("/user", userRoute);
router.use("/posts", postRoute);
router.use("/pages", pageRoute);
router.use("/tictactoe", tictactoeRoute);
router.use("/conversation", conversationRoute);
router.use("/message", messageRoute);
router.use("/notification", notificationRoute);
router.use("/story", storyRoute);
router.use("/jobs", jobRoute);
router.use("/resumes", resumeRoute);
router.use("/startups", startupRoute);
router.use("/pitches", pitchRoute);
router.use("/mentorships", mentorshipRoute);

export default router;
