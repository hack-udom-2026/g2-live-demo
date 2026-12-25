import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";

const app = express();
app.use(express.json());

const items = [
  { id: 1, title: "แต่งเรื่องสั้นภาษาไทย 1 หน้า", done: false },
  { id: 2, title: "ทำแบบฝึกหัดภาษาอังกฤษ Unit 5", done: false },
  { id: 3, title: "วาดโปสเตอร์อนุรักษ์สิ่งแวดล้อม", done: false }
];

app.get("/api/items", (req, res) => {
  res.json(items);
});

app.post("/api/items", (req, res) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (title === "") {
    res.status(400).json({ error: "title ต้องไม่เว้นว่าง" });
    return;
  }

  const id = items.length === 0 ? 1 : Math.max(...items.map((item) => item.id)) + 1;
  const item = { id, title, done: false };
  items.push(item);
  res.status(201).json(item);
});

app.put("/api/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const item = items.find((item) => item.id === id);
  if (!item) {
    res.status(404).json({ error: "ไม่พบรายการ" });
    return;
  }

  if (req.body?.title !== undefined) {
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    if (title === "") {
      res.status(400).json({ error: "title ต้องไม่เว้นว่าง" });
      return;
    }
    item.title = title;
  }
  if (req.body?.done !== undefined) {
    item.done = req.body.done;
  }

  res.json(item);
});

app.delete("/api/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) {
    res.status(404).json({ error: "ไม่พบรายการ" });
    return;
  }

  items.splice(index, 1);
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
