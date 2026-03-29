import express from "express";
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from "../controllers/notificationController.js";
import userAuth from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", userAuth, getNotifications);
router.put("/read/:id", userAuth, markAsRead);
router.put("/read-all", userAuth, markAllAsRead);
router.delete("/:id", userAuth, deleteNotification);

export default router;
