import express from "express";
import Note from "../models/Note.js";
import appEvents from "../events/appEvents.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all /api/notes routes
router.use(verifyToken);

// POST /api/notes - Create a note
router.post("/", async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const note = await Note.create({
      title,
      content,
      owner: req.user.id
    });

    appEvents.emit("noteCreated", note);

    return res.status(201).json(note);
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET /api/notes - Get all notes for logged-in user
router.get("/", async (req, res) => {
  try {
    const notes = await Note.find({ owner: req.user.id });
    return res.status(200).json(notes);
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// PUT /api/notes/:id - Update a note owned by logged-in user
router.put("/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (note.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to update this note" });
    }

    note.title = req.body.title || note.title;
    note.content = req.body.content || note.content;
    const updatedNote = await note.save();

    return res.status(200).json(updatedNote);
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

// DELETE /api/notes/:id - Delete a note owned by logged-in user
router.delete("/:id", async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    if (note.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to delete this note" });
    }

    await note.deleteOne();
    return res.status(200).json({ message: "Note deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

export default router;
