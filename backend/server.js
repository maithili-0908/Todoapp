import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";
import taskRoutes from "./routes/tasks.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/todoapp";

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://todoappmai.netlify.app"
    ],
    methods: ["GET", "POST", "PATCH", "DELETE"],
    credentials: true
  })
);

app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ message: "TODO App API is running" });
});

app.use("/api/tasks", taskRoutes);

mongoose
  .connect(MONGO_URI)
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });