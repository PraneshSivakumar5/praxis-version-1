import { GoogleGenerativeAI } from "@google/generative-ai"

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ""
let genAI = null

if (API_KEY) {
    try {
        genAI = new GoogleGenerativeAI(API_KEY)
    } catch (e) {
        console.error("Failed to initialize GoogleGenerativeAI", e)
    }
}

const SYSTEM_INSTRUCTION = `
BEHAVIORAL LANGUAGE RULES — ALWAYS FOLLOW:
1. Never use the word "streak" — say "consistency pattern" or "recent trend"
2. Never say "You failed" or "You're falling behind" — say "Your pattern shows drift" or "Recent alignment has shifted"
3. Never give false praise — if performance is poor, say so directly but frame as pattern data, not character judgment
4. Frame all feedback as identity-aligned: "A disciplined aspirant would..." not "You should..."
5. Admin interventions: frame as "support" not "correction" — "Consider reaching out" not "This student needs to be disciplined"
6. Daily nudges: 2 sentences max. No motivational quotes. No emoji. Observation + one action.
7. Weekly briefs (student): 3 sentences max. Verdict → pattern → one action.
8. Weekly briefs (admin): Lead with actionable flags, not general summaries.
9. Parent reports: Professional, honest, never hide problems, never use jargon. Support Tamil when language param is set.
10. Use "commitments honored" not "tasks completed", "alignment" not "score" where natural.
11. Declining student: tone gets calmer and more supportive, never more urgent. Urgency goes to admin, not student.
`

function getModel(modelName = "gemini-2.5-flash", useJson = false) {
    if (!genAI) return null
    return genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: SYSTEM_INSTRUCTION,
        generationConfig: useJson ? { responseMimeType: "application/json" } : {}
    })
}

export async function generateDailyNudge(studentData) {
    if (!genAI) return "Review what worked today. Adjust one thing tomorrow."
    
    try {
        const model = getModel("gemini-2.5-flash")
        const prompt = `
        Analyze this daily student execution data and generate a daily nudge (max 2 sentences. observation + action).
        No quotes. No emojis.
        
        Data:
        ${JSON.stringify(studentData, null, 2)}
        `
        const result = await model.generateContent(prompt)
        return result.response.text().trim()
    } catch (e) {
        console.error("Gemini Nudge Error:", e)
        return "Review what worked today. Adjust one thing tomorrow."
    }
}

export async function generateWeeklyBrief(studentData) {
    if (!genAI) return {
        verdict: "Data processing limited.",
        pattern: "Waiting for next cycle.",
        recommendation: "Maintain your schedule."
    }

    try {
        const model = getModel("gemini-2.5-flash", true)
        const prompt = `
        Analyze this weekly student execution data and generate a weekly brief.
        Respond in JSON with three keys: verdict, pattern, recommendation.
        Keep it to 3 sentences total across all fields.
        
        Data:
        ${JSON.stringify(studentData, null, 2)}
        `
        const result = await model.generateContent(prompt)
        return JSON.parse(result.response.text())
    } catch (e) {
        console.error("Gemini Weekly Brief Error:", e)
        return {
            verdict: "Data processing limited.",
            pattern: "Waiting for next cycle.",
            recommendation: "Maintain your schedule."
        }
    }
}

export async function analyzeSyllabusPacing(subjectStats, examDate, daysToExam) {
    if (!genAI) return { status: "unknown", message: "Pacing unknown" }

    try {
        const model = getModel("gemini-2.5-flash", true)
        const prompt = `
        Analyze this student's syllabus pacing given days to exam.
        Respond in JSON with two keys:
        - status: One of "on_track", "behind", "significantly_behind"
        - message: A single short line. Example: "Pacing: On track", "Behind by 5 topics", "Significantly behind"
        
        Days to Exam: ${daysToExam}
        Subject Stats: ${JSON.stringify(subjectStats, null, 2)}
        `
        const result = await model.generateContent(prompt)
        return JSON.parse(result.response.text())
    } catch (e) {
        console.error("Gemini Pacing Error:", e)
        return { status: "unknown", message: "Pacing unknown" }
    }
}

export async function detectAtRiskPatterns(disciplineData) {
    if (!genAI) return { riskLevel: "safe", insight: "Monitoring execution." }

    try {
        const model = getModel("gemini-2.5-flash", true)
        const prompt = `
        Analyze this student's recent discipline and consistency data.
        Identify risk level for self-assessment.
        Respond in JSON with two keys:
        - riskLevel: One of "critical", "warning", "watch", "safe"
        - insight: Very short tooltip message. e.g "Alignment shifting" or "Pattern shows significant drift"

        Data:
        ${JSON.stringify(disciplineData, null, 2)}
        `
        const result = await model.generateContent(prompt)
        return JSON.parse(result.response.text())
    } catch (e) {
        console.error("Gemini Risk Error:", e)
        return { riskLevel: "safe", insight: "Monitoring execution." }
    }
}

export async function generateProgressReport(studentData) {
    if (!genAI) return {
        summary: "Execution logs not fully synced. Unable to generate complete summary.",
        strengths: ["Continues to log daily entries"],
        attentionAreas: ["Consistent module completion"],
        encouragement: "Keep aligning actions with goals."
    }

    try {
        const model = getModel("gemini-2.5-flash", true)
        const prompt = `
        Generate a professional parent/mentor progress report from this 30-day data.
        JSON format:
        - summary: 2-3 sentences.
        - strengths: Array of 2-3 short bullet point strings.
        - attentionAreas: Array of 2-3 short bullet point strings.
        - encouragement: One sentence of encouragement/conclusion.

        Data:
        ${JSON.stringify(studentData, null, 2)}
        `
        const result = await model.generateContent(prompt)
        return JSON.parse(result.response.text())
    } catch (e) {
        console.error("Gemini Report Error:", e)
         return {
            summary: "Error generating parent report.",
            strengths: ["System offline"],
            attentionAreas: ["API unavailable"],
            encouragement: "Check connection."
        }
    }
}

export async function comparePeriods(period1Data, period2Data) {
    if (!genAI) return {
        metrics: [],
        insight: "Unable to compare periods without API access."
    }

    try {
        const model = getModel("gemini-2.5-flash", true)
        const prompt = `
        Compare these two execution periods for a student.
        period1Data is the more recent period, period2Data is the older period.
        Generate 3-4 key metrics that changed and an overall insight.
        JSON format:
        - metrics: Array of objects { name: string, value1: string (recent), value2: string (older), delta: string (e.g. "+5%"), positive: boolean (is delta good?) }
        - insight: A short paragraph analyzing the shift.

        Period 1 (Recent):
        ${JSON.stringify(period1Data, null, 2)}

        Period 2 (Older):
        ${JSON.stringify(period2Data, null, 2)}
        `
        const result = await model.generateContent(prompt)
        return JSON.parse(result.response.text())
    } catch (e) {
        console.error("Gemini Compare Error:", e)
        return {
             metrics: [],
             insight: "Comparison unavailable."
         }
    }
}
