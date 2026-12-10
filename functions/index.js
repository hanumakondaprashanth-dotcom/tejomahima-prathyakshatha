const { onRequest } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const jwt = require("jsonwebtoken");

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * Firebase Cloud Function: generateJaasToken
 * Securely mints JaaS RS256 JWT tokens using credentials
 * stored in Firebase Functions secrets or environment variables.
 * Falls back gracefully to free public Jitsi (meet.jit.si) if any variable is missing.
 */
exports.generateJaasToken = onRequest({ cors: true }, async (req, res) => {
  try {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method Not Allowed" });
    }

    // Optionally verify Firebase Auth Token if provided
    let authUser = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const idToken = authHeader.split("Bearer ")[1];
      try {
        authUser = await admin.auth().verifyIdToken(idToken);
      } catch (err) {
        console.warn("Could not verify Firebase ID token:", err);
      }
    }

    const { roomName, user } = req.body || {};

    const jaasAppId = (process.env.JAAS_APP_ID || "").trim();
    const jaasKeyId = (process.env.JAAS_KEY_ID || "").trim();
    const rawPrivateKey = (process.env.JAAS_PRIVATE_KEY || "").trim();

    if (!rawPrivateKey || !jaasAppId || !jaasKeyId) {
      return res.status(200).json({
        success: false,
        configured: false,
        fallback: "meet.jit.si",
        token: null,
        message: "JaaS environment variables (JAAS_PRIVATE_KEY, JAAS_APP_ID, JAAS_KEY_ID) are not configured. Using free public Jitsi (meet.jit.si) mode.",
      });
    }

    let privateKey = rawPrivateKey;
    if (!privateKey.includes("BEGIN PRIVATE KEY")) {
      try {
        const decoded = Buffer.from(privateKey, "base64").toString("utf8");
        if (decoded.includes("BEGIN PRIVATE KEY")) {
          privateKey = decoded;
        }
      } catch (err) {
        // Continue with raw key
      }
    }
    privateKey = privateKey.replace(/\\n/g, "\n");

    const userRole = (user?.role || authUser?.role || "").toLowerCase();
    const isModerator = userRole === "admin" || userRole === "pastor" || userRole === "leader";

    const cleanRoomName = (roomName || "TejomahimaPrathyakshatha")
      .replace(/^vpaas-magic-cookie-[^/]+\//, "")
      .replace(/^https?:\/\/[^/]+\//, "")
      .trim();

    const now = Math.floor(Date.now() / 1000);
    const payload = {
      aud: "jitsi",
      iss: "chat",
      sub: jaasAppId,
      room: cleanRoomName || "*",
      iat: now,
      exp: now + 12 * 3600,
      nbf: now - 10,
      context: {
        user: {
          id: authUser?.uid || user?.id || `usr_${Date.now()}`,
          name: authUser?.name || user?.name || "Church Member",
          email: authUser?.email || user?.email || "",
          avatar: authUser?.picture || user?.avatar || "",
          moderator: isModerator ? "true" : "false",
        },
        features: {
          livestreaming: isModerator ? "true" : "false",
          recording: isModerator ? "true" : "false",
          transcription: "true",
          "outbound-call": "false",
        },
      },
    };

    const token = jwt.sign(payload, privateKey, {
      algorithm: "RS256",
      keyid: jaasKeyId,
    });

    return res.json({
      success: true,
      configured: true,
      token,
      appId: jaasAppId,
      roomName: cleanRoomName,
      isModerator,
    });
  } catch (error) {
    console.error("Firebase Function generateJaasToken error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "Failed to generate token",
    });
  }
});
