import Mentorships from "../models/mentorshipModel.js";

export const createMentorship = async (req, res) => {
  try {
    const {
      title,
      description,
      expertise,
      industry,
      sessionType,
      duration,
      price,
      availability,
      maxMentees,
    } = req.body;

    if (!title) {
      return res
        .status(400)
        .json({ status: "fail", message: "Title is required!" });
    }

    const mentorship = await Mentorships.create({
      mentor: req.user.userId,
      title,
      description: description || "",
      expertise: expertise || [],
      industry: industry || "",
      sessionType: sessionType || "one-on-one",
      duration: duration || "30 mins",
      price: price || "Free",
      availability: availability || "",
      maxMentees: maxMentees || 5,
    });

    const populated = await Mentorships.findById(mentorship._id).populate(
      "mentor",
      "fullName profileUrl headline industry"
    );

    res.status(200).json({
      status: "success",
      message: "Mentorship listing created",
      mentorship: populated,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getMentorships = async (req, res) => {
  try {
    const { search, industry, sessionType, price } = req.query;
    const filter = { isActive: true };

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (industry) filter.industry = industry;
    if (sessionType) filter.sessionType = sessionType;
    if (price === "free") filter.price = "Free";
    if (price === "paid") filter.price = { $ne: "Free" };

    const mentorships = await Mentorships.find(filter)
      .populate("mentor", "fullName profileUrl headline industry skills")
      .sort({ createdAt: -1 });

    res.status(200).json({ status: "success", mentorships });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getMentorship = async (req, res) => {
  try {
    const mentorship = await Mentorships.findById(req.params.id)
      .populate("mentor", "fullName profileUrl headline industry skills about")
      .populate("requests.user", "fullName profileUrl headline");

    if (!mentorship) {
      return res
        .status(404)
        .json({ status: "fail", message: "Mentorship not found" });
    }

    res.status(200).json({ status: "success", mentorship });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getMyMentorships = async (req, res) => {
  try {
    const mentorships = await Mentorships.find({ mentor: req.user.userId })
      .populate("mentor", "fullName profileUrl headline")
      .populate("requests.user", "fullName profileUrl headline")
      .sort({ createdAt: -1 });

    res.status(200).json({ status: "success", mentorships });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const updateMentorship = async (req, res) => {
  try {
    const mentorship = await Mentorships.findById(req.params.id);
    if (!mentorship) {
      return res
        .status(404)
        .json({ status: "fail", message: "Mentorship not found" });
    }
    if (mentorship.mentor.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ status: "fail", message: "Not authorized" });
    }

    const updated = await Mentorships.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.status(200).json({
      status: "success",
      message: "Mentorship updated",
      mentorship: updated,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const deleteMentorship = async (req, res) => {
  try {
    const mentorship = await Mentorships.findById(req.params.id);
    if (!mentorship) {
      return res
        .status(404)
        .json({ status: "fail", message: "Mentorship not found" });
    }
    if (mentorship.mentor.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ status: "fail", message: "Not authorized" });
    }

    await Mentorships.findByIdAndDelete(req.params.id);
    res.status(200).json({ status: "success", message: "Mentorship deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const requestMentorship = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { message } = req.body;
    const mentorship = await Mentorships.findById(req.params.id);

    if (!mentorship) {
      return res
        .status(404)
        .json({ status: "fail", message: "Mentorship not found" });
    }

    if (mentorship.mentor.toString() === userId) {
      return res
        .status(400)
        .json({ status: "fail", message: "Cannot request your own mentorship" });
    }

    const existingRequest = mentorship.requests.find(
      (r) => r.user.toString() === userId
    );
    if (existingRequest) {
      return res
        .status(400)
        .json({ status: "fail", message: "You have already requested this mentorship" });
    }

    const acceptedCount = mentorship.requests.filter(
      (r) => r.status === "accepted"
    ).length;
    if (acceptedCount >= mentorship.maxMentees) {
      return res
        .status(400)
        .json({ status: "fail", message: "Mentorship is full" });
    }

    mentorship.requests.push({ user: userId, message: message || "" });
    await mentorship.save();

    res.status(200).json({
      status: "success",
      message: "Mentorship request sent",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const respondRequest = async (req, res) => {
  try {
    const { status } = req.body;
    const mentorship = await Mentorships.findById(req.params.id);

    if (!mentorship) {
      return res
        .status(404)
        .json({ status: "fail", message: "Mentorship not found" });
    }
    if (mentorship.mentor.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ status: "fail", message: "Not authorized" });
    }

    const request = mentorship.requests.id(req.params.requestId);
    if (!request) {
      return res
        .status(404)
        .json({ status: "fail", message: "Request not found" });
    }

    request.status = status;
    await mentorship.save();

    res.status(200).json({
      status: "success",
      message: `Request ${status}`,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};
