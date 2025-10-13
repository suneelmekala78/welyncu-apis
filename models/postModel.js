import mongoose, { Schema } from "mongoose";

// schema
const postSchema = new mongoose.Schema( 
  {
    user: { type: Schema.Types.ObjectId, ref: "Users" },
    style: { type: String },
    caption: { type: String },
    media: [
      {
        url: { type: String, required: true },
        mediaType: {
          type: String,
          enum: ["image", "video", "audio", "pdf"],
          required: true,
        },
        thumbnail: { type: String }, // Optional thumbnail for videos
      },
    ],
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    shares: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    comments: [
      {
        user: {
          _id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
          fullName: { type: String, required: true },
          profileUrl: { type: String }, // Optional profile URL for commenters
        },
        text: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const Posts = mongoose.model("Posts", postSchema);

export default Posts;
