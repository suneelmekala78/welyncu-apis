import mongoose, { Schema } from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: Schema.Types.ObjectId,
      ref: "Users",
      required: true,
      index: true,
    },
    sender: {
      type: Schema.Types.ObjectId,
      ref: "Users",
      required: true,
    },
    type: {
      type: String,
      enum: [
        "connection_request",
        "connection_accepted",
        "follow",
        "post_like",
        "post_comment",
        "story_like",
        "story_reply",
        "game_invite",
      ],
      required: true,
    },
    referenceId: {
      type: Schema.Types.ObjectId, // post id, story id, etc.
    },
    message: {
      type: String,
      required: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
