const nodemailer = require("nodemailer");



const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendWelcomeEmail({ name, email, course }) {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Welcome to Student Portal",
    text: [
      `Hello ${name},`,
      "",
      `Your account has been created successfully for the ${course} course.`,
      "Welcome to the Student Portal.",
      "",
      "Best regards,",
      "Student Portal Team",
    ].join("\n"),
  });
}

module.exports = { sendWelcomeEmail };
