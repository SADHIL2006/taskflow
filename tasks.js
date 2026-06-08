const router = require("express").Router();
const Task = require("../models/Task");
const { requireAuth } = require("../middleware/auth");

router.use(requireAuth);

// GET /api/v1/tasks
router.get("/", async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip  = (page - 1) * limit;

    const filter = { owner: req.userId };
    if (req.query.status)   filter.status   = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;

    const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;

    const [tasks, total] = await Promise.all([
      Task.find(filter).sort({ createdAt: sortOrder }).skip(skip).limit(limit),
      Task.countDocuments(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    res.json({
      success: true,
      data: { tasks },
      meta: { total, page, totalPages, limit },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// POST /api/v1/tasks
router.post("/", async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    if (!title || !title.trim())
      return res.status(400).json({ success: false, message: "Title is required" });

    const task = await Task.create({
      title: title.trim(),
      description: description?.trim(),
      status:   status   || "todo",
      priority: priority || "medium",
      dueDate:  dueDate  || null,
      owner: req.userId,
    });
    res.status(201).json({ success: true, data: { task } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// GET /api/v1/tasks/stats
router.get("/stats", async (req, res) => {
  try {
    const tasks = await Task.find({ owner: req.userId });
    res.json({
      success: true,
      data: {
        total:       tasks.length,
        inProgress:  tasks.filter(t => t.status   === "in-progress").length,
        done:        tasks.filter(t => t.status   === "done").length,
        highPriority:tasks.filter(t => t.priority === "high").length,
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// GET /api/v1/tasks/:id
router.get("/:id", async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.userId });
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, data: { task } });
  } catch (e) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// PATCH /api/v1/tasks/:id
router.patch("/:id", async (req, res) => {
  try {
    const allowed = ["title", "description", "status", "priority", "dueDate"];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
      updates,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, data: { task } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// DELETE /api/v1/tasks/:id
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!task) return res.status(404).json({ success: false, message: "Task not found" });
    res.json({ success: true, message: "Task deleted" });
  } catch (e) {
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

module.exports = router;
