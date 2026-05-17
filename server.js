// ============================================================
//  Backend Assignment #2 – Notes Management System (CRUD API)
//  Author  : Jawad Ahmad
//  Stack   : Node.js + Express.js
//  Storage : In-Memory Array (No Database)
// ============================================================

const express = require("express");
const app = express();
const PORT = 7000;

// ──────────────────────────────────────────────
//  TASK 8 – MIDDLEWARE
// ──────────────────────────────────────────────

// express.json() allows us to read req.body from POST/PUT requests
app.use(express.json());

// Custom Logger Middleware – logs every incoming request
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}]  ${req.method}  ${req.url}`);
  next();
});

// ──────────────────────────────────────────────
//  TASK 2 – NOTES ARRAY  (In-Memory Storage)
// ──────────────────────────────────────────────

let notes = [
  {
    id: 1,
    title: "Learn Express",
    content: "Practice CRUD APIs with Express.js",
    createdAt: "2026-05-12",
  },
  {
    id: 2,
    title: "MongoDB Basics",
    content: "Learn schemas, models, and collections",
    createdAt: "2026-05-13",
  },
  {
    id: 3,
    title: "React Hooks",
    content: "useState, useEffect, useContext explained",
    createdAt: "2026-05-14",
  },
];

// Auto-increment ID counter (starts after seed data)
let nextId = 4;

// ──────────────────────────────────────────────
//  HELPER – Get today's date as YYYY-MM-DD
// ──────────────────────────────────────────────
const getTodayDate = () => new Date().toISOString().split("T")[0];

// ──────────────────────────────────────────────
//  HOME ROUTE
// ──────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    message: "📝 Notes Management API",
    version: "1.0.0",
    endpoints: {
      getAllNotes: "GET    /notes",
      getSingleNote: "GET    /notes/:id",
      createNote: "POST   /notes",
      updateNote: "PUT    /notes/:id",
      deleteNote: "DELETE /notes/:id",
    },
  });
});

// ──────────────────────────────────────────────
//  TASK 3 – GET ALL NOTES
//  GET /notes
// ──────────────────────────────────────────────
app.get("/notes", (req, res) => {
  res.json({
    success: true,
    total: notes.length,
    notes,
  });
});

// ──────────────────────────────────────────────
//  TASK 5 – GET SINGLE NOTE BY ID
//  GET /notes/:id
// ──────────────────────────────────────────────
app.get("/notes/:id", (req, res) => {
  const id = parseInt(req.params.id); // req.params extracts :id from URL
  const note = notes.find((n) => n.id === id);

  if (!note) {
    return res.status(404).json({
      success: false,
      message: `Note with id ${id} not found`,
    });
  }

  res.json({
    success: true,
    note,
  });
});

// ──────────────────────────────────────────────
//  TASK 4 – CREATE NOTE
//  POST /notes
// ──────────────────────────────────────────────
app.post("/notes", (req, res) => {
  const { title, content } = req.body; // req.body reads JSON sent by client

  // ── TASK 9: Validation (Challenge Task) ──
  if (!title || !content) {
    return res.status(400).json({
      success: false,
      message: "All fields are required",
      required: ["title", "content"],
    });
  }

  // Extra validation – no empty strings
  if (title.trim() === "" || content.trim() === "") {
    return res.status(400).json({
      success: false,
      message: "Title and content cannot be empty",
    });
  }

  // Build the new note object
  const newNote = {
    id: nextId++,
    title: title.trim(),
    content: content.trim(),
    createdAt: getTodayDate(),
  };

  notes.push(newNote); // push into array

  res.status(201).json({
    success: true,
    message: "Note created successfully",
    note: newNote,
  });
});

// ──────────────────────────────────────────────
//  TASK 6 – UPDATE NOTE
//  PUT /notes/:id
// ──────────────────────────────────────────────
app.put("/notes/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const { title, content } = req.body;

  // Find the note index
  const noteIndex = notes.findIndex((n) => n.id === id);

  if (noteIndex === -1) {
    return res.status(404).json({
      success: false,
      message: `Note with id ${id} not found`,
    });
  }

  // Validate – at least one field must be provided
  if (!title && !content) {
    return res.status(400).json({
      success: false,
      message: "Provide at least title or content to update",
    });
  }

  // Update only the fields that were sent (partial update support)
  if (title) notes[noteIndex].title = title.trim();
  if (content) notes[noteIndex].content = content.trim();
  notes[noteIndex].updatedAt = getTodayDate();

  res.json({
    success: true,
    message: "Note updated successfully",
    note: notes[noteIndex],
  });
});

// ──────────────────────────────────────────────
//  TASK 7 – DELETE NOTE
//  DELETE /notes/:id
// ──────────────────────────────────────────────
app.delete("/notes/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const noteIndex = notes.findIndex((n) => n.id === id);

  if (noteIndex === -1) {
    return res.status(404).json({
      success: false,
      message: `Note with id ${id} not found`,
    });
  }

  const deletedNote = notes.splice(noteIndex, 1)[0]; // remove from array

  res.json({
    success: true,
    message: "Note deleted successfully",
    deletedNote,
  });
});

// ──────────────────────────────────────────────
//  404 HANDLER – Unknown Routes (must be last)
// ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    hint: "Visit GET / to see all available endpoints",
  });
});

// ──────────────────────────────────────────────
//  TASK 1 – START SERVER ON PORT 5000
// ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log("═══════════════════════════════════════════");
  console.log(`  📝 Notes API running → http://localhost:${PORT}`);
  console.log("═══════════════════════════════════════════");
  console.log("  CRUD Endpoints:");
  console.log("  GET     /notes");
  console.log("  GET     /notes/:id");
  console.log("  POST    /notes");
  console.log("  PUT     /notes/:id");
  console.log("  DELETE  /notes/:id");
  console.log("═══════════════════════════════════════════");
});
