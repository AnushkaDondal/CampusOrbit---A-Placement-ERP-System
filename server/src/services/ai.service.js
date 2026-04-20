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

  async analyzeSkillGap(studentProfile, targetDrives) {
    if (!this.enabled) throw new Error('AI service not configured');

    const prompt = `You are a career advisor analyzing a student's skill gap for placement readiness.

## Student Profile
- Branch: ${studentProfile.branch || 'Not specified'}
- Skills: ${(studentProfile.skills || []).join(', ') || 'None listed'}
- CGPA: ${studentProfile.avgCgpa || 'N/A'}
- Projects: ${(studentProfile.projects || []).map(p => `${p.title} (${(p.techStack || []).join(', ')})`).join('; ') || 'None'}
- Achievements: ${studentProfile.achievements || 'None'}

## Target Job Roles (from active drives)
${targetDrives.map(d => `- ${d.title}: requires ${(d.skillsRequired || []).join(', ')}`).join('\n') || 'No active drives available'}

## Instructions
Analyze the gap between the student's current skills and what the job market demands. Provide:
1. An overall readiness score (0-100)
2. Skills the student already has that are in demand
3. Critical missing skills they should learn
4. Recommended learning path (specific courses/technologies)
5. Quick wins - skills they can learn in under 2 weeks`;

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'object',
          properties: {
            readinessScore: { type: 'number' },
            strongSkills: { type: 'array', items: { type: 'string' } },
            missingSkills: { type: 'array', items: { type: 'object', properties: {
              skill: { type: 'string' },
              importance: { type: 'string' },
              reason: { type: 'string' },
            }, required: ['skill', 'importance', 'reason'] } },
            learningPath: { type: 'array', items: { type: 'object', properties: {
              skill: { type: 'string' },
              resource: { type: 'string' },
              timeEstimate: { type: 'string' },
            }, required: ['skill', 'resource', 'timeEstimate'] } },
            quickWins: { type: 'array', items: { type: 'string' } },
            summary: { type: 'string' },
          },
          required: ['readinessScore', 'strongSkills', 'missingSkills', 'learningPath', 'quickWins', 'summary'],
        },
        temperature: 0.4,
      },
    });

    return JSON.parse(response.text);
  }

  async scoreResume(studentProfile) {
    if (!this.enabled) throw new Error('AI service not configured');

    const prompt = `You are a professional resume reviewer for placement season at an engineering college.

## Student Profile
- Name: ${studentProfile.name}
- Branch: ${studentProfile.branch || 'Not specified'}
- Skills: ${(studentProfile.skills || []).join(', ') || 'None listed'}
- CGPA: ${studentProfile.avgCgpa || 'N/A'}
- 10th: ${studentProfile.tenthPercentage || 'N/A'}%, 12th: ${studentProfile.twelfthPercentage || 'N/A'}%
- Projects: ${(studentProfile.projects || []).map(p => `${p.title}: ${p.description || ''} (${(p.techStack || []).join(', ')})`).join('; ') || 'None'}
- Achievements: ${studentProfile.achievements || 'None'}
- LinkedIn: ${studentProfile.linkedIn ? 'Present' : 'Missing'}
- GitHub: ${studentProfile.github ? 'Present' : 'Missing'}

## Instructions
Score this resume/profile on a scale of 0-100 and provide specific, actionable improvements. Be honest and specific.`;

    const response = await this.ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'object',
          properties: {
            confidenceScore: { type: 'number' },
            strengths: { type: 'array', items: { type: 'string' } },
            weaknesses: { type: 'array', items: { type: 'string' } },
            improvements: { type: 'array', items: { type: 'object', properties: {
              area: { type: 'string' },
              suggestion: { type: 'string' },
              impact: { type: 'string' },
            }, required: ['area', 'suggestion', 'impact'] } },
            overallFeedback: { type: 'string' },
          },
          required: ['confidenceScore', 'strengths', 'weaknesses', 'improvements', 'overallFeedback'],
        },
        temperature: 0.4,
      },
    });

    return JSON.parse(response.text);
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
