import mongoose, { Schema } from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Job title is required"] },
    company: { type: String, required: [true, "Company name is required"] },
    companyLogo: {
      type: String,
      default: "https://res.cloudinary.com/demmiusik/image/upload/v1711703262/s66xmxvaoqky3ipbxskj.jpg",
    },
    location: { type: String, required: [true, "Location is required"] },
    experience: {
      type: String,
      enum: ["Fresher", "1 - 3 years", "3 - 6 years", "6 - 12 years", "12+ years"],
      default: "Fresher",
    },
    jobType: {
      type: String,
      enum: ["On Site", "Remote", "Hybrid"],
      default: "On Site",
    },
    employmentType: {
      type: String,
      enum: ["Full-time", "Part time", "Contract", "Freelance"],
      default: "Full-time",
    },
    salaryRange: { type: String },
    description: { type: String },
    skills: [{ type: String }],
    screeningQuestions: [
      {
        question: { type: String },
        skill: { type: String },
        minimumAnswer: { type: String },
        mustNeeded: { type: Boolean, default: false },
      },
    ],
    applicationCollectionEmail: { type: String },
    postedBy: { type: Schema.Types.ObjectId, ref: "Users", required: true },
    applications: [
      {
        applicant: { type: Schema.Types.ObjectId, ref: "Users" },
        email: { type: String },
        phone: { type: String },
        answers: [
          {
            question: { type: String },
            answer: { type: String },
          },
        ],
        status: {
          type: String,
          enum: ["pending", "shortlisted", "rejected", "hired"],
          default: "pending",
        },
        appliedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const Jobs = mongoose.model("Jobs", jobSchema);

export default Jobs;
