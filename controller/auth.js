const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../model/authmodel.js');
//const { response } = require('express');


exports.register = async (req, res) => {
     
    try {
        const {
            uc_username,
            uc_email,
            uc_phone,
            uc_password,
            uc_Age,
            uc_Dateofbirth,
            uc_gender,

        } = req.body;
        const userExists = await User.findOne({ uc_email });
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }
        const hashedPassword = await bcrypt.hash(uc_password, 10);
        const newUser = new User({
            uc_uuid: uuidv4(),
            uc_username,
            uc_email,
            uc_phone,
            uc_password: hashedPassword,
            uc_Age,
            uc_Dateofbirth,
            uc_gender,
            uc_otp: null,
            uc_otp_expires_at: Date.now(),
            uc_is_verified: false,
            uc_updated_at: Date.now(),
            uc_created_at: Date.now()   
            
        });
        
        await newUser.save();
        res.status(201).json({ message: "User registered successfully", user: newUser });
    } catch (error) {
        console.error("Error registering user:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

//send otp to user email
exports.contactForm = async (req, res) => {
  try {
    const { uc_email } = req.body;
    console.log("Received contact form submission:", req.body);

    const user = await User.findOne({ uc_email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    
    const otp = crypto.randomBytes(3).toString("hex");

  
    user.uc_otp = otp;
    user.uc_updated_at = new Date();
    user.uc_otp_expires_at = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await user.save();

  
    const emailData = {
      from: "no-reply@example.com",
      to: uc_email,
      subject: "Your OTP for Registration",
      html: `
        <h1>OTP Registration</h1>
        <p>Hello,</p>
        <p>Thank you for registering with us. Please use the following OTP to complete your registration:</p>
        <p style="font-size: 18px;"><strong>${otp}</strong></p>
        <a href="https://yourdomain.com/api/form/verifyotp?email=${uc_email}&otp=${otp}" style="
          background-color: #28a745;
          color: white;
          padding: 10px 20px;
          text-decoration: none;
          border-radius: 5px;
          display: inline-block;
          margin-top: 10px;">
          Click to Verify OTP  
        </a>
      `,
    };

    const result = await User.generalMail(emailData);
    if (!result) {
      throw new Error("Email sending failed.");
    }

    res.status(200).json({ message: "OTP sent successfully" });
  } catch (error) {
    console.error("Error sending OTP:", error);
    res.status(500).json({ message: "Failed to send OTP" });
  }
};


// Verify OTP
exports.verifyotp = async (req, res) => {
  const { uc_email, uc_otp } = req.body;
  console.log("Received OTP verification request:", { uc_email });

  try {
    const user = await User.findOne({ uc_email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.uc_otp !== uc_otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (new Date() > user.uc_otp_expires_at) {
      return res.status(400).json({ message: "OTP has expired" });
    }

    user.uc_is_verified = true;
    user.uc_updated_at = Date.now();
    await user.save();

    res.status(200).json({ message: "OTP verified successfully", user });
  } catch (error) {
    console.error("Error verifying OTP:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};




exports.renderOtpPage = (req, res) => {
  const email = "nitinsharma5762@gmail.com"; 
  res.render("verifyotp", { email, message: "" });
};

exports.verifyOtp = (req, res) => {
  const { uc_email, uc_otp } = req.body;

  const otpStore = {
    "test@example.com": "123456"
  };

  if (!uc_email || !uc_otp) {
    return res.status(400).json({ message: "Email and OTP are required." });
  }

  const validOtp = otpStore[uc_email];

  if (validOtp && uc_otp === validOtp) {
    return res.status(200).json({ message: "OTP verified successfully!" });
  } else {
    return res.status(401).json({ message: "Invalid OTP." });
  }
};
