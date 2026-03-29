import Resumes from "../models/resumeModel.js";

export const createResume = async (req, res) => {
  try {
    const resume = await Resumes.create({
      user: req.user.userId,
      ...req.body,
    });

    res.status(201).json({ status: "success", message: "Resume created", resume });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getMyResumes = async (req, res) => {
  try {
    const resumes = await Resumes.find({ user: req.user.userId }).sort({ updatedAt: -1 });
    res.status(200).json({ status: "success", resumes });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getResume = async (req, res) => {
  try {
    const resume = await Resumes.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ status: "fail", message: "Resume not found" });
    }

    res.status(200).json({ status: "success", resume });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const updateResume = async (req, res) => {
  try {
    const resume = await Resumes.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ status: "fail", message: "Resume not found" });
    }
    if (resume.user.toString() !== req.user.userId) {
      return res.status(403).json({ status: "fail", message: "Not authorized" });
    }

    const updated = await Resumes.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ status: "success", message: "Resume updated", resume: updated });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const deleteResume = async (req, res) => {
  try {
    const resume = await Resumes.findById(req.params.id);
    if (!resume) {
      return res.status(404).json({ status: "fail", message: "Resume not found" });
    }
    if (resume.user.toString() !== req.user.userId) {
      return res.status(403).json({ status: "fail", message: "Not authorized" });
    }

    await Resumes.findByIdAndDelete(req.params.id);
    res.status(200).json({ status: "success", message: "Resume deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};
