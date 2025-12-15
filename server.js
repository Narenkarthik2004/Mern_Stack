// ===== BASIC SETUP =====
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const http = require("http");

const app = express();
const server = http.createServer(app);
const io = require("socket.io")(server, { cors: { origin: "*" } });

app.use(express.json());
app.use(cors());

// ===== DATABASE =====
mongoose.connect("mongodb://localhost:27017/simplemern")
  .then(() => console.log("Connected to MongoDB"))
  .catch(err => console.error("MongoDB connection error:", err));

// ===== MODEL =====
const User = mongoose.model("User", {
  name: String,
  email: String,
  password: String
});

// ===== AUTH MIDDLEWARE =====
function auth(req, res, next) {
  try {
    const user = jwt.verify(req.headers.token, "secret");
    req.user = user;
    next();
  } catch {
    res.status(401).send("Unauthorized");
  }
}

// ===== REGISTER =====
app.post("/register", async (req, res) => {
  const existingUser = await User.findOne({ email: req.body.email });
  if (existingUser) return res.status(400).send("User already exists");
  const hash = await bcrypt.hash(req.body.password, 10);
  await User.create({ ...req.body, password: hash });
  res.send("Registered");
});

// ===== LOGIN =====
app.post("/login", async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return res.status(404).send("User not found");
  const ok = await bcrypt.compare(req.body.password, user.password);
  if (!ok) return res.status(401).send("Invalid password");
  const token = jwt.sign({ id: user._id }, "secret");
  res.send({ token });
});

// ===== SEARCH + PAGINATION =====
app.get("/users", async (req, res) => {
  const users = await User.find({
    name: { $regex: req.query.search || "", $options: "i" }
  }).limit(5);
  res.send(users);
});

// ===== FILE UPLOAD =====
const upload = multer({ dest: "uploads/" });
app.post("/upload", auth, upload.single("file"), (req, res) => {
  res.send("File uploaded");
});

// ===== SOCKET CHAT =====
io.on("connection", socket => {
  socket.on("chat", msg => io.emit("chat", msg));
});

// ===== START =====
server.listen(5000, () => console.log("Server running"));
