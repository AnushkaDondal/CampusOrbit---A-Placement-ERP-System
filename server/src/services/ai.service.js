import { GoogleGenAI } from '@google/genai';

export class AIService {
  constructor(apiKey) {
    if (!apiKey) {
      this.enabled = false;
      console.warn('GEMINI_API_KEY not set — AI features disabled');
      return;
    }
    this.enabled = true;
    this.ai = new GoogleGenAI({ apiKey });
  }

  async rankCandidates(drive, applicants) {
    if (!this.enabled) throw new Error('AI service not configured');

    const prompt = this._buildPrompt(drive, applicants);

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'object',
          properties: {
            candidates: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  studentId: { type: 'string' },
                  score: { type: 'number' },
                  reasoning: { type: 'string' },
                  missingSkills: { type: 'array', items: { type: 'string' } },
                },
                required: ['studentId', 'score', 'reasoning', 'missingSkills'],
              },
            },
          },
          required: ['candidates'],
        },
        temperature: 0.3,
      },
    });

    const parsed = JSON.parse(response.text);

    return parsed.candidates.map(c => ({
      studentId: c.studentId,
      score: Math.min(100, Math.max(0, Number(c.score) || 0)),
      reasoning: c.reasoning || '',
      missingSkills: Array.isArray(c.missingSkills) ? c.missingSkills : [],
    })).sort((a, b) => b.score - a.score);
  }

  _buildPrompt(drive, applicants) {
    const jobInfo = {
      title: drive.title,
      description: drive.description || '',
      skillsRequired: drive.skillsRequired || [],
      eligibility: drive.eligibility,
      roles: drive.roles?.map(r => ({ title: r.title, package: r.package })) || [],
    };

    const candidateList = applicants.map(app => {
      const student = app.studentId;
      const cgpa = student.profile?.yearWiseCgpa;
      const values = cgpa
        ? [cgpa.firstYear, cgpa.secondYear, cgpa.thirdYear, cgpa.finalFirstSem].filter(Boolean)
        : [];
      const avgCgpa = values.length > 0
        ? values.reduce((sum, v) => sum + v, 0) / values.length
        : 0;

      return {
        studentId: student._id.toString(),
        name: student.name,
        branch: student.profile?.branch || '',
        skills: student.profile?.skills || [],
        cgpa: Math.round(avgCgpa * 100) / 100,
        achievements: student.profile?.achievements || '',
        additionalNotes: app.additionalNotes || '',
      };
    });

    return `You are an AI placement coordinator. Rank these candidates for a job.

## Job Details
${JSON.stringify(jobInfo, null, 2)}

## Candidates
${JSON.stringify(candidateList, null, 2)}

## Instructions
For each candidate, calculate a match score (0-100) based on:
1. Skills overlap with required skills (highest weight, 40%)
2. CGPA relative to eligibility requirements (20%)
3. Branch relevance (15%)
4. Achievements and additional notes relevance (25%)

Sort by score descending. Include ALL candidates.`;
  }
}
