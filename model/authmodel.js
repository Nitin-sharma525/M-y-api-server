const mongoose = require("mongoose");
const nodeMailer = require("nodemailer");
const userSchema = new mongoose.Schema({
  uc_uuid: { type: String, required: true, unique: true },
  uc_username: { type: String, required: true, unique: true },
  uc_email: { type: String, required: true, unique: true },
  uc_phone: { type: String, required: true },
  uc_password: { type: String, required: true },
  uc_Age: { type: Number, required: true },
  uc_Dateofbirth: { type: String, required: true },
  uc_gender: { type: String, required: true },
  uc_updated_at: { type: Date, default: Date.now },
  uc_is_verified: { type: Boolean, default: false },
  uc_created_at: { type: Date, default: Date.now },
  uc_otp: { type: String, default: null },
  uc_otp_expires_at: { type: Date, default: null },

  
});


userSchema.statics.generalMail = function (emailData) {
  return new Promise((resolve, reject) => {
    let transporter = nodeMailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: "nitinzeroit@gmail.com",
        pass: "bwei ygtd gtzm pezx",
      },
    });

    let mailOptions = {
      from: emailData.from,
      to: emailData.to,
      subject: emailData.subject,
      html: emailData.html, 
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("Mail send error:", error);
        return resolve(false);
      }
      return resolve(true);
    });
  });
};

const User = mongoose.model("User", userSchema);

module.exports = User;
