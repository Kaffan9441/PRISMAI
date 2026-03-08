import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Heading,
  Hr,
  Row,
  Column,
} from '@react-email/components'
import { HomeworkProblem } from '@/types'

interface SessionSummaryEmailProps {
  centerName: string
  parentName: string | null
  studentName: string
  sessionDate: string
  subjects: string[]
  comment: string
  homeworkProblems?: HomeworkProblem[]
  classGrades?: Record<string, string>
  hasUpcomingTest?: boolean
  upcomingTests?: string | null
}

export function SessionSummaryEmail({
  centerName,
  parentName,
  studentName,
  sessionDate,
  subjects,
  comment,
  homeworkProblems = [],
  classGrades = {},
  hasUpcomingTest = false,
  upcomingTests,
}: SessionSummaryEmailProps) {
  const greeting = parentName ? `Hi ${parentName},` : 'Hi there,'

  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: '#0a0a0f', margin: '0', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <Container style={{ maxWidth: '600px', margin: '40px auto', padding: '0 20px' }}>

          {/* Header */}
          <Section style={{
            background: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
            borderRadius: '16px',
            padding: '32px',
            marginBottom: '24px',
            textAlign: 'center',
          }}>
            <Text style={{ color: '#c4b5fd', fontSize: '12px', margin: '0 0 8px', letterSpacing: '2px', textTransform: 'uppercase' }}>
              {centerName}
            </Text>
            <Heading style={{ color: '#ffffff', fontSize: '28px', margin: '0 0 8px' }}>
              Session Summary
            </Heading>
            <Text style={{ color: '#c4b5fd', fontSize: '14px', margin: '0' }}>
              {studentName} &middot; {sessionDate}
            </Text>
          </Section>

          {/* Main card */}
          <Section style={{ backgroundColor: '#111118', borderRadius: '16px', padding: '32px', marginBottom: '16px', border: '1px solid #2a2a40' }}>
            <Text style={{ color: '#a0a0c0', fontSize: '14px', margin: '0 0 16px' }}>{greeting}</Text>

            {/* Subjects */}
            <Section style={{ marginBottom: '20px' }}>
              {subjects.map(subject => (
                <Text key={subject} style={{
                  display: 'inline-block',
                  backgroundColor: '#1a1a2e',
                  color: '#a78bfa',
                  border: '1px solid #4c1d95',
                  borderRadius: '20px',
                  padding: '4px 12px',
                  fontSize: '12px',
                  margin: '0 4px 4px 0',
                }}>
                  {subject}
                </Text>
              ))}
            </Section>

            {/* Session comment */}
            <Text style={{ color: '#e0e0f0', fontSize: '15px', lineHeight: '1.7', whiteSpace: 'pre-line', margin: '0 0 16px' }}>
              {comment}
            </Text>
          </Section>

          {/* Upcoming test warning */}
          {hasUpcomingTest && upcomingTests && (
            <Section style={{ backgroundColor: '#1c1500', borderRadius: '12px', padding: '16px 20px', marginBottom: '16px', border: '1px solid #78350f' }}>
              <Text style={{ color: '#fbbf24', fontSize: '13px', margin: '0', fontWeight: '600' }}>
                ⚠️ Upcoming Test
              </Text>
              <Text style={{ color: '#fde68a', fontSize: '13px', margin: '4px 0 0' }}>
                {upcomingTests}
              </Text>
            </Section>
          )}

          {/* Class grades */}
          {Object.keys(classGrades).length > 0 && (
            <Section style={{ backgroundColor: '#0f1a2e', borderRadius: '12px', padding: '20px', marginBottom: '16px', border: '1px solid #1e3a5f' }}>
              <Text style={{ color: '#93c5fd', fontSize: '13px', fontWeight: '600', margin: '0 0 12px' }}>
                Current Class Grades (Student Self-Report)
              </Text>
              <Row>
                {Object.entries(classGrades).map(([subj, grade]) => (
                  <Column key={subj} style={{ paddingRight: '12px' }}>
                    <Text style={{ color: '#60a5fa', fontSize: '12px', margin: '0' }}>{subj}</Text>
                    <Text style={{ color: '#bfdbfe', fontSize: '20px', fontWeight: 'bold', margin: '2px 0 0' }}>{grade}</Text>
                  </Column>
                ))}
              </Row>
            </Section>
          )}

          {/* Homework / practice problems */}
          {homeworkProblems.length > 0 && (
            <Section style={{ backgroundColor: '#0a1a0f', borderRadius: '12px', padding: '24px', marginBottom: '16px', border: '1px solid #14532d' }}>
              <Text style={{ color: '#4ade80', fontSize: '14px', fontWeight: '600', margin: '0 0 16px' }}>
                📚 Practice Problems
              </Text>
              {homeworkProblems.map((problem, i) => (
                <Section key={i} style={{ marginBottom: '16px', paddingBottom: '16px', borderBottom: i < homeworkProblems.length - 1 ? '1px solid #14532d' : 'none' }}>
                  <Text style={{ color: '#86efac', fontSize: '11px', margin: '0 0 4px', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    {problem.subject} · {problem.difficulty}
                  </Text>
                  <Text style={{ color: '#dcfce7', fontSize: '14px', margin: '0 0 6px' }}>
                    {i + 1}. {problem.question}
                  </Text>
                  {problem.hint && (
                    <Text style={{ color: '#4ade80', fontSize: '12px', margin: '0', fontStyle: 'italic' }}>
                      💡 Hint: {problem.hint}
                    </Text>
                  )}
                </Section>
              ))}
            </Section>
          )}

          {/* Footer */}
          <Hr style={{ borderColor: '#2a2a40', margin: '24px 0' }} />
          <Text style={{ color: '#6b6b8a', fontSize: '12px', textAlign: 'center', margin: '0' }}>
            This email was sent by {centerName} via PRISM.
            <br />
            Questions? Reply directly to this email.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}
