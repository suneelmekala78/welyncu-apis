import Jobs from "../models/jobModel.js";

export const createJob = async (req, res) => {
  try {
    const {
      title, company, companyLogo, location, experience,
      jobType, employmentType, salaryRange, description,
      skills, screeningQuestions, applicationCollectionEmail,
    } = req.body;

    if (!title || !company || !location) {
      return res.status(400).json({ status: "fail", message: "Title, company, and location are required" });
    }

    const job = await Jobs.create({
      title, company, companyLogo, location, experience,
      jobType, employmentType, salaryRange, description,
      skills, screeningQuestions, applicationCollectionEmail,
      postedBy: req.user.userId,
    });

    res.status(201).json({ status: "success", message: "Job posted successfully", job });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getJobs = async (req, res) => {
  try {
    const { search, experience, employmentType, jobType } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { company: { $regex: search, $options: "i" } },
        { skills: { $regex: search, $options: "i" } },
      ];
    }
    if (experience) filter.experience = experience;
    if (employmentType) filter.employmentType = employmentType;
    if (jobType) filter.jobType = jobType;

    const jobs = await Jobs.find(filter)
      .populate("postedBy", "fullName profileUrl headline")
      .sort({ createdAt: -1 });

    res.status(200).json({ status: "success", jobs });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getJob = async (req, res) => {
  try {
    const job = await Jobs.findById(req.params.id)
      .populate("postedBy", "fullName profileUrl headline")
      .populate("applications.applicant", "fullName profileUrl headline");

    if (!job) {
      return res.status(404).json({ status: "fail", message: "Job not found" });
    }

    res.status(200).json({ status: "success", job });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getMyJobs = async (req, res) => {
  try {
    const jobs = await Jobs.find({ postedBy: req.user.userId })
      .sort({ createdAt: -1 });

    res.status(200).json({ status: "success", jobs });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const job = await Jobs.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ status: "fail", message: "Job not found" });
    }
    if (job.postedBy.toString() !== req.user.userId) {
      return res.status(403).json({ status: "fail", message: "Not authorized" });
    }

    await Jobs.findByIdAndDelete(req.params.id);
    res.status(200).json({ status: "success", message: "Job deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const applyToJob = async (req, res) => {
  try {
    const { email, phone, answers } = req.body;
    const userId = req.user.userId;

    const job = await Jobs.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ status: "fail", message: "Job not found" });
    }

    const alreadyApplied = job.applications.some(
      (app) => app.applicant.toString() === userId
    );
    if (alreadyApplied) {
      return res.status(400).json({ status: "fail", message: "Already applied to this job" });
    }

    job.applications.push({
      applicant: userId,
      email,
      phone,
      answers: answers || [],
    });

    await job.save();
    res.status(201).json({ status: "success", message: "Application submitted" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getJobApplications = async (req, res) => {
  try {
    const job = await Jobs.findById(req.params.id)
      .populate("applications.applicant", "fullName profileUrl headline");

    if (!job) {
      return res.status(404).json({ status: "fail", message: "Job not found" });
    }
    if (job.postedBy.toString() !== req.user.userId) {
      return res.status(403).json({ status: "fail", message: "Not authorized" });
    }

    res.status(200).json({ status: "success", applications: job.applications });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id, appId } = req.params;

    const job = await Jobs.findById(id);
    if (!job) {
      return res.status(404).json({ status: "fail", message: "Job not found" });
    }
    if (job.postedBy.toString() !== req.user.userId) {
      return res.status(403).json({ status: "fail", message: "Not authorized" });
    }

    const application = job.applications.id(appId);
    if (!application) {
      return res.status(404).json({ status: "fail", message: "Application not found" });
    }

    application.status = status;
    await job.save();

    res.status(200).json({ status: "success", message: "Application status updated" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};
