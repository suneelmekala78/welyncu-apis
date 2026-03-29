import Users from "../models/userModel.js";
import { uploadFile } from "../services/s3Service.js";
import Conversation from "../models/conversationModel.js";
import { createNotification } from "./notificationController.js";

//==== User Details POST ====

export const addProfilePic = async (req, res) => {
  try {
    const { userId } = req.user;

    if (!userId) {
      return res.status(400).send({
        status: "fail",
        message: "User Id not found!",
      });
    }

    const user = await Users.findOne({ _id: userId });
    if (!user) {
      return res.status(400).send({
        status: "fail",
        message: "User not found!",
      });
    }

    // Check if file exists
    if (!req.file) {
      return res.status(400).send({
        status: "fail",
        message: "No file uploaded!",
      });
    }

    const file = req.file;

    // Upload file to S3
    const uploadResult = await uploadFile(file);

    // Update user's profile URL
    user.profileUrl = uploadResult.Location;
    await user.save();

    return res.status(200).send({
      status: "success",
      message: "Profile Pic added successfully",
      profileUrl: user.profileUrl,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).send({
      status: "fail",
      message: "Internal Server Error!",
    });
  }
};

export const addBanner = async (req, res) => {
  try {
    const { userId } = req.user;

    if (!userId) {
      return res.status(400).send({
        status: "fail",
        message: "User Id not found!",
      });
    }

    const user = await Users.findOne({ _id: userId });
    if (!user) {
      return res.status(400).send({
        status: "fail",
        message: "User not found!",
      });
    }

    // Check if file exists
    if (!req.file) {
      return res.status(400).send({
        status: "fail",
        message: "No file uploaded!",
      });
    }

    const file = req.file;

    // Upload file to S3
    const uploadResult = await uploadFile(file);

    // Update user's profile URL
    user.bannerUrl = uploadResult.Location;
    await user.save();

    return res.status(200).send({
      status: "success",
      message: "Banner added successfully",
      bannerUrl: user.bannerUrl,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: false,
      message: "Internal Server Error!",
    });
  }
};

export const addDetails = async (req, res) => {
  try {
    const { fullName, headline, country, city, industry } = req.body;
    const { userId } = req.user;

    if (!userId || userId.length !== 24) {
      return res.status(400).send({
        status: "fail",
        message: "UserId not found!",
      });
    }

    if (!fullName) {
      return res.status(400).send({
        status: "fail",
        message: "Name is required!",
      });
    }

    if (!country) {
      return res.status(400).send({
        status: "fail",
        message: "Country is required!",
      });
    }

    if (!city) {
      return res.status(400).send({
        status: "fail",
        message: "City is required!",
      });
    }

    if (!industry) {
      return res.status(400).send({
        status: "fail",
        message: "Industry is required!",
      });
    }

    const user = await Users.findByIdAndUpdate(
      userId,
      {
        fullName,
        headline,
        industry,
        country,
        city,
      },
      { new: true } // Return the updated document
    );

    if (!user) {
      return res.status(400).send({
        status: "fail",
        message: "User not found!",
      });
    }

    user.save();

    return res.status(200).send({
      status: "success",
      message: "Details updated successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: "fail",
      message: "Internal Server Error!",
    });
  }
};

export const addAbout = async (req, res) => {
  try {
    const { userId, about } = req.body;

    if (!userId || userId.length !== 24) {
      return res.status(400).send({
        status: "fail",
        message: "UserId not found!",
      });
    }

    if (!about) {
      return res.status(400).send({
        status: "fail",
        message: "Write Something!",
      });
    }

    const user = await Users.findOne({ _id: userId });

    if (!user) {
      return res.status(400).send({
        status: "fail",
        message: "User not found!",
      });
    }

    user.about = about;

    user.save();
    return res.status(200).send({
      status: "success",
      message: "About added successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: "fail",
      message: "Internal Server Error!",
    });
  }
};

export const addExperience = async (req, res) => {
  try {
    const {
      userId,
      role,
      company,
      locationType,
      location,
      employementType,
      startDate,
      endDate,
      description,
    } = req.body;

    if (!userId) {
      return res.status(400).send({
        status: "fail",
        message: "UserId not found!",
      });
    }

    if (userId.length !== 24) {
      return res.status(400).send({
        status: "fail",
        message: "Invalid UserId!",
      });
    }

    if (!role) {
      return res.status(400).send({
        status: "fail",
        message: "Role is required!",
      });
    }

    if (!company) {
      return res.status(400).send({
        status: "fail",
        message: "Company is required!",
      });
    }

    if (!locationType) {
      return res.status(400).send({
        status: "fail",
        message: "location type is required!",
      });
    }

    if (!location) {
      return res.status(400).send({
        status: "fail",
        message: "location is required!",
      });
    }

    if (!employementType) {
      return res.status(400).send({
        status: "fail",
        message: "Employement type is required!",
      });
    }

    if (!startDate) {
      return res.status(400).send({
        status: "fail",
        message: "Start date is required!",
      });
    }

    if (!description) {
      return res.status(400).send({
        status: "fail",
        message: "Description is required!",
      });
    }

    const user = await Users.findOne({ _id: userId });

    if (!user) {
      return res.status(400).send({
        status: "fail",
        message: "User not found!",
      });
    }

    user.experiences.push({
      role: role,
      company: company,
      employementType: employementType,
      locationType: locationType,
      location: location,
      startDate: startDate,
      endDate: endDate,
      description: description,
    });

    user.save();
    return res.status(200).send({
      status: "success",
      message: "Experience added successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: "fail",
      message: "Internal Server Error!",
    });
  }
};

export const addEducation = async (req, res) => {
  try {
    const {
      userId,
      degree,
      study,
      grade,
      collage,
      startDate,
      endDate,
      description,
    } = req.body;

    if (!userId) {
      return res.status(400).send({
        status: "fail",
        message: "UserId not found!",
      });
    }

    if (userId.length !== 24) {
      return res.status(400).send({
        status: "fail",
        message: "Invalid UserId!",
      });
    }

    if (!degree) {
      return res.status(400).send({
        status: "fail",
        message: "Degree is required!",
      });
    }

    if (!study) {
      return res.status(400).send({
        status: "fail",
        message: "Study is required!",
      });
    }

    if (!grade) {
      return res.status(400).send({
        status: "fail",
        message: "Grade is required!",
      });
    }

    if (!collage) {
      return res.status(400).send({
        status: "fail",
        message: "collage is required!",
      });
    }

    if (!startDate) {
      return res.status(400).send({
        status: "fail",
        message: "Start date is required!",
      });
    }

    if (!description) {
      return res.status(400).send({
        status: "fail",
        message: "Description is required!",
      });
    }

    const user = await Users.findOne({ _id: userId });

    if (!user) {
      return res.status(400).send({
        status: "fail",
        message: "User not found!",
      });
    }

    user.educations.push({
      degree: degree,
      study: study,
      grade: grade,
      collage: collage,
      startDate: startDate,
      endDate: endDate,
      description: description,
    });

    user.save();
    return res.status(200).send({
      status: "success",
      message: "Education added successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: "fail",
      message: "Internal Server Error!",
    });
  }
};

export const addSkills = async (req, res) => {
  try {
    const { userId, skills } = req.body;

    if (!userId || userId.length !== 24) {
      return res.status(400).send({
        status: "fail",
        message: "UserId not found!",
      });
    }

    if (skills.length === 0) {
      return res.status(400).send({
        status: "fail",
        message: "Add Skills!",
      });
    }

    const user = await Users.findOne({ _id: userId });

    if (!user) {
      return res.status(400).send({
        status: "fail",
        message: "User not found!",
      });
    }

    user.skills = [...user.skills, ...skills];
    user.save();
    return res.status(200).send({
      status: "success",
      message: "Skills added successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: "fail",
      message: "Internal Server Error!",
    });
  }
};

export const addLocation = async (req, res) => {
  try {
    const userId = req.body.userId;
    const address = req.body.address;
    if (!req.body.userId || !req.body.address) {
      return res.status(400).send({
        status: false,
        message: "Enter the inputs",
      });
    }
    const user = await Users.findOne({ _id: userId });
    user.location = address;

    user.save();
    return res.status(200).send({
      status: true,
      message: "Address added successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: false,
      message: "Internal Server Error!",
    });
  }
};

//--- Connections & Follow ---

const checkWeeklyLimit = (user) => {
  return user.weeklyConnectionRequests.count < 100; // Check if the user has less than 100 requests
};

export const sendConnectionRequest = async (req, res) => {
  const { targetUserId } = req.body;
  const { userId } = req.user;

  try {
    if (!userId || !targetUserId) {
      return res
        .status(404)
        .json({ status: "fail", message: "UserId or TargetUserId not found!" });
    }

    if (String(userId) === String(targetUserId)) {
      return res
        .status(400)
        .json({ status: "fail", message: "You cannot connect with yourself" });
    }

    const user = await Users.findById(userId);
    const targetUser = await Users.findById(targetUserId);

    if (!user || !targetUser) {
      return res
        .status(404)
        .json({ status: "fail", message: "User not found" });
    }

    // Check if the user has reached the weekly limit
    const canSendRequest = checkWeeklyLimit(user); // No need for async
    if (!canSendRequest) {
      return res.status(400).json({
        status: "fail",
        message:
          "You have utilized the weekly connection requests limit. Wait for next week.",
      });
    }

    // Check if already connected or request pending
    if (
      targetUser.connections.includes(userId) ||
      targetUser.connectionRequests.includes(userId)
    ) {
      return res.status(400).json({
        status: "fail",
        message: "Already connected or request pending",
      });
    }

    // Add to connection requests
    targetUser.connectionRequests.push(userId);

    // Track sent request on sender side
    if (!user.sendedConnectionRequests.includes(targetUserId)) {
      user.sendedConnectionRequests.push(targetUserId);
    }

    // Increment the weekly connection requests count
    user.weeklyConnectionRequests.count += 1;

    await targetUser.save();
    await user.save();

    // Create notification
    await createNotification({
      recipient: targetUserId,
      sender: userId,
      type: "connection_request",
      message: `${user.fullName} sent you a connection request`,
    });

    return res
      .status(200)
      .json({ status: "success", message: "Connection request sent" });
  } catch (err) {
    return res.status(500).json({
      status: "fail",
      message: "Error sending request",
      error: err.message,
    });
  }
};

export const acceptConnectionRequest = async (req, res) => {
  const { targetUserId } = req.body;
  const { userId } = req.user;

  try {
    if (!userId || !targetUserId) {
      return res
        .status(404)
        .json({ status: "fail", message: "UserId or TargetUserId not found!" });
    }

    const user = await Users.findById(userId);
    const targetUser = await Users.findById(targetUserId);

    if (!user || !targetUser) {
      return res
        .status(404)
        .json({ status: "fail", message: "User not found" });
    }

    // Check if request exists
    if (!user.connectionRequests.includes(targetUserId)) {
      return res
        .status(400)
        .json({ status: "fail", message: "No connection request found" });
    }

    // Add to connections and followers
    user.connections.push(targetUserId);
    targetUser.connections.push(userId);

    // Add to followings and followers
    user.followers.push(targetUserId);
    targetUser.followings.push(userId);

    // Remove from connection requests
    user.connectionRequests = user.connectionRequests.filter(
      (id) => id.toString() !== targetUserId
    );

    // Remove from sender's sent requests
    targetUser.sendedConnectionRequests = targetUser.sendedConnectionRequests.filter(
      (id) => id.toString() !== userId
    );

    // Create a conversation for the newly connected users if none exists.
    const existingConversation = await Conversation.findOne({
      members: { $all: [userId, targetUserId] },
    });

    if (!existingConversation) {
      await Conversation.create({ members: [userId, targetUserId] });
    }

    await user.save();
    await targetUser.save();

    // Create notification
    await createNotification({
      recipient: targetUserId,
      sender: userId,
      type: "connection_accepted",
      message: `${user.fullName} accepted your connection request`,
    });

    res
      .status(200)
      .json({ status: "success", message: "Connection request accepted" });
  } catch (err) {
    res.status(500).json({
      status: "fail",
      message: "Error accepting request",
      error: err.message,
    });
  }
};

export const rejectConnectionRequest = async (req, res) => {
  const { targetUserId } = req.body;
  const { userId } = req.user;

  try {
    if (!userId || !targetUserId) {
      return res
        .status(404)
        .json({ status: "fail", message: "UserId or TargetUserId not found!" });
    }

    const user = await Users.findById(userId);
    const targetUser = await Users.findById(targetUserId);

    if (!user) {
      return res
        .status(404)
        .json({ status: "fail", message: "User not found" });
    }

    // Remove from connection requests
    user.connectionRequests = user.connectionRequests.filter(
      (id) => id.toString() !== targetUserId
    );

    // Also clean up sender's sent requests
    if (targetUser) {
      targetUser.sendedConnectionRequests = targetUser.sendedConnectionRequests.filter(
        (id) => id.toString() !== userId
      );
      await targetUser.save();
    }

    await user.save();

    res
      .status(200)
      .json({ status: "success", message: "Connection request rejected" });
  } catch (err) {
    res.status(500).json({
      status: "fail",
      message: "Error rejecting request",
      error: err.message,
    });
  }
};

export const followUser = async (req, res) => {
  const { targetUserId } = req.body;
  const { userId } = req.user;

  try {
    if (!userId || !targetUserId) {
      return res
        .status(404)
        .json({ status: "fail", message: "UserId or TargetUserId not found!" });
    }

    const user = await Users.findById(userId);
    const targetUser = await Users.findById(targetUserId);

    if (!user || !targetUser) {
      return res
        .status(404)
        .json({ status: "fail", message: "User not found" });
    }

    // Check if already following
    if (user.followings.includes(targetUserId)) {
      return res
        .status(400)
        .json({ status: "fail", message: "Already following this user" });
    }

    // Add to followings and followers
    user.followings.push(targetUserId);
    targetUser.followers.push(userId);

    await user.save();
    await targetUser.save();

    // Create notification
    await createNotification({
      recipient: targetUserId,
      sender: userId,
      type: "follow",
      message: `${user.fullName} started following you`,
    });

    res
      .status(200)
      .json({ status: "success", message: "User followed successfully" });
  } catch (err) {
    res.status(500).json({
      status: "fail",
      message: "Error following user",
      error: err.message,
    });
  }
};

export const unfollowUser = async (req, res) => {
  const { targetUserId } = req.body;
  const { userId } = req.user;

  try {
    if (!userId || !targetUserId) {
      return res
        .status(404)
        .json({ status: "fail", message: "UserId or TargetUserId not found!" });
    }

    const user = await Users.findById(userId);
    const targetUser = await Users.findById(targetUserId);

    if (!user || !targetUser) {
      return res
        .status(404)
        .json({ status: "fail", message: "User not found" });
    }

    // Check if user is already following the target user
    if (!targetUser.followers.includes(userId)) {
      return res
        .status(400)
        .json({ status: "fail", message: "You are not following this user." });
    }

    // Remove userId from targetUser's followers
    targetUser.followers = targetUser.followers.filter(
      (followerId) => followerId.toString() !== userId.toString()
    );

    // Remove targetUserId from user's followings
    user.followings = user.followings.filter(
      (followingId) => followingId.toString() !== targetUserId.toString()
    );

    await targetUser.save();
    await user.save();

    return res.status(200).json({
      status: "success",
      message: "Successfully unfollowed the user.",
    });
  } catch (err) {
    return res.status(500).json({
      status: "fail",
      message: "Error unfollowing user",
      error: err.message,
    });
  }
};

export const getConnectionRequests = async (req, res) => {
  const { userId } = req.user;

  try {
    if (!userId) {
      return res
        .status(400)
        .json({ status: "fail", message: "User ID is required!" });
    }

    // Find the user who has the connection requests
    const user = await Users.findById(userId).populate("connectionRequests"); // Populate connectionRequests

    if (!user) {
      return res
        .status(404)
        .json({ status: "fail", message: "User not found" });
    }

    // Now user.connectionRequests contains the detailed data
    const connectionRequests = await Users.find({
      _id: { $in: user.connectionRequests }, // Fetch users whose IDs are in connectionRequests
    });

    return res.status(200).json({ status: "success", connectionRequests });
  } catch (err) {
    return res.status(500).json({
      status: "fail",
      message: "Error fetching connection requests",
      error: err.message,
    });
  }
};

//==== User Details EDIT ====
export const editExperience = async (req, res) => {
  try {
    const {
      userId,
      index,
      role,
      company,
      locationType,
      location,
      employementType,
      startDate,
      endDate,
      description,
    } = req.body;

    if (!userId) {
      return res.status(400).send({
        status: "fail",
        message: "UserId not found!",
      });
    }

    if (index === undefined || index === null) {
      return res.status(400).send({
        status: "fail",
        message: "Index not found!",
      });
    }

    if (userId.length !== 24) {
      return res.status(400).send({
        status: "fail",
        message: "Invalid UserId!",
      });
    }

    if (!role) {
      return res.status(400).send({
        status: "fail",
        message: "Role is required!",
      });
    }

    if (!company) {
      return res.status(400).send({
        status: "fail",
        message: "Company is required!",
      });
    }

    if (!locationType) {
      return res.status(400).send({
        status: "fail",
        message: "location type is required!",
      });
    }

    if (!location) {
      return res.status(400).send({
        status: "fail",
        message: "location is required!",
      });
    }

    if (!employementType) {
      return res.status(400).send({
        status: "fail",
        message: "Employement type is required!",
      });
    }

    if (!startDate) {
      return res.status(400).send({
        status: "fail",
        message: "Start date is required!",
      });
    }

    if (!description) {
      return res.status(400).send({
        status: "fail",
        message: "Description is required!",
      });
    }

    const user = await Users.findOne({ _id: userId });

    if (!user) {
      return res.status(400).send({
        status: "fail",
        message: "User not found!",
      });
    }

    user.experiences[index] = {
      ...user.experiences[index],
      role,
      company,
      employementType,
      locationType,
      location,
      startDate,
      endDate,
      description,
    };

    await user.save();
    return res.status(200).send({
      status: "success",
      message: "Experience updated successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: "fail",
      message: "Internal Server Error!",
    });
  }
};

export const editEducation = async (req, res) => {
  try {
    const {
      userId,
      index,
      study,
      degree,
      grade,
      collage,
      location,
      startDate,
      endDate,
      description,
    } = req.body;

    if (!userId) {
      return res.status(400).send({
        status: "fail",
        message: "UserId not found!",
      });
    }

    if (index === undefined || index === null) {
      return res.status(400).send({
        status: "fail",
        message: "Index not found!",
      });
    }

    if (userId.length !== 24) {
      return res.status(400).send({
        status: "fail",
        message: "Invalid UserId!",
      });
    }

    if (!study) {
      return res.status(400).send({
        status: "fail",
        message: "study is required!",
      });
    }

    if (!degree) {
      return res.status(400).send({
        status: "fail",
        message: "degree is required!",
      });
    }

    if (!grade) {
      return res.status(400).send({
        status: "fail",
        message: "grade is required!",
      });
    }

    if (!collage) {
      return res.status(400).send({
        status: "fail",
        message: "collage is required!",
      });
    }

    if (!location) {
      return res.status(400).send({
        status: "fail",
        message: "location is required!",
      });
    }

    if (!startDate) {
      return res.status(400).send({
        status: "fail",
        message: "Start date is required!",
      });
    }

    if (!endDate) {
      return res.status(400).send({
        status: "fail",
        message: "End date is required!",
      });
    }

    if (!description) {
      return res.status(400).send({
        status: "fail",
        message: "Description is required!",
      });
    }

    const user = await Users.findOne({ _id: userId });

    if (!user) {
      return res.status(400).send({
        status: "fail",
        message: "User not found!",
      });
    }

    user.educations[index] = {
      ...user.educations[index],
      study,
      degree,
      grade,
      collage,
      location,
      startDate,
      endDate,
      description,
    };

    await user.save();
    return res.status(200).send({
      status: "success",
      message: "Education updated successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: "fail",
      message: "Internal Server Error!",
    });
  }
};

//==== User Details DELETE ====
export const deleteExperience = async (req, res) => {
  const { userId, experienceId } = req.body;

  try {
    if (!userId) {
      return res.status(400).send({
        status: "fail",
        message: "UserId not found!",
      });
    }

    if (experienceId === undefined || experienceId === null) {
      return res.status(400).send({
        status: "fail",
        message: "Index not found!",
      });
    }

    const user = await Users.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ status: "fail", message: "User not found" });
    }

    // Ensure index is a valid number and within the bounds of the experiences array
    const parsedIndex = parseInt(experienceId, 10);
    if (
      isNaN(parsedIndex) ||
      parsedIndex < 0 ||
      parsedIndex >= user.experiences.length
    ) {
      return res.status(400).send({
        status: "fail",
        message: "Invalid index!",
      });
    }

    // Remove the experience
    user.experiences.splice(parsedIndex, 1);
    await user.save();

    return res
      .status(200)
      .json({ status: "success", message: "Experience deleted successfully" });
  } catch (error) {
    return res.status(500).json({ status: "fail", message: error.message });
  }
};

