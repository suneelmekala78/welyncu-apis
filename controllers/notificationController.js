import Notification from "../models/notificationModel.js";

// Create a notification (helper used internally by other controllers)
export const createNotification = async ({
  recipient,
  sender,
  type,
  message,
  referenceId,
}) => {
  if (String(recipient) === String(sender)) return null; // Don't notify yourself
  const notification = await Notification.create({
    recipient,
    sender,
    type,
    message,
    referenceId,
  });
  return notification;
};

// GET /notification - get all notifications for the logged-in user
export const getNotifications = async (req, res) => {
  try {
    const { userId } = req.user;

    const notifications = await Notification.find({ recipient: userId })
      .populate("sender", "fullName profileUrl headline")
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({
      recipient: userId,
      isRead: false,
    });

    return res.status(200).json({
      status: "success",
      notifications,
      unreadCount,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: "fail",
      message: "Error fetching notifications",
    });
  }
};

// PUT /notification/read/:id - mark a single notification as read
export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res
        .status(404)
        .json({ status: "fail", message: "Notification not found" });
    }

    return res
      .status(200)
      .json({ status: "success", message: "Notification marked as read" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: "fail",
      message: "Error updating notification",
    });
  }
};

// PUT /notification/read-all - mark all notifications as read
export const markAllAsRead = async (req, res) => {
  try {
    const { userId } = req.user;

    await Notification.updateMany(
      { recipient: userId, isRead: false },
      { isRead: true }
    );

    return res
      .status(200)
      .json({ status: "success", message: "All notifications marked as read" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: "fail",
      message: "Error updating notifications",
    });
  }
};

// DELETE /notification/:id
export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.user;

    const notification = await Notification.findOneAndDelete({
      _id: id,
      recipient: userId,
    });

    if (!notification) {
      return res
        .status(404)
        .json({ status: "fail", message: "Notification not found" });
    }

    return res
      .status(200)
      .json({ status: "success", message: "Notification deleted" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: "fail",
      message: "Error deleting notification",
    });
  }
};
