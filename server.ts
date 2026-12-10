import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  CareerGuidanceResponse,
  CareerRecommendation,
  SkillGapResponse,
  StudentProfile,
} from './src/types/career.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets.'
    ) as Error & { statusCode?: number };
    err.statusCode = 500;
    throw err;
  }

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function validateStudentProfile(body: unknown): {
  valid: boolean;
  error?: string;
  profile?: StudentProfile;
} {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  const raw = body as Record<string, unknown>;
  const educationLevel = typeof raw.educationLevel === 'string' ? raw.educationLevel.trim() : '';
  const engineeringBranch =
    typeof raw.engineeringBranch === 'string' ? raw.engineeringBranch.trim() : '';
  const interests = typeof raw.interests === 'string' ? raw.interests.trim() : '';
  const strengths = typeof raw.strengths === 'string' ? raw.strengths.trim() : '';
  const careerPreferences =
    typeof raw.careerPreferences === 'string' ? raw.careerPreferences.trim() : '';

  const technicalSkills = Array.isArray(raw.technicalSkills)
    ? raw.technicalSkills
        .filter((s): s is string => typeof s === 'string')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  if (!educationLevel) {
    return { valid: false, error: 'Please provide your education level or year of study.' };
  }
  if (!engineeringBranch) {
    return { valid: false, error: 'Please specify your engineering branch or academic major.' };
  }
  if (technicalSkills.length === 0) {
    return { valid: false, error: 'Please add at least one current technical skill.' };
  }
  if (!interests) {
    return { valid: false, error: 'Please share your academic or technical interests.' };
  }
  if (!strengths) {
    return { valid: false, error: 'Please describe your key personal or analytical strengths.' };
  }
  if (!careerPreferences) {
    return { valid: false, error: 'Please specify your career preferences.' };
  }

  return {
    valid: true,
    profile: {
      educationLevel,
      engineeringBranch,
      technicalSkills: Array.from(new Set(technicalSkills)).slice(0, 30),
      interests,
      strengths,
      careerPreferences,
    },
  };
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; statusCode?: number; message?: string };
  const rawMessage = errObj?.message || 'An unexpected error occurred while contacting Gemini.';
  const status = errObj?.statusCode || errObj?.status || 500;

  if (rawMessage.includes('API_KEY_INVALID') || status === 400 && rawMessage.toLowerCase().includes('api key')) {
    return {
      status: 400,
      message: 'The configured Gemini API key appears invalid. Please verify it in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('PERMISSION_DENIED') || status === 403) {
    return {
      status: 403,
      message: 'Permission denied by Gemini API. Please check your API key in Settings > Secrets.',
    };
  }
  if (rawMessage.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return {
      status: 429,
      message: 'Gemini API rate limit or quota reached. Please wait a moment and try again.',
    };
  }
  if (status === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      status: 502,
      message: 'The requested Gemini model was unavailable. Please try again shortly.',
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const mapped = mapGeminiError(err);
      if (mapped.status === 400 || mapped.status === 403) {
        throw err;
      }
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 400 * Math.pow(2, attempt)));
      }
    }
  }
  throw lastError;
}

const careerGuidanceSchema = {
  type: Type.OBJECT,
  properties: {
    profileSummary: {
      type: Type.STRING,
      description:
        'A concise 2-sentence synthesis of the student profile highlighting their unique combination of engineering background, technical skills, and career direction.',
    },
    recommendations: {
      type: Type.ARRAY,
      description: 'Exactly 3 most suitable career paths tailored to the student profile.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: {
            type: Type.STRING,
            description: 'Short URL-friendly slug identifier (e.g. "ml-systems-engineer").',
          },
          title: {
            type: Type.STRING,
            description: 'Clear, industry-standard career path title.',
          },
          roleCategory: {
            type: Type.STRING,
            description: 'Concise domain category such as "Software & Systems", "Data & AI", "Embedded & Hardware", or "Product & Strategy".',
          },
          summary: {
            type: Type.STRING,
            description: 'Two clear sentences explaining what professionals in this career path actually build and do day-to-day.',
          },
          matchExplanation: {
            type: Type.STRING,
            description: 'Detailed explanation referencing the student specific branch, skills, interests, strengths, and career preferences.',
          },
          keyAlignmentPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 specific reasons connecting the student inputs directly to this career.',
          },
          typicalEntryRoles: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2 to 3 realistic entry-level or internship titles for college graduates.',
          },
          growthOutlook: {
            type: Type.STRING,
            description: 'Concise 1-sentence note on long-term career trajectory and market demand.',
          },
          coreDomains: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '3 to 4 core technical or domain pillars of this career.',
          },
        },
        required: [
          'id',
          'title',
          'roleCategory',
          'summary',
          'matchExplanation',
          'keyAlignmentPoints',
          'typicalEntryRoles',
          'growthOutlook',
          'coreDomains',
        ],
      },
    },
  },
  required: ['profileSummary', 'recommendations'],
};