export const deleteEducation = async (req, res) => {
  const { userId, educationId } = req.body;

  try {
    if (!userId) {
      return res.status(400).send({
        status: "fail",
        message: "UserId not found!",
      });
    }

    if (educationId === undefined || educationId === null) {
      return res.status(400).send({
        status: "fail",
        message: "Index not found!",
      });
    }

    const user = await Users.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ status: "fail", message: "User not found" });
    }

    // Ensure index is a valid number and within the bounds of the educations array
    const parsedIndex = parseInt(educationId, 10);
    if (
      isNaN(parsedIndex) ||
      parsedIndex < 0 ||
      parsedIndex >= user.educations.length
    ) {
      return res.status(400).send({
        status: "fail",
        message: "Invalid index!",
      });
    }

    // Remove the education
    user.educations.splice(parsedIndex, 1);
    await user.save();

    return res
      .status(200)
      .json({ status: "success", message: "Education deleted successfully" });
  } catch (error) {
    return res.status(500).json({ status: "fail", message: error.message });
  }
};

export const deleteSkill = async (req, res) => {
  const { userId, skillId } = req.body;

  try {
    if (!userId) {
      return res.status(400).send({
        status: "fail",
        message: "UserId not found!",
      });
    }

    if (skillId === undefined || skillId === null) {
      return res.status(400).send({
        status: "fail",
        message: "Index not found!",
      });
    }

    const user = await Users.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ status: "fail", message: "User not found" });
    }

    // Ensure index is a valid number and within the bounds of the educations array
    const parsedIndex = parseInt(skillId, 10);
    if (
      isNaN(parsedIndex) ||
      parsedIndex < 0 ||
      parsedIndex >= user.skills.length
    ) {
      return res.status(400).send({
        status: "fail",
        message: "Invalid index!",
      });
    }

    // Remove the education
    user.skills.splice(parsedIndex, 1);
    await user.save();

    return res
      .status(200)
      .json({ status: "success", message: "Education deleted successfully" });
  } catch (error) {
    return res.status(500).json({ status: "fail", message: error.message });
  }
};

