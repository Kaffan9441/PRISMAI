import { NextRequest, NextResponse } from 'next/server'
import { generateSessionComment } from '@/lib/gemini'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  // Verify authenticated user
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { studentName, grade, subjects, sessionDate, rawNotes, managerContext } = body

  if (!rawNotes || !studentName) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const comment = await generateSessionComment({
    studentName,
    grade,
    subjects,
    sessionDate,
    rawNotes,
    managerContext,
  })

  return NextResponse.json({ comment })
}
