// filepath: s:\Satyam\Desktop\My College AI\Server\src\config\db.js
import mongoose from "mongoose";
import dotenv from "dotenv"

dotenv.config();

const connectDB = async () => {
  try {
    const connectInstance = await mongoose.connect(process.env.MONGODB_URI, {
      // useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(
      `✅ MongoDB Connected — DB Host: ${connectInstance.connection.host}`
    );
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    process.exit(1);
  }
};

export default connectDB;