export const addReview = async (req, res) => {
  try {
    const { targetUserId, rating, text } = req.body;
    const reviewerId = req.user.userId;

    if (!targetUserId || !rating || !text) {
      return res.status(400).json({ status: "fail", message: "Provide all fields" });
    }

    if (reviewerId === targetUserId) {
      return res.status(400).json({ status: "fail", message: "Cannot review yourself" });
    }

    const targetUser = await Users.findById(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ status: "fail", message: "User not found" });
    }

    const reviewer = await Users.findById(reviewerId).select("fullName profileUrl headline");

    const review = {
      reviewerId,
      reviewerName: reviewer.fullName,
      reviewerProfileUrl: reviewer.profileUrl,
      reviewerHeadline: reviewer.headline,
      rating: Math.min(5, Math.max(1, Number(rating))),
      text,
      createdAt: new Date(),
    };

    targetUser.reviews.push(review);
    await targetUser.save();

    return res.status(200).json({ status: "success", message: "Review added", review });
  } catch (error) {
    return res.status(500).json({ status: "fail", message: error.message });
  }
};

//==== User Controller GET ====

export const getUsers = async (req, res) => {
  try {
    const usersData = await Users.find();

    return res.status(200).send({
      status: "success",
      message: "Fetched all users.",
      users: usersData,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: "fail",
      message: "Server Error!",
    });
  }
};

