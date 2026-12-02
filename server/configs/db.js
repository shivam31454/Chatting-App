const mongoose = require("mongoose")

// FUNCTION FOR CONNECTING TO MONGO-DB
const connectDB = async () => {
    try {
      if (!process.env.MONGO_URL) {
        throw new Error("MONGO_URL is not defined in environment variables");
      }
      const conn = await mongoose.connect(process.env.MONGO_URL);
      console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
      console.error("MongoDB connection error:", error.message);
      if (!process.env.MONGO_URL) {
        process.exit(1);
      }
      console.log("Retrying MongoDB connection in 5 seconds...");
      setTimeout(connectDB, 5000);
    }
  }
  
module.exports = connectDB