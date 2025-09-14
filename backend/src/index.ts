// index.ts
import express, { Application } from "express";
import mongoose from "mongoose";
import morgan from "morgan";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

import userRoutes from "./routes/user-routes.js";
import chatRoutes from "./routes/chat-routes.js";

// Load environment variables
dotenv.config();

const app: Application = express();

// Middlewares
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser(process.env.COOKIE_SECRET));
app.use(morgan("dev")); // for development logging

// Routes
app.use("/api/user/", userRoutes);
app.use("/api/chat/", chatRoutes);

// MongoDB connection & server start
mongoose
  .connect(process.env.MONGODB_URI as string)
  .then(() => {
    app.listen(process.env.PORT || 5000, () => {
      console.log(
        `Server started on port ${process.env.PORT || 5000} and MongoDB is connected`
      );
    });
  })
  .catch((err: Error) => {
    console.error("MongoDB connection error:", err);
  });
