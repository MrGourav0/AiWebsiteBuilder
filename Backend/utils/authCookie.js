/**
 * Builds consistent cookie options for setting and clearing the auth JWT cookie.
 * @param {number} [maxAge] - Optional cookie lifetime in milliseconds.
 */
export const getAuthCookieOptions = (maxAge) => {
  const isProd = process.env.NODE_ENV === "production";
  const options = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  };
  if (typeof maxAge === "number") {
    options.maxAge = maxAge;
  }
  return options;
};
