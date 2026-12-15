const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Student = require("../models/Student");
const { uploadProfileImage } = require("../config/cloudinary");
const { sendWelcomeEmail } = require("../config/mailer");

async function register(req, res, next) {
  try {
    const { name, email, password, course } = req.body || {};

    const normalizedEmail = email.trim().toLowerCase();
    const existingStudent = await Student.findOne({ email: normalizedEmail })
      .select("_id")
      .lean();

    if (existingStudent) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const uploadResult = await uploadProfileImage(req.file.buffer);

    const student = await Student.create({
      name: name.trim(),
      email: normalizedEmail,
      password: passwordHash,
      course: course.trim(),
      profileImage: uploadResult.secure_url,
      role: "student",
    });

    await sendWelcomeEmail({
      name: student.name,
      email: student.email,
      course: student.course,
    });

    const responseStudent = student.toObject();
    delete responseStudent.password;

    return res.status(201).json({
      message: "Student registered successfully",
      student: responseStudent,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email is already registered" });
    }
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const student = await Student.findOne({ email: normalizedEmail })
      .select("+password")
      .lean();

    if (!student) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const passwordMatches = await bcrypt.compare(password, student.password);
    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (!process.env.JWT_SECRET) {
      return next(new Error("JWT_SECRET is not configured"));
    }

    const token = jwt.sign(
      {
        id: student._id.toString(),
        role: student.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "15m" },
    );

    delete student.password;

    return res.status(200).json({
      message: "Login successful",
      token,
      student,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login };
