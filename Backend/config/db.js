import net from "net";
import mongoose from "mongoose";

let listenersRegistered = false;

/**
 * Registers connection lifecycle listeners once for runtime visibility.
 */
function registerConnectionListeners() {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on("error", (err) => {
    console.error(`MongoDB runtime error: ${err.message}`);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
  });

  mongoose.connection.on("reconnected", () => {
    console.log("MongoDB reconnected");
  });
}

/**
 * Connects Mongoose to MongoDB using MONGO_URL with full TLS verification.
 */
const Databaseconnect = async () => {
  const mongoUri = process.env.MONGO_URL;
  if (!mongoUri) {
    throw new Error("MONGO_URL environment variable is not set");
  }

  // Give dual-stack Happy Eyeballs enough time on NAT64/mobile networks before falling back
  if (
    typeof net.setDefaultAutoSelectFamilyAttemptTimeout === "function" &&
    typeof net.getDefaultAutoSelectFamilyAttemptTimeout === "function" &&
    net.getDefaultAutoSelectFamilyAttemptTimeout() < 1500
  ) {
    net.setDefaultAutoSelectFamilyAttemptTimeout(1500);
  }

  registerConnectionListeners();

  try {
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    console.log(
      `Database connected successfully (${mongoose.connection.host}/${mongoose.connection.name})`,
    );
  } catch (error) {
    const isTlsAlert80 = /tlsv1 alert internal error|alert number 80/i.test(
      error?.message || "",
    );
    if (isTlsAlert80) {
      console.error(
        "MongoDB TLS handshake failed (alert 80). Verify your current IP/IPv6 is allowed in MongoDB Atlas Network Access.",
      );
    }
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

export default Databaseconnect;
