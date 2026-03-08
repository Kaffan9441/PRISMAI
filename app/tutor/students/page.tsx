import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { GraduationCap, BookOpen, PenLine } from "lucide-react"
import Link from "next/link"

export default async function TutorStudentsPage() {
  const user = await requireRole(['tutor', 'center_admin', 'super_admin'])
  const supabase = await createClient()

  const { data: assignments } = await supabase
    .from('tutor_students')
    .select('students(id, full_name, grade, subjects, parent_email, active)')
    .eq('tutor_id', user.id)

  const students = (assignments ?? [])
    .map(a => a.students as unknown as Record<string, unknown>)
    .filter(Boolean)

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Students</h1>
        <p className="text-muted-foreground text-sm mt-1">{students.length} students assigned to you</p>
      </div>

      {students.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <GraduationCap size={40} className="mx-auto mb-3 opacity-30" />
          <div className="text-sm">No students assigned yet. Contact your center admin.</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {students.map((student) => (
            <Card key={student.id as string} className="hover:border-primary/20 transition-colors">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-semibold">{student.full_name as string}</div>
                    <div className="text-sm text-muted-foreground flex items-center gap-1 mt-0.5">
                      <GraduationCap size={12} />
                      {student.grade as string}
                    </div>
                  </div>
                  {!student.active && (
                    <Badge variant="outline" className="text-xs text-muted-foreground">Inactive</Badge>
                  )}
                </div>

                {(student.subjects as string[]).length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {(student.subjects as string[]).map((s) => (
                      <Badge key={s} variant="secondary" className="text-xs">
                        <BookOpen size={10} className="mr-1" />{s}
                      </Badge>
                    ))}
                  </div>
                )}

                <Button asChild size="sm" className="w-full" variant="outline">
                  <Link href={`/tutor/sessions/new?student=${student.id as string}`}>
                    <PenLine size={14} className="mr-1.5" />
                    Log Session
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
