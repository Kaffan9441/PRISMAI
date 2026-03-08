import { requireAuth } from "@/lib/auth"
import { createClient } from "@/lib/supabase/server"
import { MessagingHub } from "@/components/messaging/messaging-hub"

export default async function MessagesPage() {
  const user = await requireAuth()
  const supabase = await createClient()

  const [channelsRes, membersRes] = await Promise.all([
    supabase
      .from('channels')
      .select('*')
      .eq('center_id', user.center_id!)
      .order('is_announcement', { ascending: false })
      .order('name'),
    supabase
      .from('users')
      .select('*')
      .eq('center_id', user.center_id!)
      .order('full_name'),
  ])

  const channels = channelsRes.data ?? []
  const teamMembers = membersRes.data ?? []

  return (
    <div className="h-[calc(100vh-5rem)]">
      <MessagingHub
        currentUser={user}
        initialChannels={channels}
        initialTeamMembers={teamMembers}
      />
    </div>
  )
}
