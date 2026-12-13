const grid = document.getElementById("grid");
const boardEl = document.getElementById("board");
const totalEl = document.getElementById("total");
const statusEl = document.getElementById("status");

let items = [];
const POLL_MS = 5000;

function setStatus(msg, isError = false) {
  statusEl.textContent = msg;
  statusEl.classList.toggle("error", isError);
}

async function api(url, options) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return await res.json();
  } catch (err) {
    if (err instanceof TypeError) throw new Error("Cannot reach the server. Showing the last known scores.");
    throw err;
  }
}

function renderGrid() {
  // Build cards once, then only update the numbers so the page doesn't flicker.
  if (!grid.children.length) {
    for (const item of items) {
      const card = document.createElement("div");
      card.className = "card";
      card.dataset.id = item.id;
      const emoji = Object.assign(document.createElement("div"), { className: "emoji", textContent: item.emoji });
      const name = Object.assign(document.createElement("h3"), { textContent: item.name });
      const meta = Object.assign(document.createElement("p"), { className: "muted", textContent: `${item.origin} · ${item.notes}` });
      const count = Object.assign(document.createElement("div"), { className: "count" });
      const btn = Object.assign(document.createElement("button"), { textContent: "👍 Vote" });
      btn.addEventListener("click", () => vote(item.id));
      card.append(emoji, name, meta, count, btn);
      grid.appendChild(card);
    }
  }
  for (const item of items) {
    grid.querySelector(`[data-id="${item.id}"] .count`).textContent = `${item.votes} vote${item.votes === 1 ? "" : "s"}`;
  }
}

function renderBoard(data) {
  totalEl.textContent = `${data.total} total vote${data.total === 1 ? "" : "s"}`;
  boardEl.innerHTML = "";
  for (const row of data.board) {
    const li = document.createElement("li");
    if (row.rank === 1 && row.votes > 0) li.classList.add("top");
    const left = Object.assign(document.createElement("span"), { textContent: `#${row.rank} ${row.emoji} ${row.name}` });
    const right = Object.assign(document.createElement("strong"), { textContent: row.votes });
    li.append(left, right);
    boardEl.appendChild(li);
  }
}

async function refresh() {
  try {
    const [list, board] = await Promise.all([api("/api/items"), api("/api/leaderboard")]);
    items = list;
    renderGrid();
    renderBoard(board);
    setStatus("");
  } catch (err) { setStatus(err.message, true); }
}

async function vote(id) {
  const item = items.find((i) => i.id === id);
  const card = grid.querySelector(`[data-id="${id}"]`);
  item.votes += 1;            // update the screen immediately...
  renderGrid();
  card.classList.add("pulse");
  setTimeout(() => card.classList.remove("pulse"), 300);
  try {
    await api(`/api/items/${id}/vote`, { method: "POST" }); // ...then save it on the server
    refresh();                 // pull the real numbers and leaderboard
  } catch (err) {
    item.votes -= 1;           // undo if the server could not be reached
    renderGrid();
    setStatus("Vote not saved: " + err.message, true);
  }
}

refresh();
setInterval(refresh, POLL_MS); // live updates: other people's votes show up automatically
