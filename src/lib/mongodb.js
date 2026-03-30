import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
const shouldLogMongo = process.env.MONGODB_DEBUG === "true";

function logMongo(...args) {
  if (shouldLogMongo) {
    console.log(...args);
  }
}

if (!MONGODB_URI) {
  console.error("MONGODB_URI is not defined in .env.local");
  throw new Error("Please define MONGODB_URI in .env.local");
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  logMongo("Attempting MongoDB connection...");

  try {
    if (cached.conn) {
      logMongo("Reusing existing database connection");
      return cached.conn;
    }

    if (!cached.promise) {
      cached.promise = mongoose
        .connect(MONGODB_URI, {
          dbName: "ezy_news",
          serverSelectionTimeoutMS: 5000,
          socketTimeoutMS: 45000,
        })
        .then((instance) => {
          logMongo("Successfully connected to MongoDB");
          return instance;
        })
        .catch((error) => {
          console.error("MongoDB connection error:", error);
          throw error;
        });
    }

    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    console.error("Fatal MongoDB connection error:", error);
    throw error;
  }
}

mongoose.connection.on("error", (error) => {
  console.error("Mongoose connection error:", error);
});

mongoose.connection.on("connected", () => {
  logMongo("Mongoose connected");
});

mongoose.connection.on("reconnected", () => {
  logMongo("Mongoose reconnected");
});

mongoose.connection.on("disconnected", () => {
  logMongo("Mongoose disconnected");
});

export default connectDB;
