import nodemailer from "nodemailer";
import dotenv from "dotenv";
import {
  PASSWORD_RESET_REQUEST_TEMPLATE,
  PASSWORD_RESET_SUCCESS_TEMPLATE,
  VERIFICATION_EMAIL_TEMPLATE,
} from "./emailTemplates.js";

dotenv.config();

const { AUTH_EMAIL, AUTH_PASSWORD } = process.env;

const smtpPort = Number(process.env.SMTP_PORT || 465);
const smtpSecure =
  process.env.SMTP_SECURE !== undefined
    ? process.env.SMTP_SECURE === "true"
    : smtpPort === 465;

const connectionTimeout = Number(process.env.SMTP_CONNECTION_TIMEOUT || 15000);
const greetingTimeout = Number(process.env.SMTP_GREETING_TIMEOUT || 10000);
const socketTimeout = Number(process.env.SMTP_SOCKET_TIMEOUT || 20000);

let transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: smtpPort,
  secure: smtpSecure,
  connectionTimeout,
  greetingTimeout,
  socketTimeout,
  auth: {
    user: AUTH_EMAIL,
    pass: AUTH_PASSWORD,
  },
});

export const sendVerificationEmail = async (user, res) => {
  const { email, otp, fullName } = user;

  //mail options
  const mailOptions = {
    from: AUTH_EMAIL,
    to: email,
    subject: "Email Verification by WeLyncu",
    html: VERIFICATION_EMAIL_TEMPLATE.replace("{otp}", otp).replace(
      "{fullName}",
      fullName
    ),
    category: "Email Verification",
  };

  try {
    await transporter.sendMail(mailOptions);

    return res.status(201).send({
      status: "success",
      message: "OTP has been sent to your mail.",
    });
  } catch (error) {
    console.log("Failed to send verification email:", error);
    return res.status(503).send({
      status: "fail",
      message: "Unable to send verification email right now. Please try again.",
    });
  }
};

export const sendPasswordResetEmail = async (user, resetUrl, res) => {
  const { email, fullName } = user;
  console.log(resetUrl);

  //mail options
  const mailOptions = {
    from: AUTH_EMAIL,
    to: email,
    subject: "Reset Your WeLyncu Password",
    html: PASSWORD_RESET_REQUEST_TEMPLATE.replace(
      "{resetURL}",
      resetUrl
    ).replace("{fullName}", fullName),
  };

  try {
    await transporter.sendMail(mailOptions);

    return res.status(201).send({
      status: "success",
      message: "OTP has been sent to your mail.",
    });
  } catch (error) {
    console.log("Failed to send password reset email:", error);
    return res.status(503).send({
      status: "fail",
      message: "Unable to send password reset email right now. Please try again.",
    });
  }
};

export const sendResetSuccessEmail = async (user, res) => {
  const { email, fullName } = user;

  //mail options
  const mailOptions = {
    from: AUTH_EMAIL,
    to: email,
    subject: "Password Reset Successful",
    html: PASSWORD_RESET_SUCCESS_TEMPLATE.replace("{fullName}", fullName),
  };

  try {
    await transporter.sendMail(mailOptions);

    return res.status(200).send({
      status: "success",
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.log("Failed to send reset success email:", error);
    return res.status(503).send({
      status: "fail",
      message: "Password changed, but confirmation email could not be sent.",
    });
  }
};
