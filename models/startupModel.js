import mongoose, { Schema } from "mongoose";

const startupSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Startup name is required!"],
    },
    tagline: {
      type: String,
      required: [true, "Tagline is required!"],
    },
    description: {
      type: String,
      default: "",
    },
    logo: {
      type: String,
      default:
        "https://res.cloudinary.com/demmiusik/image/upload/v1711703262/s66xmxvaoqky3ipbxskj.jpg",
    },
    banner: {
      type: String,
      default:
        "https://res.cloudinary.com/demmiusik/image/upload/v1726728071/default-cover_ypzhkn.jpg",
    },
    founder: { type: Schema.Types.ObjectId, ref: "Users", required: true },
    teamMembers: [
      {
        user: { type: Schema.Types.ObjectId, ref: "Users" },
        role: { type: String, default: "Member" },
      },
    ],
    category: {
      type: String,
      enum: [
        "SaaS",
        "FinTech",
        "EdTech",
        "HealthTech",
        "E-Commerce",
        "AI/ML",
        "Social Media",
        "Gaming",
        "CleanTech",
        "FoodTech",
        "AgriTech",
        "Logistics",
        "Real Estate",
        "Travel",
        "Entertainment",
        "Cybersecurity",
        "IoT",
        "Blockchain",
        "Other",
      ],
      default: "Other",
    },
    stage: {
      type: String,
      enum: [
        "Idea",
        "MVP",
        "Early Traction",
        "Growth",
        "Scaling",
        "Profitable",
      ],
      default: "Idea",
    },
    funding: {
      type: String,
      enum: [
        "Bootstrapped",
        "Pre-Seed",
        "Seed",
        "Series A",
        "Series B",
        "Series C+",
        "Profitable",
      ],
      default: "Bootstrapped",
    },
    location: { type: String, default: "" },
    foundedDate: { type: String, default: "" },
    website: { type: String, default: "" },
    links: { type: Array, default: [] },
    media: { type: Array, default: [] },
    upvotes: [{ type: Schema.Types.ObjectId, ref: "Users" }],
    comments: [
      {
        user: { type: Schema.Types.ObjectId, ref: "Users" },
        text: { type: String },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    followers: [{ type: Schema.Types.ObjectId, ref: "Users" }],
    lookingFor: { type: Array, default: [] },
  },
  { timestamps: true }
);

const Startups = mongoose.model("Startups", startupSchema);

export default Startups;
