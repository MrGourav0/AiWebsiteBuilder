/**
 * Builds consistent cookie options for setting and clearing the auth JWT cookie.
 * Uses cross-site secure cookies when running in production, on Render, or behind HTTPS FRONTEND_URL.
 * @param {number} [maxAge] - Optional cookie lifetime in milliseconds.
 */
export const getAuthCookieOptions = (maxAge) => {
  const isCrossSiteHttps =
    process.env.NODE_ENV === "production" ||
    Boolean(process.env.RENDER) ||
    (process.env.FRONTEND_URL || "").trim().startsWith("https://");

  const options = {
    httpOnly: true,
    secure: isCrossSiteHttps,
    sameSite: isCrossSiteHttps ? "none" : "lax",
    path: "/",
  };
  if (typeof maxAge === "number") {
    options.maxAge = maxAge;
  }
  return options;
};
