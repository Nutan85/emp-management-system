import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import { ensureDefaultAccounts } from "../seed/seed.js";

const router = Router();

const EMAIL_ALIASES = {
  "rohan.mehta@kpindustries.com": "employee@kpindustries.com",
};

router.post("/signup", async (req, res, next) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "")
      .toLowerCase()
      .trim();
    const password = String(req.body.password || "");
    const department = String(req.body.department || "").trim();
    const designation = String(req.body.designation || "").trim();
    const employeeId = String(req.body.employeeId || "").trim();

    if (!name || !email || !password || !department || !designation || !employeeId) {
      return res.status(400).json({
        message: "Name, email, password, department, designation and employee ID are required",
      });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const existing = await User.findOne({ $or: [{ email }, { employeeId }] });
    if (existing) {
      return res.status(409).json({
        message:
          existing.email === email
            ? "An account with this email already exists"
            : "This employee ID is already registered",
      });
    }

    const user = await User.create({
      employeeId,
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: "employee",
      department,
      designation,
      status: "Active",
    });

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );
    res.status(201).json({ token, user });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email or employee ID already exists" });
    }
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const emailRaw = String(req.body.email || "")
      .toLowerCase()
      .trim();
    const password = String(req.body.password || "");
    const portal = req.body.portal === "admin" ? "admin" : "employee";
    const email = EMAIL_ALIASES[emailRaw] || emailRaw;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    let user = await User.findOne({ email });
    if (
      !user &&
      (email === "admin@kpindustries.com" ||
        email === "employee@kpindustries.com")
    ) {
      await ensureDefaultAccounts();
      user = await User.findOne({ email });
    }
    if (!user)
      return res.status(401).json({ message: "Invalid email or password" });

    const matches = await bcrypt.compare(password, user.password);
    if (!matches)
      return res.status(401).json({ message: "Invalid email or password" });
    if (user.role !== portal) {
      const message =
        portal === "admin"
          ? "This account is an employee login. Open the Employee Portal."
          : "This account is an admin login. Open the Admin Portal.";
      return res.status(403).json({ message });
    }
    if (user.status === "Inactive") {
      return res
        .status(403)
        .json({ message: "This account is inactive. Contact HR." });
    }
    if (user.status === "Pending" && user.role === "employee") {
      return res
        .status(403)
        .json({ message: "This account is still pending activation." });
    }

    const token = jwt.sign(
      { id: user._id.toString(), role: user.role },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      },
    );
    res.json({ token, user });
  } catch (error) {
    next(error);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user)
      return res.status(401).json({ message: "Account no longer exists" });
    res.json({ user });
  } catch (error) {
    next(error);
  }
});

export default router;
