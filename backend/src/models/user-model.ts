// backend/models/user-model.ts
import mongoose, { Schema, Document } from "mongoose";

/**
 * Chat message type
 */
export interface IChat {
  role: "user" | "assistant" | "system";
  content: string;
}

/**
 * User type
 */
export interface IUser extends Document {
  name: string;   // ✅ Added
  email: string;
  password: string;
  chats: IChat[];
}

/**
 * Chat Schema
 */
const chatSchema = new Schema<IChat>(
  {
    role: { type: String, required: true, enum: ["user", "assistant", "system"] },
    content: { type: String, required: true },
  },
  { _id: false } // prevent extra _id for each chat
);

/**
 * User Schema
 */
const userSchema = new Schema<IUser>({
  name: { type: String, required: true },   // ✅ Added
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  chats: { type: [chatSchema], default: [] },
});

export default mongoose.model<IUser>("User", userSchema);
