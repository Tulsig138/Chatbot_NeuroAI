import { Request, Response, NextFunction } from "express";
import User from "../models/user-model.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Build prompt string from user + assistant chat history.
 */
const buildPromptFromChats = (
  chats: { role: string; content: string }[],
  newMessage: string
) => {
  const systemInstruction = "System: You are a helpful conversational assistant.";
  const history = chats
    .map((c) => {
      if (c.role === "user") return `User: ${c.content}`;
      if (c.role === "assistant") return `Assistant: ${c.content}`;
      return `${c.role}: ${c.content}`;
    })
    .join("\n");
  return [systemInstruction, history, `User: ${newMessage}`, "Assistant:"]
    .filter(Boolean)
    .join("\n\n");
};

/**
 * Generate chatbot reply using Gemini API
 */
export const generateChatCompletion = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== "string") {
      return res.status(400).json({ message: "Invalid message body" });
    }

    const user = await User.findById(res.locals.jwtData.id);
    if (!user) {
      return res
        .status(401)
        .json({ message: "User not registered / token malfunctioned" });
    }

    // Build prompt
    const chatsForPrompt = user.chats.map((c) => ({
      role: c.role,
      content: c.content,
    }));
    const prompt = buildPromptFromChats(chatsForPrompt, message);
    console.log("✅ Prompt being sent to Gemini:", prompt);

    // Save user message
    user.chats.push({ role: "user", content: message });

    // Gemini API setup
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
    });

    // Call Gemini
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const assistantText = response.text();

    console.log("✅ Gemini response:", assistantText);

    // Save assistant reply
    user.chats.push({ role: "assistant", content: assistantText });
    await user.save();

    return res.status(200).json({ chats: user.chats });
  } catch (error: any) {
    console.error("❌ Error in generateChatCompletion:", error.message || error);
    return res.status(500).json({ message: error.message });
  }
};

/**
 * Get all chats for the logged-in user
 */
export const getAllChats = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = await User.findById(res.locals.jwtData.id);
    if (!user)
      return res.status(401).json({
        message: "ERROR",
        cause: "User doesn't exist or token malfunctioned",
      });

    if (user._id.toString() !== res.locals.jwtData.id) {
      return res
        .status(401)
        .json({ message: "ERROR", cause: "Permissions didn't match" });
    }
    return res.status(200).json({ message: "OK", chats: user.chats });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ message: "ERROR", cause: err.message });
  }
};

/**
 * Delete all chats for the logged-in user
 */
export const deleteAllChats = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = await User.findById(res.locals.jwtData.id);
    if (!user)
      return res.status(401).json({
        message: "ERROR",
        cause: "User doesn't exist or token malfunctioned",
      });

    if (user._id.toString() !== res.locals.jwtData.id) {
      return res
        .status(401)
        .json({ message: "ERROR", cause: "Permissions didn't match" });
    }

    user.chats = [];
    await user.save();
    return res.status(200).json({ message: "OK", chats: user.chats });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ message: "ERROR", cause: err.message });
  }
};
