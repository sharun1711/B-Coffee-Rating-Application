const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, "..", "data", "items.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

// --- JSON file "database" (falls back to memory if the disk is read-only) ---
let items = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
function save() {
  try { fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2)); }
  catch (err) { console.warn("Disk not writable, keeping votes in memory:", err.message); }
}

// GET /api/items - all items with current vote counts
app.get("/api/items", (req, res) => res.json(items));

// POST /api/items/:id/vote - increment one item's counter
app.post("/api/items/:id/vote", (req, res) => {
  const item = items.find((i) => i.id === Number(req.params.id));
  if (!item) return res.status(404).json({ error: "item not found" });
  item.votes += 1; // Node runs one request at a time here, so the increment is safe
  save();
  res.json(item);
});

// GET /api/leaderboard - items sorted by votes, with rank (ties share a rank)
app.get("/api/leaderboard", (req, res) => {
  const sorted = [...items].sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));
  let rank = 0, prev = null;
  const board = sorted.map((item, idx) => {
    if (item.votes !== prev) { rank = idx + 1; prev = item.votes; }
    return { rank, id: item.id, name: item.name, emoji: item.emoji, votes: item.votes };
  });
  const total = items.reduce((sum, i) => sum + i.votes, 0);
  res.json({ total, board });
});

app.listen(PORT, () => console.log(`Coffee Vote running on http://localhost:${PORT}`));
