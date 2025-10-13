import nodemailer from "nodemailer";
import dotenv from "dotenv";
import {
  PASSWORD_RESET_REQUEST_TEMPLATE,
  PASSWORD_RESET_SUCCESS_TEMPLATE,
  VERIFICATION_EMAIL_TEMPLATE,
} from "./emailTemplates.js";

dotenv.config();

const { AUTH_EMAIL, AUTH_PASSWORD } = process.env;

let transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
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
    transporter
      .sendMail(mailOptions)
      .then(() => {
        return res.status(201).send({
          status: "success",
          message: "OTP has been sent to your mail.",
        });
      })
      .catch((err) => {
        console.log(err);
        return res
          .status(404)
          .send({ status: "fail", message: "Something went wrong!" });
      });
  } catch (error) {
    console.log(error);
    return res.status(400).send({ status: "fail", message: error.message });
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
    transporter
      .sendMail(mailOptions)
      .then(() => {
        return res.status(201).send({
          status: "success",
          message: "OTP has been sent to your mail.",
        });
      })
      .catch((err) => {
        console.log(err);
        return res
          .status(404)
          .send({ status: "fail", message: "Something went wrong!" });
      });
  } catch (error) {
    console.log(error);
    return res
      .status(404)
      .send({ status: "fail", message: "Something went wrong!" });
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
    transporter
      .sendMail(mailOptions)
      .then(() => {
        return res.status(200).send({
          status: "success",
          message: "Password changed successfully.",
        });
      })
      .catch((err) => {
        console.log(err);
        return res
          .status(404)
          .send({ status: "fail", message: "Something went wrong!" });
      });
  } catch (error) {
    console.log(error);
    return res
      .status(404)
      .send({ status: "fail", message: "Something went wrong!" });
  }
};
