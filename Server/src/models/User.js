import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    phoneNumber: {
      type: String,
      required: true,
      unique: true, // WhatsApp number / phone unique identifier
    },
    name: {
      type: String,
    },
    year: {
      type: Number, // e.g., 1, 2, 3, 4
    },
    sem: {
      type: Number, // e.g., 1..8
    },
    branch: {
      type: String, // optional: "CSE", "ECE", etc.
    },
    onboarded: {
      type: Boolean,
      default: false,
    },
    memory: {
      type: String, // optional: long-term memory/summary of chats
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
