import express from "express";
import authRoute from "./authRoutes.js";
import userRoute from "./userRoutes.js";
import postRoute from "./postRoutes.js";
import pageRoute from "./pageRoutes.js";
import tictactoeRoute from "./tictactoeRoutes.js";
import conversationRoute from "./conversationRoutes.js";
import messageRoute from "./messageRoutes.js";

const router = express.Router();

router.use("/auth", authRoute);
router.use("/user", userRoute);
router.use("/posts", postRoute);
router.use("/pages", pageRoute);
router.use("/tictactoe", tictactoeRoute);
router.use("/conversation", conversationRoute);
router.use("/message", messageRoute);

export default router;
