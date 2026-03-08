import { GoogleGenerativeAI } from '@google/generative-ai'
import { HomeworkProblem } from '@/types'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' })

export async function generateSessionComment(params: {
  studentName: string
  grade: string
  subjects: string[]
  sessionDate: string
  rawNotes: string
  managerContext?: string
}): Promise<string> {
  const { studentName, grade, subjects, sessionDate, rawNotes, managerContext } = params

  const prompt = `You are a professional academic tutor writing a parent-facing session summary for a tutoring center.

STUDENT: ${studentName}, ${grade}
SUBJECTS COVERED: ${subjects.join(', ')}
DATE: ${sessionDate}

TUTOR'S RAW NOTES:
${rawNotes}

${managerContext ? `ADDITIONAL CONTEXT FROM MANAGER:\n${managerContext}\n` : ''}

Write a professional, warm session summary for the parent following these guidelines:
- Open with a greeting referencing the student by first name and the subjects worked on
- Be specific about what was covered (topics, concepts, skills practiced)
- If the student struggled with anything, document it professionally — this protects the center ("We identified that [student] is experiencing difficulty with X, which is why we focused additional attention there")
- Highlight any wins or progress made
- End with encouragement and mention what to focus on next or upcoming
- Keep it to 2-3 paragraphs, professional but warm
- Do NOT fabricate any details not present in the tutor's notes
- Do NOT use hollow phrases like "great job" without specifics

Return only the session summary text, no extra formatting or labels.`

  const result = await model.generateContent(prompt)
  return result.response.text()
}

export async function generateHomeworkProblems(params: {
  grade: string
  subjects: string[]
  topics: string
  count: number
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed'
}): Promise<HomeworkProblem[]> {
  const { grade, subjects, topics, count, difficulty } = params

  const prompt = `Generate ${count} practice problems for a ${grade} student.
Subjects: ${subjects.join(', ')}
Topics covered: ${topics}
Difficulty: ${difficulty}

Return a JSON array with exactly ${count} objects. Each object must have:
{
  "subject": "subject name",
  "question": "the full practice problem text",
  "difficulty": "easy|medium|hard",
  "hint": "a helpful hint (optional, can be empty string)"
}

Make problems realistic and similar to what appears on actual school tests.
For Math: include the full equation or word problem.
For English: include a passage or prompt if needed.
For Science: reference real concepts and vocabulary.

Return ONLY valid JSON array, no markdown, no extra text.`

  const result = await model.generateContent(prompt)
  const text = result.response.text().trim()

  // Strip markdown code blocks if present
  const clean = text.replace(/^```json?\n?/, '').replace(/\n?```$/, '')

  try {
    return JSON.parse(clean) as HomeworkProblem[]
  } catch {
    // Fallback: return empty array if parsing fails
    return []
  }
}