export const getUser = async (req, res) => {
  try {
    const userId = req.params.id;

    if (!userId) {
      return res.status(404).send({
        status: "fail",
        message: "Submit user id",
      });
    }

    const user = await Users.findOne({ _id: userId }).select("-password -otp");

    if (!user) {
      return res.status(404).send({
        status: "fail",
        message: "User not found!",
      });
    }

    return res.status(200).send({
      status: "success",
      message: "User fetched successfully",
      user: user,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: "fail",
      message: "Internal Server Error!",
    });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const { userId } = req.user;

    if (!userId) {
      return res.status(404).send({
        status: "fail",
        message: "Submit user id",
      });
    }

    const user = await Users.findOne({ _id: userId }).select("-password -otp");

    if (!user) {
      return res.status(404).send({
        status: "fail",
        message: "User not found!",
      });
    }

    return res.status(200).send({
      status: "success",
      message: "User fetched successfully",
      user: user,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      status: "fail",
      message: "Internal Server Error!",
    });
  }
};

// Remove a connection
export const removeConnection = async (req, res) => {
  const { targetUserId } = req.body;
  const { userId } = req.user;

  try {
    if (!userId || !targetUserId) {
      return res
        .status(400)
        .json({ status: "fail", message: "UserId or TargetUserId not found!" });
    }

    const user = await Users.findById(userId);
    const targetUser = await Users.findById(targetUserId);

    if (!user || !targetUser) {
      return res
        .status(404)
        .json({ status: "fail", message: "User not found" });
    }

    if (!user.connections.includes(targetUserId)) {
      return res
        .status(400)
        .json({ status: "fail", message: "Not connected with this user" });
    }

    user.connections = user.connections.filter(
      (id) => id.toString() !== targetUserId
    );
    targetUser.connections = targetUser.connections.filter(
      (id) => id.toString() !== userId
    );

    await user.save();
    await targetUser.save();

    return res
      .status(200)
      .json({ status: "success", message: "Connection removed" });
  } catch (err) {
    return res.status(500).json({
      status: "fail",
      message: "Error removing connection",
      error: err.message,
    });
  }
};

