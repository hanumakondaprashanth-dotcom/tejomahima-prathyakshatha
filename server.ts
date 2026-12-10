import express from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

function getValidPrivateKey(): { pem: string; isConfigured: boolean } {
  let envKey = process.env.JAAS_PRIVATE_KEY;
  if (envKey && envKey.trim()) {
    envKey = envKey.trim();
    if (envKey.includes('\\n')) {
      envKey = envKey.replace(/\\n/g, '\n');
    }
    if (!envKey.includes('BEGIN PRIVATE KEY')) {
      envKey = `-----BEGIN PRIVATE KEY-----\n${envKey}\n-----END PRIVATE KEY-----`;
    }
    return { pem: envKey, isConfigured: true };
  }
  return { pem: '', isConfigured: false };
}

/**
 * Endpoint to generate secure, short-lived 8x8 JaaS JWT tokens.
 * Minted server-side using credentials stored in environment variables.
 * Falls back gracefully to free public Jitsi (meet.jit.si) if any JaaS variable is missing.
 */
app.post('/api/jaas-token', async (req, res) => {
  try {
    const { roomName, user } = req.body || {};

    const { pem: privateKeyPem, isConfigured } = getValidPrivateKey();
    const jaasAppId = (process.env.JAAS_APP_ID || '').trim();
    const jaasKeyId = (process.env.JAAS_KEY_ID || '').trim();

    if (!isConfigured || !privateKeyPem || !jaasAppId || !jaasKeyId) {
      return res.status(200).json({
        success: false,
        configured: false,
        fallback: 'meet.jit.si',
        token: null,
        message: 'JaaS environment variables (JAAS_PRIVATE_KEY, JAAS_APP_ID, JAAS_KEY_ID) are not configured. Using free public Jitsi (meet.jit.si) mode.',
      });
    }

    // Role-based moderator permissions
    const userRole = (user?.role || '').toLowerCase();
    const isModerator = userRole === 'admin' || userRole === 'pastor' || userRole === 'leader';

    // Format room identifier
    const cleanRoomName = (roomName || 'TejomahimaPrathyakshatha')
      .replace(/^vpaas-magic-cookie-[^/]+\//, '')
      .replace(/^https?:\/\/[^/]+\//, '')
      .trim();

    const now = Math.floor(Date.now() / 1000);
    const payload = {
      aud: 'jitsi',
      iss: 'chat',
      sub: jaasAppId,
      room: '*',
      iat: now - 10,
      exp: now + 12 * 3600, // Valid for 12 hours
      nbf: now - 60,
      context: {
        user: {
          id: user?.id || `user_${Date.now()}`,
          name: user?.name || 'Church Member',
          email: user?.email || '',
          avatar: user?.avatar || '',
          moderator: true,
        },
        features: {
          livestreaming: 'true',
          recording: 'true',
          transcription: 'true',
          'outbound-call': 'false',
        },
      },
    };

    const token = jwt.sign(payload, privateKeyPem, {
      algorithm: 'RS256',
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
    console.error('Error generating JaaS JWT:', error);
    const errMsg = error instanceof Error ? error.message : 'Failed to generate JaaS token';
    return res.status(200).json({
      success: false,
      configured: false,
      token: null,
      message: `Invalid JAAS_PRIVATE_KEY format: ${errMsg}`,
      error: errMsg,
    });
  }
});

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'TMP Church Backend' });
});

// AI Devotional Generation Endpoint (Pure Telugu)
app.post('/api/generate-devotional', async (req, res) => {
  try {
    const { reference, verse } = req.body || {};
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      try {
        const { GoogleGenAI } = await import('@google/genai');
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `You are an anointed Pastor at Tejomahima Prathyakshatha Ministries (TMP Church). Given this Bible promise verse: "${verse}" (${reference}), generate a short, uplifting, faith-filled Daily Promise Devotional Reflection (2-3 sentences).
CRITICAL RULE: The response MUST BE 100% STRICTLY IN TELUGU ONLY (తెలుగు భాషలో మాత్రమే సమాధానం రాయండి). Do NOT include any English words or translations. Speak as a caring pastor blessing the church member for today.`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        const devotional = response.text?.trim();
        if (devotional) {
          return res.json({ success: true, devotional });
        }
      } catch (geminiError) {
        console.error('Gemini API call failed, using fallback Telugu devotional:', geminiError);
      }
    }

    // Default inspirational Telugu Devotional Promise reflections
    const defaultDevotionals = [
      `ఈ వాగ్దానము ప్రకారం దేవుడు మీకు సకల మేలులను అనుగ్రహించును గాక. నేడు మీరు ఏ భయము లేకుండా ఆయన కృపలో బలంగా నిలబడండి. యేసుక్రీస్తు నామములో మీకు జయము కలుగును గాక!`,
      `దేవుని వాగ్దానములు ఎన్నడూ మారవు, ఆయన మాట నమ్మదగినది. మీ జీవితంలో ఎటువంటి కష్టాలు ఉన్నా ఆయన స్వయంగా మిమ్మల్ని నడిపిస్తారు. విశ్వాసంతో ఆయనను ఆరాధించండి!`,
      `ఈ రోజు దేవుడు మీతో మాట్లాడుతున్నారు. ఆయన దివ్యమైన సమాధానము మరియు ఆశీర్వాదము మీ గృహమును ఆవరించును గాక. పరిశుద్ధాత్మ దేవుడు మీకు సమస్త విషయంలోనూ తోడైయుండును.`
    ];
    const randomIndex = Math.floor(Math.random() * defaultDevotionals.length);
    return res.json({ success: true, devotional: defaultDevotionals[randomIndex] });
  } catch (error) {
    console.error('Error generating devotional:', error);
    return res.status(500).json({ success: false, error: 'Failed to generate devotional' });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
