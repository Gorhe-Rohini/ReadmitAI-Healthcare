"use strict";

const mongoose = require("mongoose");
const { Sequelize } = require("sequelize");

// ---------------------------------------------------------------------------
// MongoDB
// ---------------------------------------------------------------------------

/**
 * Connect to MongoDB using the MONGO_URI environment variable.
 * Retries once after 3 s on initial failure.
 */
async function connectMongo() {
  const uri = process.env.MONGO_URI || "mongodb://localhost:27017/readmission_db";

  const options = {
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
  };

  try {
    await mongoose.connect(uri, options);
    console.log(`[MongoDB] Connected: ${uri}`);
  } catch (err) {
    console.warn(`[MongoDB] Initial connection failed: ${err.message}`);
    console.warn("[MongoDB] Retrying in 3 s …");
    await new Promise((r) => setTimeout(r, 3000));
    try {
      await mongoose.connect(uri, options);
      console.log(`[MongoDB] Reconnected: ${uri}`);
    } catch (retryErr) {
      console.error(`[MongoDB] Could not connect: ${retryErr.message}`);
      // Do not throw — app can still serve static predictions without DB
    }
  }

  mongoose.connection.on("disconnected", () =>
    console.warn("[MongoDB] Disconnected from database.")
  );
  mongoose.connection.on("error", (err) =>
    console.error("[MongoDB] Connection error:", err.message)
  );
}

// ---------------------------------------------------------------------------
// MySQL via Sequelize
// ---------------------------------------------------------------------------

const sequelize = new Sequelize(
  process.env.MYSQL_DATABASE || "readmission_db",
  process.env.MYSQL_USER || "root",
  process.env.MYSQL_PASSWORD || "password",
  {
    host: process.env.MYSQL_HOST || "localhost",
    port: Number(process.env.MYSQL_PORT) || 3306,
    dialect: "mysql",
    logging: false,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      timestamps: true,
      underscored: true,
    },
  }
);

module.exports = { connectMongo, sequelize };
