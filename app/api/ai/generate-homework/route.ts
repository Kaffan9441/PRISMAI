import { NextRequest, NextResponse } from 'next/server'
import { generateHomeworkProblems } from '@/lib/gemini'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { grade, subjects, topics, count = 4, difficulty = 'mixed' } = body

  if (!grade || !subjects || subjects.length === 0) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const problems = await generateHomeworkProblems({ grade, subjects, topics: topics ?? subjects.join(', '), count, difficulty })

  return NextResponse.json({ problems })
}
