import Startups from "../models/startupModel.js";
import { uploadFile } from "../services/s3Service.js";

export const createStartup = async (req, res) => {
  const {
    name,
    tagline,
    description,
    category,
    stage,
    funding,
    location,
    foundedDate,
    website,
    links,
    lookingFor,
  } = req.body;

  try {
    if (!name || !tagline) {
      return res
        .status(400)
        .json({ status: "fail", message: "Name and tagline are required!" });
    }

    let logoUrl;
    let bannerUrl;

    if (req.files) {
      if (req.files.logo && req.files.logo[0]) {
        const result = await uploadFile(req.files.logo[0]);
        logoUrl = result.Location;
      }
      if (req.files.banner && req.files.banner[0]) {
        const result = await uploadFile(req.files.banner[0]);
        bannerUrl = result.Location;
      }
    }

    const startup = await Startups.create({
      name,
      tagline,
      description: description || "",
      category: category || "Other",
      stage: stage || "Idea",
      funding: funding || "Bootstrapped",
      location: location || "",
      foundedDate: foundedDate || "",
      website: website || "",
      links: links ? JSON.parse(links) : [],
      lookingFor: lookingFor ? JSON.parse(lookingFor) : [],
      founder: req.user.userId,
      teamMembers: [{ user: req.user.userId, role: "Founder" }],
      ...(logoUrl && { logo: logoUrl }),
      ...(bannerUrl && { banner: bannerUrl }),
    });

    return res.status(200).json({
      status: "success",
      message: "Startup created successfully",
      startup,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getStartups = async (req, res) => {
  try {
    const { search, category, stage, funding, sort } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { tagline: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }
    if (category) filter.category = category;
    if (stage) filter.stage = stage;
    if (funding) filter.funding = funding;

    let sortOption = { createdAt: -1 };
    if (sort === "upvotes") sortOption = { upvotes: -1 };
    if (sort === "oldest") sortOption = { createdAt: 1 };

    const startups = await Startups.find(filter)
      .populate("founder", "fullName profileUrl headline")
      .populate("teamMembers.user", "fullName profileUrl headline")
      .sort(sortOption);

    res.status(200).json({ status: "success", startups });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getStartup = async (req, res) => {
  try {
    const startup = await Startups.findById(req.params.id)
      .populate("founder", "fullName profileUrl headline")
      .populate("teamMembers.user", "fullName profileUrl headline")
      .populate("comments.user", "fullName profileUrl headline")
      .populate("followers", "fullName profileUrl headline");

    if (!startup) {
      return res
        .status(404)
        .json({ status: "fail", message: "Startup not found" });
    }

    res.status(200).json({ status: "success", startup });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const getMyStartups = async (req, res) => {
  try {
    const startups = await Startups.find({ founder: req.user.userId })
      .populate("founder", "fullName profileUrl headline")
      .sort({ createdAt: -1 });

    res.status(200).json({ status: "success", startups });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const updateStartup = async (req, res) => {
  try {
    const startup = await Startups.findById(req.params.id);
    if (!startup) {
      return res
        .status(404)
        .json({ status: "fail", message: "Startup not found" });
    }
    if (startup.founder.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ status: "fail", message: "Not authorized" });
    }

    const updateData = { ...req.body };

    if (req.files) {
      if (req.files.logo && req.files.logo[0]) {
        const result = await uploadFile(req.files.logo[0]);
        updateData.logo = result.Location;
      }
      if (req.files.banner && req.files.banner[0]) {
        const result = await uploadFile(req.files.banner[0]);
        updateData.banner = result.Location;
      }
    }

    if (updateData.links && typeof updateData.links === "string") {
      updateData.links = JSON.parse(updateData.links);
    }
    if (updateData.lookingFor && typeof updateData.lookingFor === "string") {
      updateData.lookingFor = JSON.parse(updateData.lookingFor);
    }

    const updated = await Startups.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });
    res
      .status(200)
      .json({ status: "success", message: "Startup updated", startup: updated });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const deleteStartup = async (req, res) => {
  try {
    const startup = await Startups.findById(req.params.id);
    if (!startup) {
      return res
        .status(404)
        .json({ status: "fail", message: "Startup not found" });
    }
    if (startup.founder.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ status: "fail", message: "Not authorized" });
    }

    await Startups.findByIdAndDelete(req.params.id);
    res.status(200).json({ status: "success", message: "Startup deleted" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const upvoteStartup = async (req, res) => {
  try {
    const userId = req.user.userId;
    const startup = await Startups.findById(req.params.id);
    if (!startup) {
      return res
        .status(404)
        .json({ status: "fail", message: "Startup not found" });
    }

    const already = startup.upvotes.some((u) => u.toString() === userId);
    if (already) {
      startup.upvotes = startup.upvotes.filter((u) => u.toString() !== userId);
    } else {
      startup.upvotes.push(userId);
    }
    await startup.save();

    res.status(200).json({
      status: "success",
      message: already ? "Upvote removed" : "Upvoted",
      upvotes: startup.upvotes.length,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const commentOnStartup = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res
        .status(400)
        .json({ status: "fail", message: "Comment text is required" });
    }

    const startup = await Startups.findById(req.params.id);
    if (!startup) {
      return res
        .status(404)
        .json({ status: "fail", message: "Startup not found" });
    }

    startup.comments.push({ user: req.user.userId, text });
    await startup.save();

    const populated = await Startups.findById(req.params.id).populate(
      "comments.user",
      "fullName profileUrl headline"
    );

    res.status(200).json({
      status: "success",
      message: "Comment added",
      comments: populated.comments,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const followStartup = async (req, res) => {
  try {
    const userId = req.user.userId;
    const startup = await Startups.findById(req.params.id);
    if (!startup) {
      return res
        .status(404)
        .json({ status: "fail", message: "Startup not found" });
    }

    const already = startup.followers.some((f) => f.toString() === userId);
    if (already) {
      startup.followers = startup.followers.filter(
        (f) => f.toString() !== userId
      );
    } else {
      startup.followers.push(userId);
    }
    await startup.save();

    res.status(200).json({
      status: "success",
      message: already ? "Unfollowed" : "Followed",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const addTeamMember = async (req, res) => {
  try {
    const { userId, role } = req.body;
    const startup = await Startups.findById(req.params.id);
    if (!startup) {
      return res
        .status(404)
        .json({ status: "fail", message: "Startup not found" });
    }
    if (startup.founder.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ status: "fail", message: "Not authorized" });
    }

    const exists = startup.teamMembers.some(
      (m) => m.user.toString() === userId
    );
    if (exists) {
      return res
        .status(400)
        .json({ status: "fail", message: "Already a team member" });
    }

    startup.teamMembers.push({ user: userId, role: role || "Member" });
    await startup.save();

    res
      .status(200)
      .json({ status: "success", message: "Team member added" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};

export const removeTeamMember = async (req, res) => {
  try {
    const { userId } = req.body;
    const startup = await Startups.findById(req.params.id);
    if (!startup) {
      return res
        .status(404)
        .json({ status: "fail", message: "Startup not found" });
    }
    if (startup.founder.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ status: "fail", message: "Not authorized" });
    }

    startup.teamMembers = startup.teamMembers.filter(
      (m) => m.user.toString() !== userId
    );
    await startup.save();

    res
      .status(200)
      .json({ status: "success", message: "Team member removed" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ status: "fail", message: error.message });
  }
};
