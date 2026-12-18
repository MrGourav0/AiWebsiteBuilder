import jwt from "jsonwebtoken";
import UserDatabase from "../model/user.js";
import { getAuthCookieOptions } from "../utils/authCookie.js";

export const isAuthenticated = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;
    const token = req.cookies?.token || bearerToken;

    if (!token) {
      return res.status(401).json({
        message: "Please login first",
        success: false,
      });
    }

    const decoded = jwt.verify(token, process.env.SECRET_KEY);
    const user = await UserDatabase.findById(decoded.userid);

    if (!user) {
      res.clearCookie("token", getAuthCookieOptions());
      return res.status(401).json({
        message: "User not found",
        success: false,
      });
    }

    req.user = user;
    next();
  } catch (error) {
    res.clearCookie("token", getAuthCookieOptions());
    const message =
      error.name === "TokenExpiredError"
        ? "Session expired, please login again"
        : "Invalid or expired token";
    return res.status(401).json({
      message,
      success: false,
    });
  }
};
