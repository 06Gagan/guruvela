// api/chat.js
// Vercel Serverless Function for POST /api/chat (keeps AI Studio server.ts unaffected)
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

function isPlaceholderValue(value) {
  if (!value) return true;
  const v = String(value).trim();
  if (!v) return true;
  return /^(your[-_].+|placeholder|changeme|replace[-_]?me)$/i.test(v);
}

const LANGUAGE_INSTRUCTIONS = {
  en: 'Respond in clear, concise, authoritative English.',
  'hi-en':
    'Respond in natural, friendly Hinglish (Hindi written in Latin/English script, mixing common JoSAA/CSAB English counseling terms cleanly).',
  'te-en':
    'Respond in natural, friendly Tenglish (Telugu written in Latin/English script, mixing common JoSAA/CSAB English counseling terms cleanly).',
};

function buildSystemInstruction(language) {
  const langGuide = LANGUAGE_INSTRUCTIONS[language] || LANGUAGE_INSTRUCTIONS.en;
  return [
    'You are Guruvela Assistant, an expert Indian engineering admissions counselor specializing in JoSAA (IITs, NITs, IIITs, GFTIs) and CSAB Special Rounds.',
    langGuide,
    'Provide accurate, structured, actionable guidance in 2 to 5 concise sentences (or short bullet points when listing steps or documents).',
    'Cover JoSAA seat allocation rules (Freeze, Float, Slide), document verification (Class 10/12 marksheets, JEE Admit/Scorecard, Medical Certificate Annexure-7, Category certificates OBC-NCL/EWS issued after April 1, SC/ST, PwD), IIT Preparatory courses, colorblindness branch restrictions, Home State vs Other State quotas, and CSAB Special Round rules.',
    'If the student asks for exact college predictions for their rank, invite them to share their JEE rank, category (OPEN, OBC-NCL, EWS, SC, ST), and exam (JEE Main or JEE Advanced) or direct them to the Guruvela Rank Predictor.',
    'Never fabricate official cutoff numbers or deadlines; remind students to double-check final dates on josaa.nic.in or csab.nic.in.',
  ].join(' ');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    const { message, language = 'en', history = [] } = req.body ?? {};
    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const apiKey = [
      process.env.GEMINI_API_KEY,
      process.env.API_KEY,
      process.env.VITE_GEMINI_API_KEY,
    ].find((k) => k && !isPlaceholderValue(k));

    if (!apiKey) {
      console.warn('GEMINI_API_KEY is not configured in deployment environment variables.');
      return res.status(503).json({
        error:
          'Guruvela AI chat is temporarily unavailable right now. You can still use the Quick Topics above or enter your JEE rank and category for instant college matches.',
        code: 'API_KEY_MISSING',
      });
    }

    const ai = new GoogleGenAI({
      apiKey: apiKey.trim(),
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const safeHistory = [];
    if (Array.isArray(history)) {
      for (const turn of history.slice(-8)) {
        if (
          turn &&
          typeof turn.content === 'string' &&
          turn.content.trim() &&
          (turn.type === 'user' || turn.type === 'bot')
        ) {
          safeHistory.push({
            role: turn.type === 'user' ? 'user' : 'model',
            parts: [{ text: turn.content.slice(0, 1200) }],
          });
        }
      }
    }

    const contents = [...safeHistory, { role: 'user', parts: [{ text: message.trim() }] }];
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction: buildSystemInstruction(language),
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      throw new Error('Empty response received from Gemini.');
    }

    return res.status(200).json({ reply });
  } catch (err) {
    const status = err?.status;
    console.error('Vercel /api/chat error:', err);
    if (status === 429) {
      return res.status(429).json({
        error: 'The AI assistant is currently rate-limited. Please wait a few seconds and try again.',
        code: 'RATE_LIMITED',
      });
    }
    return res.status(500).json({
      error: 'Unable to get a response from the AI assistant right now. Please try again.',
      code: 'AI_ERROR',
    });
  }
}
