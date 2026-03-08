import { requireRole } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Plus, Users, QrCode, GraduationCap } from "lucide-react"
import Link from "next/link"

export default async function StudentsPage() {
  const user = await requireRole(['center_admin', 'super_admin'])
  const supabase = await createClient()

  const { data: students } = await supabase
    .from('students')
    .select('*')
    .eq('center_id', user.center_id!)
    .eq('active', true)
    .order('full_name')

  const gradeColors: Record<string, string> = {
    "9th Grade": "bg-blue-500/10 text-blue-400 border-blue-500/20",
    "10th Grade": "bg-violet-500/10 text-violet-400 border-violet-500/20",
    "11th Grade": "bg-purple-500/10 text-purple-400 border-purple-500/20",
    "12th Grade": "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Students</h1>
          <p className="text-muted-foreground text-sm mt-1">{students?.length ?? 0} active students</p>
        </div>
        <Button asChild>
          <Link href="/center/students/new">
            <Plus size={16} className="mr-1.5" />
            Add Student
          </Link>
        </Button>
      </div>

      {!students || students.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <Users size={24} className="text-muted-foreground" />
          </div>
          <h3 className="font-semibold mb-1">No students yet</h3>
          <p className="text-muted-foreground text-sm mb-4">Add your first student to get started</p>
          <Button asChild size="sm">
            <Link href="/center/students/new"><Plus size={14} className="mr-1.5" />Add Student</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.map((student) => (
            <Link key={student.id} href={`/center/students/${student.id}`}>
              <Card className="hover:border-primary/30 transition-all duration-200 hover:shadow-lg hover:shadow-primary/5 cursor-pointer group">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500/20 to-indigo-500/20 border border-primary/20 flex items-center justify-center">
                      <span className="font-bold text-primary text-sm">
                        {student.full_name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <Badge variant="outline" className={`text-xs ${gradeColors[student.grade] ?? 'bg-muted text-muted-foreground'}`}>
                      {student.grade}
                    </Badge>
                  </div>

                  <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">{student.full_name}</h3>
                  <p className="text-xs text-muted-foreground mb-3">{student.parent_email}</p>

                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {student.subjects.slice(0, 3).map((subject: string) => (
                      <Badge key={subject} variant="secondary" className="text-xs">
                        {subject}
                      </Badge>
                    ))}
                    {student.subjects.length > 3 && (
                      <Badge variant="secondary" className="text-xs">+{student.subjects.length - 3}</Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <QrCode size={12} />
                      <span>QR Card</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <GraduationCap size={12} />
                      <span>{student.subjects.length} subject{student.subjects.length !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
