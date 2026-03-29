import mongoose, { Schema } from "mongoose";

const storySchema = new mongoose.Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "Users",
      required: true,
      index: true,
    },
    mediaUrl: {
      type: String, // S3 URL for image/video
    },
    text: {
      type: String, // Text-only story
    },
    backgroundColor: {
      type: String,
      default: "#0a66c2",
    },
    viewers: [
      {
        user: { type: Schema.Types.ObjectId, ref: "Users" },
        viewedAt: { type: Date, default: Date.now },
      },
    ],
    likes: [
      {
        user: { type: Schema.Types.ObjectId, ref: "Users" },
        likedAt: { type: Date, default: Date.now },
      },
    ],
    replies: [
      {
        user: { type: Schema.Types.ObjectId, ref: "Users" },
        text: { type: String, required: true, maxlength: 500 },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    // Poll support
    poll: {
      question: { type: String },
      options: [
        {
          text: { type: String },
          votes: [{ type: Schema.Types.ObjectId, ref: "Users" }],
        },
      ],
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // TTL index: auto-delete when expired
    },
  },
  { timestamps: true }
);

const Story = mongoose.model("Story", storySchema);

export default Story;
