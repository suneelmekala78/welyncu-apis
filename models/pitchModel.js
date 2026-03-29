import mongoose, { Schema } from "mongoose";

const pitchSchema = new mongoose.Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "Users", required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    videoUrl: { type: String, required: true },
    thumbnail: { type: String, default: "" },
    pitchType: {
      type: String,
      enum: ["startup", "job-seeker", "freelancer", "investor", "general"],
      default: "general",
    },
    tags: { type: Array, default: [] },
    likes: [{ type: Schema.Types.ObjectId, ref: "Users" }],
    comments: [
      {
        user: { type: Schema.Types.ObjectId, ref: "Users" },
        text: { type: String },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    views: [{ type: Schema.Types.ObjectId, ref: "Users" }],
  },
  { timestamps: true }
);

const Pitches = mongoose.model("Pitches", pitchSchema);

export default Pitches;
