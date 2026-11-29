import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_KNOWLEDGE_BASE = `
SENATORS INTEGRATED FIRM LIMITED (SIFL) — "...Assured Success"
Primary Admin: Babajide Kingsley Emkay (kingsleydeesilver@gmail.com)
Primary Phone & WhatsApp: 07012385438 (https://wa.me/2347012385438)
Secondary Phone: 08169194039
Community WhatsApp Group: https://chat.whatsapp.com/LEZVPKQT7kyAiVv4MFhtgX

SIFL DEPARTMENTS & SUBJECTS:
- Science: Physics, Chemistry, Biology, Mathematics (+ Use of English)
- Art: Government, Literature in English, CRS, Economics (+ Use of English)
- Commercial: Commerce, Financial Accounting, Economics, Mathematics (+ Use of English)
- General: Use of English & Innovation Hub

NIGERIAN ADMISSION BENCHMARKS (GUIDANCE):
1. UNILAG (University of Lagos):
   - Minimum JAMB UTME eligibility: 200+.
   - Screening uses 50% UTME + 30% Post-UTME + 20% O'Level (5 relevant credits in one sitting).
   - Medicine & Surgery / Law / Computer Science / Accounting typically require 70%+ aggregate (aim for 260-310+ UTME).
2. LASU (Lagos State University):
   - Minimum JAMB UTME eligibility: 195+.
   - Screening points combine UTME (50%) and O'Level grades (50%), with Lagos indigene verification for state quota where applicable.
   - Competitive courses (Medicine, Law, Nursing, Mass Comm, CS) require high 5-credit O'Level A1/B2/B3 + 230-280+ UTME.
3. YABATECH (Yaba College of Technology):
   - Minimum JAMB UTME eligibility: 150+ for ND programmes.
   - Strong focus on O'Level credits (Math & English mandatory) + Post-UTME screening score. Popular for Engineering, Architecture, Art & Design, Business Admin, and Mass Comm.
4. OOU (Olabisi Onabanjo University):
   - Minimum JAMB UTME eligibility: 160-180+ depending on faculty.
   - Conducts Post-UTME screening; strong track record in Law, Pharmacy, Medicine, Social & Management Sciences, and Agriculture.

SIFL SERVICES:
1. Admission Guidance & Processing for UNILAG, LASU, YABATECH, OOU.
2. Affordable Laptops & Mobile Gadgets Sales (WhatsApp checkout).
3. Verified Hostel Booking & Management near campuses.
4. On-campus & Out-campus JAMB/WAEC/NECO/Post-UTME Tutorials.
5. Free CBT Practice & Locked Full Mock Exams (requires Dept Access Code from Primary Admin).
6. Admission Documents Plug (JAMB CAPS, O'Level upload, Birth Certificate, Local Govt ID, Screening Clearance).
7. Mentorship, Guidance & Innovation Lab Project Showcase.
`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'sifl-platform' });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const { message, history = [], knowledgeBase = [] } = req.body as {
        message?: string;
        history?: Array<{ role: 'user' | 'model'; text: string }>;
        knowledgeBase?: Array<{ institution?: string; topic?: string; content?: string }>;
      };

      if (!message || typeof message !== 'string') {
        res.status(400).json({ error: 'Message is required.' });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error: 'Admission assistant is unavailable until GEMINI_API_KEY is configured in Settings > Secrets.',
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const dynamicKbText = Array.isArray(knowledgeBase) && knowledgeBase.length > 0
        ? knowledgeBase
            .map((item) => `[${item.institution || 'SIFL'} - ${item.topic || 'Info'}]: ${item.content || ''}`)
            .join('\n')
        : '';

      const systemInstruction = `You are the official SIFL Admission & Academic Advisor for Senators Integrated Firm Limited (SIFL) in Nigeria.
Answer concisely, accurately, and practically for Nigerian students and parents.
Use the verified knowledge base below for UNILAG, LASU, YABATECH, OOU cut-off marks, O'Level & JAMB CAPS requirements, and SIFL services.
Always mention relevant SIFL contact numbers (07012385438 or 08169194039) when users ask to book admission consultation, buy gadgets, book hostels, or request a Mock Access Code.

${DEFAULT_KNOWLEDGE_BASE}
${dynamicKbText ? `\nLIVE FIRESTORE KNOWLEDGE BASE:\n${dynamicKbText}` : ''}`;

      const conversationPrompt = [
        ...history.slice(-6).map((h) => `${h.role === 'user' ? 'Student' : 'SIFL Advisor'}: ${h.text}`),
        `Student: ${message}`,
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: conversationPrompt,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text?.trim() || 'Please reach SIFL Admissions Desk on 07012385438 or 08169194039 for direct guidance.';
      res.json({ reply });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unable to reach admission assistant.';
      console.error('Gemini API error:', errorMsg);
      res.status(500).json({ error: errorMsg });
    }
  });

  app.post('/api/notify-email', async (req, res) => {
    try {
      const { to, subject, html } = req.body as { to?: string; subject?: string; html?: string };
      if (!to || !subject) {
        res.status(400).json({ error: 'Recipient and subject are required.' });
        return;
      }

      const host = process.env.SMTP_HOST;
      const user = process.env.SMTP_USER;
      const pass = process.env.SMTP_PASS;

      if (!host || !user || !pass) {
        res.json({ ok: true, delivered: false, mode: 'firestore-realtime-only' });
        return;
      }

      const transporter = nodemailer.createTransport({
        host,
        port: Number(process.env.SMTP_PORT || 587),
        secure: false,
        auth: { user, pass },
      });

      await transporter.sendMail({
        from: `"Senators Integrated Firm Limited (SIFL)" <${user}>`,
        to,
        subject,
        html: html || `<p>${subject}</p>`,
      });

      res.json({ ok: true, delivered: true, mode: 'smtp' });
    } catch (err) {
      console.error('Email dispatch error:', err);
      res.json({ ok: true, delivered: false, mode: 'firestore-realtime-fallback' });
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port =
    process.env.NODE_ENV === 'production'
      ? Number(process.env.PORT) || 3000
      : 3000;
  httpServer.listen(port, '0.0.0.0', () => {
    console.log(`SIFL Platform server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
