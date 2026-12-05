const expressRouter = require("express");
const router = expressRouter.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const rateLimit = require("express-rate-limit");
const Admin = require("../models/Admin");

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: "❌ محاولات كتيرة، جرّب بعد 15 دقيقة" }
});

// تسجيل الدخول
router.post("/login", loginLimiter, async (req, res) => {
  try {
    const { username, password } = req.body;

    const admin = await Admin.findOne({ username });

    if (!admin) {
      return res.status(401).json({ message: "❌ اسم المستخدم أو كلمة السر غلط" });
    }

    // مقارنة كلمة السر المدخلة مع النسخة المشفرة بالداتابيس
    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({ message: "❌ اسم المستخدم أو كلمة السر غلط" });
    }

    // إنشاء token صالح لمدة يوم واحد
    const token = jwt.sign(
      { id: admin._id, username: admin.username },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ message: "✅ تم تسجيل الدخول", token });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "❌ حدث خطأ بالسيرفر" });
  }
});

module.exports = router;