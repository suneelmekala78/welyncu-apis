import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: String,
    },
    sender: {
      type: String,
    },
    text: {
      type: String,
    },
    mediaUrl: {
      type: String, // S3 URL for image/video/file
    },
    mediaType: {
      type: String, // "image", "video", "file"
    },
    reactions: [
      {
        user: { type: String },
        emoji: { type: String },
      },
    ],
    isEdited: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedFor: [
      { type: String }, // userIds who chose "delete for me"
    ],
  },
  { timestamps: true }
);

const Message = mongoose.model("Message", messageSchema);

export default Message;
