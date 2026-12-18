import UserDatabase from "../model/user.js";
import jwt from "jsonwebtoken";
import { getAuthCookieOptions } from "../utils/authCookie.js";
import { verifyFirebaseIdToken } from "../utils/verifyFirebaseToken.js";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const GoogleAuth = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;
    const idToken = req.body?.idToken || bearerToken;

    if (!idToken) {
      return res.status(401).json({
        message: "Firebase ID token is required",
        success: false,
      });
    }

    const decodedFirebase = await verifyFirebaseIdToken(idToken);
    const email = decodedFirebase.email;
    const name = decodedFirebase.name || email.split("@")[0];
    const avatar = decodedFirebase.picture || "";

    let user = await UserDatabase.findOne({ email });
    let message;

    if (!user) {
      user = await UserDatabase.create({ name, email, avatar });
      message = "User Created Successfully";
    } else {
      if (name !== user.name || (avatar && avatar !== user.avatar)) {
        user.name = name;
        if (avatar) user.avatar = avatar;
        await user.save();
      }
      message = "User Already Exists";
    }

    const token = jwt.sign({ userid: user._id }, process.env.SECRET_KEY, {
      expiresIn: "7d",
    });

    res.cookie("token", token, getAuthCookieOptions(SEVEN_DAYS_MS));

    return res.status(200).json({ message, success: true, sabdata: user });
  } catch (error) {
    return res.status(401).json({
      message: `Failed to Auth: ${error.message}`,
      success: false,
    });
  }
};

export const Logout = async (req, res) => {
  try {
    res.clearCookie("token", getAuthCookieOptions());

    return res.status(200).json({
      message: "Logged out successfully",
      success: true,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Logout failed",
      success: false,
    });
  }
};
