import mongoose, { Schema } from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "Users", required: true },
    title: { type: String, default: "My Resume" },
    themeColor: { type: String, default: "blueviolet" },
    personalDetails: {
      fullName: { type: String },
      email: { type: String },
      phone: { type: String },
      jobTitle: { type: String },
      address: { type: String },
    },
    summary: { type: String },
    skills: [
      {
        name: { type: String },
        rating: { type: Number, default: 3 },
      },
    ],
    experience: [
      {
        positionTitle: { type: String },
        companyName: { type: String },
        employmentType: { type: String },
        locationType: { type: String },
        fromDate: { type: String },
        toDate: { type: String },
        location: { type: String },
        summary: { type: String },
      },
    ],
    education: [
      {
        degreeTitle: { type: String },
        collegeName: { type: String },
        fieldOfStudy: { type: String },
        grade: { type: String },
        startDate: { type: String },
        endDate: { type: String },
        location: { type: String },
        description: { type: String },
      },
    ],
  },
  { timestamps: true }
);

const Resumes = mongoose.model("Resumes", resumeSchema);

export default Resumes;
