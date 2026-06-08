const router = require("express").Router();
const User = require("../models/User");
const Task = require("../models/Task");
const { requireAdmin } = require("../middleware/auth");

router.use(requireAdmin);

// GET /api/v1/users
router.get("/", async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: 1 });
    res.json({ success: true, data: { users: users.map(u => u.toSafeObject()) } });
  } catch (e) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// GET /api/v1/users/:id
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, data: { user: user.toSafeObject() } });
  } catch (e) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// PATCH /api/v1/users/:id/role
router.patch("/:id/role", async (req, res) => {
  try {
    const { role } = req.body;
    if (!["user", "admin"].includes(role))
      return res.status(400).json({ success: false, message: "Invalid role" });

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, data: { user: user.toSafeObject() } });
  } catch (e) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// PATCH /api/v1/users/:id/deactivate
router.patch("/:id/deactivate", async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, data: { user: user.toSafeObject() } });
  } catch (e) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// DELETE /api/v1/users/:id
router.delete("/:id", async (req, res) => {
  try {
    if (req.params.id === req.userId)
      return res.status(400).json({ success: false, message: "Cannot delete yourself" });

    await Task.deleteMany({ owner: req.params.id });
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "User and their tasks deleted" });
  } catch (e) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

module.exports = router;
