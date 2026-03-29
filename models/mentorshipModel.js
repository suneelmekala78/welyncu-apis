import mongoose, { Schema } from "mongoose";

const mentorshipSchema = new mongoose.Schema(
  {
    mentor: { type: Schema.Types.ObjectId, ref: "Users", required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    expertise: { type: Array, default: [] },
    industry: { type: String, default: "" },
    sessionType: {
      type: String,
      enum: ["one-on-one", "group", "async", "workshop"],
      default: "one-on-one",
    },
    duration: { type: String, default: "30 mins" },
    price: { type: String, default: "Free" },
    availability: { type: String, default: "" },
    maxMentees: { type: Number, default: 5 },
    isActive: { type: Boolean, default: true },
    requests: [
      {
        user: { type: Schema.Types.ObjectId, ref: "Users" },
        message: { type: String, default: "" },
        status: {
          type: String,
          enum: ["pending", "accepted", "rejected"],
          default: "pending",
        },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const Mentorships = mongoose.model("Mentorships", mentorshipSchema);

export default Mentorships;
