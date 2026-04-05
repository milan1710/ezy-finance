import mongoose from "mongoose";
import { getMongoDbUri } from "@/lib/config";

const shouldLogMongo = process.env.MONGODB_DEBUG === "true";

function logMongo(...args) {
  if (shouldLogMongo) {
    console.log(...args);
  }
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  const mongoUri = getMongoDbUri();
  logMongo("Attempting MongoDB connection...");

  try {
    if (cached.conn) {
      logMongo("Reusing existing database connection");
      return cached.conn;
    }

    if (!cached.promise) {
      cached.promise = mongoose
        .connect(mongoUri, {
          dbName: "ezy_finance",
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
