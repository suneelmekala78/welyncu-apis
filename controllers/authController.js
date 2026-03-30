import Users from "../models/userModel.js";
import { compareString, createJWT, createRefreshJWT, hashString } from "../helper/index.js";
import {
  sendPasswordResetEmail,
  sendResetSuccessEmail,
  sendVerificationEmail,
} from "../helper/email.js";
import crypto from "crypto";
import JWT from "jsonwebtoken";

export const register = async (req, res) => {
  const { fullName, number, email, password } = req.body;

  try {
    if (!fullName || !number || !email || !password) {
      return res
        .status(400)
        .json({ status: "fail", message: "Provide all fields!" });
    }

    if (password.length < 6) {
      return res.status(400).send({
        status: "fail",
        message: "Password must be more than 6 charecters!",
      });
    }

    const userExist = await Users.findOne({ email });

    if (userExist) {
      return res
        .status(409)
        .json({ status: "fail", message: "Email Address already exists!" });
    }

    const hashedPassword = await hashString(password);

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiresAt = Date.now() + 3600000; // 1 hour

    const user = await Users.create({
      fullName,
      number,
      email,
      otp,
      otpExpiresAt,
      password: hashedPassword,
    });

    //send email verificatuon to user
    await sendVerificationEmail(user, res);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ status: "fail", message: error.message });
  }
};

export const verifyRegisterEmailByOTP = async (req, res) => {
  try {
    const { code, email } = req.body;

    if (!code) {
      return res.status(404).send({ status: "fail", message: "Enter OTP" });
    }

    if (!email) {
      return res
        .status(404)
        .send({ status: "fail", message: "Email not found!" });
    }

    const user = await Users.findOne({ email });

    if (!user) {
      return res
        .status(404)
        .send({ status: "fail", message: "User not found!" });
    }

    if (user.otp === code && Date.now() < user.otpExpiresAt) {
      user.verifiedEmail = true;
      user.otp = null;
      user.otpExpiresAt = null;

      await user.save();

      return res
        .status(201)
        .send({ status: "success", message: "Verified Successsfully" });
    } else {
      // await Users.deleteOne({ email });
      return res.status(401).send({
        status: "fail",
        message: "OTP expired or incorrect!",
      });
    }
  } catch (error) {
    console.log(error);
    return res.status(404).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(404).json({
        status: "fail",
        message: "Please provide user credentials.",
      });
    }

    const user = await Users.findOne({ email }).select("+password +refreshToken");

    if (!user) {
      return res.status(404).json({ status: "fail", message: "User not found!" });
    }

    if (!user?.verifiedEmail) {
      return res.status(404).json({
        status: "fail",
        message: "User email is not verified. Check your email and verify.",
      });
    }

    const isMatch = await compareString(password, user?.password);

    if (!isMatch) {
      return res.status(404).json({ status: "fail", message: "Invalid credentials." });
    }

    // Create JWT tokens
    const token = createJWT(user?._id);
    const refreshToken = createRefreshJWT(user?._id);

    // Store refresh token in the user document (optional)
    user.refreshToken = refreshToken;
    await user.save();

    const isProd = process.env.NODE_ENV === "production";

    // Send the access token and set the refresh token in HTTP-only cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(201).json({
      status: "success",
      message: "Login successful",
      user,
      token,
    });
  } catch (error) {
    console.log(error);
    return res.status(404).json({ success: "fail", message: error.message });
  }
};

export const ForgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).send({ status: "fail", message: "Enter email!" });
    }

    const user = await Users.findOne({ email });

    if (!user) {
      return res
        .status(404)
        .send({ status: "fail", message: "User not exist!" });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString("hex");
    const resetTokenExpiresAt = Date.now() + 1 * 60 * 60 * 1000; // 1 hour

    user.resetPasswordToken = resetToken;
    user.resetPasswordExpiresAt = resetTokenExpiresAt;

    await user.save();

    //send email verification to user
    const appUrl =
      process.env.APP_URL ||
      (process.env.CORS_ORIGIN || "").split(",")[0] ||
      "http://localhost:3000";

    await sendPasswordResetEmail(
      user,
      `${appUrl}/reset-password/${resetToken}`,
      res
    );
  } catch (error) {
    console.log(error);
    return res.status(500).send({ status: "fail", message: "Server Error!" });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword, cnewPassword } = req.body;

    if (!token) {
      return res.status(401).send({ status: "fail", message: "Submit mail!" });
    }

    if (newPassword.length < 6) {
      return res.status(400).send({
        status: "fail",
        message: "Password must be more than 6 charecters!",
      });
    }

    if (newPassword !== cnewPassword) {
      return res.status(401).send({
        status: "fail",
        message: "Password and Confirm password not mached!",
      });
    }

    const hashedpassword = await hashString(newPassword);

    const user = await Users.findOne({
      resetPasswordToken: token,
      resetPasswordExpiresAt: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(401).send({
        status: "fail",
        message: "Invalid or expired reset token",
      });
    }

    user.password = hashedpassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiresAt = undefined;
    await user.save();

    await sendResetSuccessEmail(user, res);
  } catch (error) {
    return res
      .status(501)
      .send({ status: "fail", message: "Password reset error!", error });
  }
};

export const logout = (req, res) => {
  const isProd = process.env.NODE_ENV === "production";

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
  });
  return res.status(200).send({ status: "success", message: "Logged out successfully" });
};

export const refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
      return res.status(403).send({ status: "fail", message: "No token provided!" });
    }

    const user = await Users.findOne({ refreshToken }).select("+refreshToken");

    if (!user) {
      return res.status(403).send({ status: "fail", message: "Invalid token!" });
    }

    JWT.verify(refreshToken, process.env.JWT_REFRESH_SECRET_KEY, (err, decoded) => {
      if (err) {
        return res.status(403).send({ status: "fail", message: "Invalid token!" });
      }

      const newToken = createJWT(decoded.userId);

      res.status(201).json({
        status: "success",
        token: newToken,
      });
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({ status: "fail", message: "Server error!" });
  }
};

// export const verifyOTP = async (req, res) => {
//   try {
//     const { code, email } = req.body;

//     if (!code) {
//       return res.status(404).send({ status: "fail", message: "Enter OTP" });
//     }

//     if (!email) {
//       return res
//         .status(404)
//         .send({ status: "fail", message: "Email not found!" });
//     }

//     const user = await Users.findOne({ email });

//     if (!user) {
//       return res
//         .status(404)
//         .send({ status: "fail", message: "User not found!" });
//     }

//     if (user.otp === code) {
//       user.verifiedEmail = true;
//       user.otp = undefined;

//       user.save();

//       return res
//         .status(201)
//         .send({ status: "success", message: "Verified Successsfully" });
//     } else {
//       return res.status(401).send({ status: "fail", message: "Invalid OTP!" });
//     }
//   } catch (error) {
//     console.log(error);
//     return res.status(404).json({ message: error.message });
//   }
// };
