import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";

const app = express();
app.use(express.json());

let tableReady = false;

async function ensureTable() {
  if (tableReady) return;
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS items (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0)"
  ).run();
  tableReady = true;
}

const toItem = (row) => ({ id: row.id, title: row.title, done: Boolean(row.done) });

app.get("/api/items", async (req, res) => {
  await ensureTable();
  const { results } = await env.DB.prepare("SELECT * FROM items ORDER BY id").all();
  res.json(results.map(toItem));
});

app.post("/api/items", async (req, res) => {
  await ensureTable();
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (title === "") {
    res.status(400).json({ error: "title ต้องไม่เว้นว่าง" });
    return;
  }

  const row = await env.DB.prepare(
    "INSERT INTO items (title, done) VALUES (?, 0) RETURNING *"
  ).bind(title).first();
  res.status(201).json(toItem(row));
});

app.put("/api/items/:id", async (req, res) => {
  await ensureTable();
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(404).json({ error: "ไม่พบรายการ" });
    return;
  }

  const existing = await env.DB.prepare("SELECT * FROM items WHERE id = ?").bind(id).first();
  if (!existing) {
    res.status(404).json({ error: "ไม่พบรายการ" });
    return;
  }

  const title = req.body?.title !== undefined
    ? (typeof req.body.title === "string" ? req.body.title.trim() : "")
    : existing.title;
  if (title === "") {
    res.status(400).json({ error: "title ต้องไม่เว้นว่าง" });
    return;
  }

  const done = req.body?.done !== undefined ? (req.body.done ? 1 : 0) : existing.done;

  const row = await env.DB.prepare(
    "UPDATE items SET title = ?, done = ? WHERE id = ? RETURNING *"
  ).bind(title, done, id).first();
  res.json(toItem(row));
});

app.delete("/api/items/:id", async (req, res) => {
  await ensureTable();
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    res.status(404).json({ error: "ไม่พบรายการ" });
    return;
  }

  const result = await env.DB.prepare("DELETE FROM items WHERE id = ?").bind(id).run();
  if (result.meta.changes === 0) {
    res.status(404).json({ error: "ไม่พบรายการ" });
    return;
  }
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
