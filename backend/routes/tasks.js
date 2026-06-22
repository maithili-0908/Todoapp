import express from "express";
import Task from "../models/Task.js";

const router = express.Router();

const normalizeTitle = (title) => title.trim().replace(/\s+/g, " ").toLowerCase();

router.get("/", async (req, res) => {
  try {
    const completed = req.query.completed;
    const filter = completed === undefined ? {} : { completed: completed === "true" };
    const tasks = await Task.find(filter).sort({ dueDate: 1, createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch tasks" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { title, dueDate } = req.body;

    if (!title?.trim() || !dueDate) {
      return res.status(400).json({ message: "Task and due date are required" });
    }

    const normalizedTitle = normalizeTitle(title);
    const existingTask = await Task.findOne({ normalizedTitle });

    if (existingTask) {
      return res.status(409).json({ message: "Task already added" });
    }

    const task = await Task.create({
      title: title.trim(),
      normalizedTitle,
      dueDate
    });

    res.status(201).json({ message: "Task added successfully", task });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Task already added" });
    }

    res.status(500).json({ message: "Unable to add task" });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { title, dueDate, completed } = req.body;
    const updates = {};

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: "Task cannot be empty" });
      }

      const normalizedTitle = normalizeTitle(title);
      const duplicateTask = await Task.findOne({
        normalizedTitle,
        _id: { $ne: req.params.id }
      });

      if (duplicateTask) {
        return res.status(409).json({ message: "Task already added" });
      }

      updates.title = title.trim();
      updates.normalizedTitle = normalizedTitle;
    }

    if (dueDate !== undefined) {
      if (!dueDate) {
        return res.status(400).json({ message: "Due date is required" });
      }

      updates.dueDate = dueDate;
    }

    if (completed !== undefined) {
      updates.completed = Boolean(completed);
    }

    const task = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task updated successfully", task });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Task already added" });
    }

    res.status(500).json({ message: "Unable to update task" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Unable to delete task" });
  }
});

export default router;
