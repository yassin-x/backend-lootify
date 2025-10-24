import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.NODEMAILER_AUTH_USER,
    pass: process.env.NODEMAILER_AUTH_PASS,
  },
});

export const sendEmail = async (to: string, subject: string, text: string) => {
  const mailOptions = {
    from: "Support <yassin.ibrahim.hamed@gmail.com>",
    to,
    subject,
    text,
  };

  await transporter.sendMail(mailOptions);
};
