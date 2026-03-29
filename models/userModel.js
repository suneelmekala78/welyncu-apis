import mongoose, { Schema } from "mongoose";

//schema
const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "First Name is Required!"],
    },
    email: {
      type: String,
      required: [true, "Email is Required!"],
      unique: true,
    },
    number: {
      type: String,
      required: [true, "Number is Required!"],
    },
    password: {
      type: String,
      required: [true, "Password is Required!"],
      minlength: [6, "Password length should be more than 6 characters"],
      select: false,
    },
    profileUrl: {
      type: String,
      default:
        "https://res.cloudinary.com/demmiusik/image/upload/v1711703262/s66xmxvaoqky3ipbxskj.jpg",
    },
    bannerUrl: {
      type: String,
      default:
        "https://res.cloudinary.com/demmiusik/image/upload/v1726728071/default-cover_ypzhkn.jpg",
    },
    headline: { type: String, default: "WeLynks User" },
    country: { type: String },
    city: { type: String },
    about: { type: String, default: "Welcome to my profile!" },
    gender: { type: String },
    industry: { type: String },
    educations: { type: Array },
    experiences: { type: Array },
    skills: { type: Array },
    profileViews: [{ type: Schema.Types.ObjectId, ref: "Users" }],
    reviews: { type: Array },
    links: { type: Array },
    badges: { type: Array },
    coins: { type: Number, default: 100 },
    followers: [{ type: Schema.Types.ObjectId, ref: "Users" }],
    followings: [{ type: Schema.Types.ObjectId, ref: "Users" }],
    connections: [{ type: Schema.Types.ObjectId, ref: "Users" }],
    connectionRequests: [{ type: Schema.Types.ObjectId, ref: "Users" }],
    sendedConnectionRequests: [{ type: Schema.Types.ObjectId, ref: "Users" }],
    weeklyConnectionRequests: {
      count: { type: Number, default: 0 }, // Tracks the number of requests sent this week
      resetDate: { type: Date, default: Date.now }, // Date when the count resets
    },
    verifiedNumber: { type: Boolean, default: false },
    verifiedEmail: { type: Boolean, default: false },
    otp: { type: Number },
    otpExpiresAt: { type: Date },
    resetPasswordToken: String,
    resetPasswordExpiresAt: Date,
    refreshToken: { type: String, select: false },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true, default: 0 }
);

const Users = mongoose.model("Users", userSchema);

export default Users;
