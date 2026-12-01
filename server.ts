import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import crypto from 'node:crypto';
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
- Art: Use of English, Government, Literature in English, CRS, IRS, Economics, Biology, Marketing
- Commercial: Use of English, Government, Commerce, Accounting, Marketing, Biology
- Science: Use of English, Physics, Mathematics, Biology, Chemistry, Geography
- General (Universal): Use of English, General Knowledge, Nigerian History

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

  // Cached live education news feed (Google News Education, Punch Education, Vanguard Education, JAMB & Admission updates)
  let newsCache: { timestamp: number; items: Array<Record<string, string>> } | null = null;
  const NEWS_CACHE_TTL_MS = 15 * 60 * 1000;

  const cleanXmlText = (raw: string): string =>
    raw
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;|&rsquo;|&lsquo;/g, "'")
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const extractTag = (block: string, tag: string): string => {
    const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
    return m ? cleanXmlText(m[1]) : '';
  };

  const toSafeExternalUrl = (url: string): string | null => {
    try {
      const parsed = new URL(url.trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString();
      }
      return null;
    } catch {
      return null;
    }
  };

  const classifyEducationNews = (title: string, summary: string) => {
    const text = `${title} ${summary}`.toLowerCase();
    if (text.includes('jamb') || text.includes('utme') || text.includes('caps') || text.includes('cut-off')) {
      return 'jamb_meeting';
    }
    if (text.includes('waec') || text.includes('neco') || text.includes('syllabus') || text.includes('ssce')) {
      return 'waec_syllabus';
    }
    if (text.includes('unilag') || text.includes('lasu') || text.includes('yabatech') || text.includes('oou') || text.includes('admission') || text.includes('university')) {
      return 'institution_news';
    }
    return 'fg_education_news';
  };

  const EDU_FEEDS = [
    {
      name: 'Google News · JAMB & Admissions',
      url: 'https://news.google.com/rss/search?q=JAMB+OR+UTME+OR+UNILAG+OR+LASU+OR+Nigeria+admission+when:14d&hl=en-NG&gl=NG&ceid=NG:en',
    },
    {
      name: 'Google News · WAEC, NELFUND & FG Education',
      url: 'https://news.google.com/rss/search?q=Nigeria+education+OR+WAEC+OR+NELFUND+OR+NUC+when:14d&hl=en-NG&gl=NG&ceid=NG:en',
    },
    {
      name: 'Punch Education',
      url: 'https://punchng.com/topics/education/feed/',
    },
    {
      name: 'Vanguard Education',
      url: 'https://www.vanguardngr.com/category/education/feed/',
    },
  ];

  const FALLBACK_EXTERNAL_EDU_NEWS = [
    {
      id: 'ext-jamb-portal',
      category: 'jamb_meeting',
      title: 'JAMB Official Updates, Policy Meeting & CAPS Admission Status',
      summary: 'Visit the official Joint Admissions and Matriculation Board portal for live UTME cut-off directives, CAPS admission checks, and accredited CBT announcements.',
      institution: 'JAMB Nigeria Official Portal',
      eventDate: 'Live Portal',
      sourceUrl: 'https://www.jamb.gov.ng/',
      publishedBy: 'JAMB Updates',
    },
    {
      id: 'ext-punch-edu',
      category: 'fg_education_news',
      title: 'Punch Nigeria — Education, Universities, WAEC & Polytechnics Coverage',
      summary: 'Read verified Nigerian education reports covering federal education reforms, university senates, ASUU/NASU briefings, and national exam timetables.',
      institution: 'Punch Newspapers · Education Desk',
      eventDate: 'Live Section',
      sourceUrl: 'https://punchng.com/topics/education/',
      publishedBy: 'Punch Education',
    },
    {
      id: 'ext-vanguard-edu',
      category: 'institution_news',
      title: 'Vanguard Nigeria — Tertiary Admissions, Cut-Offs & Scholarship Watch',
      summary: 'Follow live admission circulars across UNILAG, LASU, OOU, YABATECH, and Nigerian federal/state universities directly on Vanguard Education.',
      institution: 'Vanguard News · Education',
      eventDate: 'Live Section',
      sourceUrl: 'https://www.vanguardngr.com/category/education/',
      publishedBy: 'Vanguard Education',
    },
    {
      id: 'ext-gnews-edu',
      category: 'institution_news',
      title: 'Google News — Live Nigerian University Admission & JAMB Stream',
      summary: 'Browse real-time aggregated Nigerian education news stories, Post-UTME announcements, and WAEC updates across verified publishers.',
      institution: 'Google News · Nigeria Education',
      eventDate: 'Real-Time Stream',
      sourceUrl: 'https://news.google.com/search?q=Nigeria+JAMB+university+admission+education&hl=en-NG&gl=NG&ceid=NG:en',
      publishedBy: 'Google News Education',
    },
  ];

  app.get('/api/education-news', async (_req, res) => {
    try {
      if (newsCache && Date.now() - newsCache.timestamp < NEWS_CACHE_TTL_MS) {
        res.json({ items: newsCache.items, cached: true });
        return;
      }

      const feedResults = await Promise.allSettled(
        EDU_FEEDS.map(async (feed) => {
          const ctrl = new AbortController();
          const timer = setTimeout(() => ctrl.abort(), 5500);
          try {
            const resp = await fetch(feed.url, {
              signal: ctrl.signal,
              headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SIFL-EduPortal/1.0)' },
            });
            if (!resp.ok) return [];
            const xml = await resp.text();
            const items: Array<Record<string, string>> = [];
            const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
            for (const block of itemMatches.slice(0, 7)) {
              const title = extractTag(block, 'title');
              const rawLink = extractTag(block, 'link');
              const safeUrl = toSafeExternalUrl(rawLink);
              if (!title || !safeUrl) continue;
              const desc = extractTag(block, 'description') || `Open original report from ${feed.name}.`;
              const pubDateRaw = extractTag(block, 'pubDate');
              const sourceTag = extractTag(block, 'source') || feed.name;
              const parsedDate = pubDateRaw ? new Date(pubDateRaw) : null;
              const eventDate =
                parsedDate && !Number.isNaN(parsedDate.getTime())
                  ? parsedDate.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
                  : 'Recent Update';
              const itemHash = crypto
                .createHash('sha256')
                .update(`${safeUrl}|${title}`)
                .digest('hex')
                .slice(0, 16);
              items.push({
                id: `rss_${itemHash}`,
                category: classifyEducationNews(title, desc),
                title,
                summary: desc.length > 260 ? `${desc.slice(0, 257)}...` : desc,
                institution: sourceTag,
                eventDate,
                sourceUrl: safeUrl,
                publishedBy: sourceTag,
              });
            }
            return items;
          } finally {
            clearTimeout(timer);
          }
        })
      );

      const merged: Array<Record<string, string>> = [];
      const seenTitles = new Set<string>();
      const seenIds = new Set<string>();
      for (const r of feedResults) {
        if (r.status === 'fulfilled') {
          for (const item of r.value) {
            const norm = item.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 60);
            if (!norm || seenTitles.has(norm) || seenIds.has(item.id)) continue;
            seenTitles.add(norm);
            seenIds.add(item.id);
            merged.push(item);
          }
        }
      }

      const finalItems = merged.length >= 4 ? merged.slice(0, 18) : [...merged, ...FALLBACK_EXTERNAL_EDU_NEWS];
      newsCache = { timestamp: Date.now(), items: finalItems };
      res.json({ items: finalItems, cached: false });
    } catch {
      res.json({ items: FALLBACK_EXTERNAL_EDU_NEWS, cached: false });
    }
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