const skillGapSchema = {
  type: Type.OBJECT,
  properties: {
    careerTitle: {
      type: Type.STRING,
      description: 'The selected career title being analyzed.',
    },
    overallReadinessSummary: {
      type: Type.STRING,
      description: 'A grounded, encouraging 2-sentence assessment of where the student currently stands relative to industry expectations for an entry-level candidate in this career.',
    },
    skillsAlreadyHave: {
      type: Type.ARRAY,
      description: 'Skills from the student profile that directly apply or transfer well to this career.',
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          relevance: {
            type: Type.STRING,
            description: '1 concise sentence explaining how this skill is used in the target career.',
          },
        },
        required: ['skill', 'relevance'],
      },
    },
    missingSkills: {
      type: Type.ARRAY,
      description: 'Important required skills for the selected career that are absent from the student current skill list.',
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          priority: {
            type: Type.STRING,
            description: 'Must be exactly one of: High, Medium, or Foundational.',
          },
          reason: {
            type: Type.STRING,
            description: 'Why this skill is needed in day-to-day work or technical interviews for this role.',
          },
          howToStart: {
            type: Type.STRING,
            description: 'Concrete first project, topic, or practice exercise to start learning it.',
          },
        },
        required: ['skill', 'priority', 'reason', 'howToStart'],
      },
    },
    skillsToImprove: {
      type: Type.ARRAY,
      description: 'Skills the student already listed or partially has through their engineering branch that need deeper, production-level, or role-specific mastery.',
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          currentLevelNote: {
            type: Type.STRING,
            description: 'Typical college-level baseline vs what is needed.',
          },
          targetExpectation: {
            type: Type.STRING,
            description: 'What competency looks like for internships or entry-level roles.',
          },
          nextStep: {
            type: Type.STRING,
            description: 'Specific way to level up this skill.',
          },
        },
        required: ['skill', 'currentLevelNote', 'targetExpectation', 'nextStep'],
      },
    },
    learningRoadmap: {
      type: Type.ARRAY,
      description: '3 to 4 sequential, actionable steps the student can follow over the next few months.',
      items: {
        type: Type.OBJECT,
        properties: {
          phase: { type: Type.STRING, description: 'Short timeframe label such as "Weeks 1–4".' },
          focus: { type: Type.STRING, description: 'Primary theme of this phase.' },
          action: { type: Type.STRING, description: 'Concrete deliverable or study milestone.' },
        },
        required: ['phase', 'focus', 'action'],
      },
    },
  },
  required: [
    'careerTitle',
    'overallReadinessSummary',
    'skillsAlreadyHave',
    'missingSkills',
    'skillsToImprove',
    'learningRoadmap',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', hasApiKey: Boolean(process.env.GEMINI_API_KEY?.trim()) });
  });

  app.post('/api/career-guidance', async (req: Request, res: Response) => {
    const validation = validateStudentProfile(req.body);
    if (!validation.valid || !validation.profile) {
      res.status(400).json({ error: validation.error || 'Invalid student profile input.' });
      return;
    }

    const profile = validation.profile;

    try {
      const ai = getGeminiClient();
      const prompt = `Analyze the following college student's profile and recommend the 3 most suitable career paths.

Student Profile:
- Education & Year: ${profile.educationLevel}
- Engineering Branch / Major: ${profile.engineeringBranch}
- Current Technical Skills: ${profile.technicalSkills.join(', ')}
- Academic & Technical Interests: ${profile.interests}
- Personal & Analytical Strengths: ${profile.strengths}
- Career Preferences: ${profile.careerPreferences}

Requirements:
1. Return exactly 3 distinct, realistic career paths tailored to this student.
2. Explain clearly WHY each career fits their specific combination of branch, skills, interests, strengths, and career preferences.
3. Avoid generic filler; reference their actual skills and background directly.
4. Keep descriptions practical for an ambitious college student preparing for internships or entry-level roles.`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: {
            systemInstruction:
              'You are an experienced university engineering career advisor and industry mentor. Provide accurate, practical, encouraging, and personalized career guidance grounded in real industry roles.',
            responseMimeType: 'application/json',
            responseSchema: careerGuidanceSchema,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Gemini returned an empty response. Please try again.');
      }

      const parsed = JSON.parse(rawText) as CareerGuidanceResponse;
      if (!Array.isArray(parsed.recommendations) || parsed.recommendations.length === 0) {
        throw new Error('Could not parse career recommendations from AI response.');
      }

      const normalized: CareerGuidanceResponse = {
        profileSummary: parsed.profileSummary || '',
        recommendations: parsed.recommendations.slice(0, 3).map((rec, index) => ({
          id: rec.id || `career-${index + 1}`,
          title: rec.title,
          roleCategory: rec.roleCategory || 'Engineering & Tech',
          summary: rec.summary,
          matchExplanation: rec.matchExplanation,
          keyAlignmentPoints: Array.isArray(rec.keyAlignmentPoints) ? rec.keyAlignmentPoints : [],
          typicalEntryRoles: Array.isArray(rec.typicalEntryRoles) ? rec.typicalEntryRoles : [],
          growthOutlook: rec.growthOutlook || '',
          coreDomains: Array.isArray(rec.coreDomains) ? rec.coreDomains : [],
        })),
      };

      res.json(normalized);
    } catch (error) {
      console.error('Error in /api/career-guidance:', error);
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/skill-gap', async (req: Request, res: Response) => {
    const body = req.body as {
      profile?: unknown;
      selectedCareer?: Partial<CareerRecommendation>;
    };

    const validation = validateStudentProfile(body?.profile);
    if (!validation.valid || !validation.profile) {
      res.status(400).json({ error: validation.error || 'Valid student profile is required.' });
      return;
    }

    const careerTitle =
      typeof body?.selectedCareer?.title === 'string' ? body.selectedCareer.title.trim() : '';
    if (!careerTitle) {
      res.status(400).json({ error: 'Please select a recommended career path to analyze.' });
      return;
    }

    const profile = validation.profile;
    const careerSummary =
      typeof body?.selectedCareer?.summary === 'string' ? body.selectedCareer.summary.trim() : '';
    const coreDomains = Array.isArray(body?.selectedCareer?.coreDomains)
      ? body.selectedCareer.coreDomains.filter((d): d is string => typeof d === 'string').join(', ')
      : '';

    try {
      const ai = getGeminiClient();
      const prompt = `Perform a career-specific skill gap analysis comparing this college student's current capabilities with the industry requirements for "${careerTitle}".

Student Profile:
- Education & Year: ${profile.educationLevel}
- Engineering Branch / Major: ${profile.engineeringBranch}
- Current Technical Skills: ${profile.technicalSkills.join(', ')}
- Interests: ${profile.interests}
- Strengths: ${profile.strengths}
- Career Preferences: ${profile.careerPreferences}

Target Career:
- Career Path: ${careerTitle}
${careerSummary ? `- Role Overview: ${careerSummary}` : ''}
${coreDomains ? `- Core Domains: ${coreDomains}` : ''}

Requirements:
1. "skillsAlreadyHave": Identify 3 to 6 skills from the student's current technical skills (or clear foundational branch competencies) that genuinely match this target career, and explain how each applies.
2. "missingSkills": Identify 4 to 6 critical skills, tools, or concepts generally required for an entry-level candidate in "${careerTitle}" that are NOT present in the student's current skills. Assign each a priority ("High", "Medium", or "Foundational"), explain why it matters, and give a concrete starting action.
3. "skillsToImprove": Identify 3 to 5 existing or adjacent skills the student needs to deepen from academic familiarity to internship/job-ready proficiency, specifying current baseline vs target expectation and a concrete next step.
4. "learningRoadmap": Provide 3 to 4 sequential action phases to close the skill gap.`;

      const response = await withRetry(() =>
        ai.models.generateContent({
          model: GEMINI_MODEL,
          contents: prompt,
          config: {
            systemInstruction:
              'You are a technical hiring mentor and curriculum designer for engineering students. Compare student skills honestly and constructively against real entry-level industry requirements.',
            responseMimeType: 'application/json',
            responseSchema: skillGapSchema,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Gemini returned an empty skill gap analysis. Please try again.');
      }

      const parsed = JSON.parse(rawText) as SkillGapResponse;
      const normalized: SkillGapResponse = {
        careerTitle: parsed.careerTitle || careerTitle,
        overallReadinessSummary: parsed.overallReadinessSummary || '',
        skillsAlreadyHave: Array.isArray(parsed.skillsAlreadyHave) ? parsed.skillsAlreadyHave : [],
        missingSkills: Array.isArray(parsed.missingSkills)
          ? parsed.missingSkills.map((item) => ({
              ...item,
              priority:
                item.priority === 'High' || item.priority === 'Medium' || item.priority === 'Foundational'
                  ? item.priority
                  : 'Medium',
            }))
          : [],
        skillsToImprove: Array.isArray(parsed.skillsToImprove) ? parsed.skillsToImprove : [],
        learningRoadmap: Array.isArray(parsed.learningRoadmap) ? parsed.learningRoadmap : [],
      };

      res.json(normalized);
    } catch (error) {
      console.error('Error in /api/skill-gap:', error);
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CareerCompass AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