// Withdraw a sent connection request
export const withdrawConnectionRequest = async (req, res) => {
  const { targetUserId } = req.body;
  const { userId } = req.user;

  try {
    if (!userId || !targetUserId) {
      return res
        .status(400)
        .json({ status: "fail", message: "UserId or TargetUserId not found!" });
    }

    const user = await Users.findById(userId);
    const targetUser = await Users.findById(targetUserId);

    if (!user || !targetUser) {
      return res
        .status(404)
        .json({ status: "fail", message: "User not found" });
    }

    user.sendedConnectionRequests = user.sendedConnectionRequests.filter(
      (id) => id.toString() !== targetUserId
    );

    targetUser.connectionRequests = targetUser.connectionRequests.filter(
      (id) => id.toString() !== userId
    );

    await user.save();
    await targetUser.save();

    return res
      .status(200)
      .json({ status: "success", message: "Connection request withdrawn" });
  } catch (err) {
    return res.status(500).json({
      status: "fail",
      message: "Error withdrawing request",
      error: err.message,
    });
  }
};

// Get user's connections list
export const getConnections = async (req, res) => {
  const { userId } = req.user;

  try {
    const user = await Users.findById(userId).populate(
      "connections",
      "fullName profileUrl headline city country"
    );

    if (!user) {
      return res
        .status(404)
        .json({ status: "fail", message: "User not found" });
    }

    return res.status(200).json({
      status: "success",
      connections: user.connections,
      connectionsCount: user.connections.length,
      followersCount: user.followers.length,
    });
  } catch (err) {
    return res.status(500).json({
      status: "fail",
      message: "Error fetching connections",
      error: err.message,
    });
  }
};
