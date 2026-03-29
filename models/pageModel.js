import mongoose, { Schema } from "mongoose";

//schema
const pageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "First Name is Required!"],
    },
    welyncuLink: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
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
    creator: { type: Schema.Types.ObjectId, ref: "Users" },
    admins: [{ type: Schema.Types.ObjectId, ref: "Users" }],
    headline: { type: String, default: "WeLynks User" },
    country: { type: String },
    city: { type: String },
    websiteLink: { type: String },
    industry: { type: String },
    size: { type: String },
    founded: { type: String },
    type: { type: String },
    headquarters: { type: String },
    about: { type: String, default: "Welcome to this page!" },
    pageViews: [{ type: Schema.Types.ObjectId, ref: "Users" }],
    reviews: { type: Array },
    locations: { type: Array },
    links: { type: Array },
    badges: { type: Array },
    coins: { type: Number, default: 50 },
    followers: [{ type: Schema.Types.ObjectId, ref: "Users" }],
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true, default: 0 }
);

const Pages = mongoose.model("Pages", pageSchema);

export default Pages;
