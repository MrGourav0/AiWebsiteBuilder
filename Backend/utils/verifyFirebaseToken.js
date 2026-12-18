import crypto from "crypto";
import jwt from "jsonwebtoken";

const FIREBASE_JWK_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

let cachedKeys = null;
let cacheExpiresAt = 0;

/**
 * Fetches and caches Google's public JWKs for Firebase ID token verification.
 */
async function getFirebasePublicKeys(forceRefresh = false) {
  if (!forceRefresh && cachedKeys && Date.now() < cacheExpiresAt) {
    return cachedKeys;
  }

  const response = await fetch(FIREBASE_JWK_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch Firebase JWKs (${response.status})`);
  }

  const cacheControl = response.headers.get("cache-control") || "";
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;

  const { keys } = await response.json();
  if (!Array.isArray(keys) || keys.length === 0) {
    throw new Error("Invalid Firebase JWK response");
  }

  cachedKeys = new Map(keys.map((key) => [key.kid, key]));
  cacheExpiresAt = Date.now() + maxAgeMs;
  return cachedKeys;
}

/**
 * Verifies a Firebase Auth ID token using Google's public JWKs and project claims.
 * @param {string} idToken - Firebase ID token from client auth.
 * @returns {Promise<object>} Verified token payload containing uid and email.
 */
export async function verifyFirebaseIdToken(idToken) {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new Error("FIREBASE_PROJECT_ID is not configured");
  }

  const decodedComplete = jwt.decode(idToken, { complete: true });
  const kid = decodedComplete?.header?.kid;
  if (!kid) {
    throw new Error("Missing key ID in Firebase token header");
  }

  let keys = await getFirebasePublicKeys(false);
  let jwk = keys.get(kid);
  if (!jwk) {
    keys = await getFirebasePublicKeys(true);
    jwk = keys.get(kid);
  }
  if (!jwk) {
    throw new Error("Matching Firebase public key not found");
  }

  const publicKey = crypto.createPublicKey({ key: jwk, format: "jwk" });
  const payload = jwt.verify(idToken, publicKey, {
    algorithms: ["RS256"],
    audience: projectId,
    issuer: `https://securetoken.google.com/${projectId}`,
  });

  if (!payload.sub || !payload.email) {
    throw new Error("Firebase token missing required subject or email claim");
  }

  return payload;
}
