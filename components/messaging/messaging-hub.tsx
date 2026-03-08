"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { Send, Hash, MessageCircle, ChevronLeft, Menu } from "lucide-react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { formatDistanceToNow } from "date-fns"
import { Channel, Message, User } from "@/types"

interface MessagingHubProps {
  currentUser: User
  initialChannels: Channel[]
  initialTeamMembers: User[]
}

export function MessagingHub({ currentUser, initialChannels, initialTeamMembers }: MessagingHubProps) {
  const supabase = createClient()
  const [channels] = useState<Channel[]>(initialChannels)
  const [teamMembers] = useState<User[]>(initialTeamMembers)
  const [activeChannelId, setActiveChannelId] = useState<string | null>(initialChannels[0]?.id ?? null)
  const [activeDmUserId, setActiveDmUserId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const activeChannel = channels.find(c => c.id === activeChannelId)
  const activeDmUser = teamMembers.find(u => u.id === activeDmUserId)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const loadMessages = useCallback(async () => {
    setLoading(true)
    let query

    if (activeChannelId) {
      query = supabase
        .from('messages')
        .select('*, sender:users(id, full_name, email, role)')
        .eq('channel_id', activeChannelId)
        .order('created_at', { ascending: true })
        .limit(100)
    } else if (activeDmUserId) {
      query = supabase
        .from('messages')
        .select('*, sender:users(id, full_name, email, role)')
        .is('channel_id', null)
        .or(`sender_id.eq.${currentUser.id},recipient_id.eq.${currentUser.id}`)
        .or(`sender_id.eq.${activeDmUserId},recipient_id.eq.${activeDmUserId}`)
        .order('created_at', { ascending: true })
        .limit(100)
    } else {
      setLoading(false)
      return
    }

    const { data } = await query
    setMessages((data as unknown as Message[]) ?? [])
    setLoading(false)
  }, [activeChannelId, activeDmUserId, currentUser.id, supabase])

  // Load messages on channel change
  useEffect(() => {
    loadMessages()
  }, [loadMessages])

  // Scroll on new messages
  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  // Supabase Realtime subscription
  useEffect(() => {
    if (!currentUser.center_id) return

    const channel = supabase
      .channel(`messages-center-${currentUser.center_id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `center_id=eq.${currentUser.center_id}`,
      }, (payload) => {
        const newMsg = payload.new as Message
        // Only add if it belongs to current view
        if (activeChannelId && newMsg.channel_id === activeChannelId) {
          setMessages(prev => [...prev, newMsg])
        } else if (activeDmUserId && !newMsg.channel_id &&
          ((newMsg.sender_id === currentUser.id && newMsg.recipient_id === activeDmUserId) ||
           (newMsg.sender_id === activeDmUserId && newMsg.recipient_id === currentUser.id))) {
          setMessages(prev => [...prev, newMsg])
        }
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [activeChannelId, activeDmUserId, currentUser.id, currentUser.center_id, supabase])

  const sendMessage = async () => {
    if (!newMessage.trim()) return
    const canPost = activeChannelId
      ? !activeChannel?.is_announcement || currentUser.role !== 'tutor'
      : true

    if (!canPost) {
      toast.error("Only managers can post in #announcements")
      return
    }

    const { error } = await supabase.from('messages').insert({
      center_id: currentUser.center_id!,
      channel_id: activeChannelId ?? null,
      recipient_id: activeDmUserId ?? null,
      sender_id: currentUser.id,
      content: newMessage.trim(),
    })

    if (error) {
      toast.error("Failed to send message")
      return
    }

    setNewMessage("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const selectChannel = (channelId: string) => {
    setActiveChannelId(channelId)
    setActiveDmUserId(null)
    setSidebarOpen(false)
  }

  const selectDm = (userId: string) => {
    setActiveDmUserId(userId)
    setActiveChannelId(null)
    setSidebarOpen(false)
  }

  const Sidebar = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <div className="font-semibold text-sm">{currentUser.full_name ?? 'Team'}</div>
        <div className="text-xs text-muted-foreground">Team workspace</div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2">Channels</div>
          {channels.map(channel => (
            <button
              key={channel.id}
              onClick={() => selectChannel(channel.id)}
              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors text-left ${
                activeChannelId === channel.id
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              <Hash size={14} />
              <span>{channel.name}</span>
              {channel.is_announcement && (
                <Badge variant="outline" className="text-xs ml-auto py-0 px-1">📢</Badge>
              )}
            </button>
          ))}
        </div>

        <Separator className="mx-3" />

        <div className="p-3">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-2">Direct Messages</div>
          {teamMembers
            .filter(m => m.id !== currentUser.id)
            .map(member => (
              <button
                key={member.id}
                onClick={() => selectDm(member.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors text-left ${
                  activeDmUserId === member.id
                    ? 'bg-primary/15 text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Avatar className="w-5 h-5">
                  <AvatarFallback className="text-[10px] bg-primary/20 text-primary">
                    {(member.full_name ?? member.email).charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate">{member.full_name ?? member.email}</span>
                <span className="text-xs text-muted-foreground/60 ml-auto">{member.role === 'center_admin' ? '👑' : ''}</span>
              </button>
            ))}
        </div>
      </ScrollArea>
    </div>
  )

  const isAnnouncementChannel = activeChannel?.is_announcement
  const canPost = !isAnnouncementChannel || currentUser.role !== 'tutor'

  return (
    <div className="flex h-[calc(100vh-5rem)] rounded-xl border border-border overflow-hidden bg-card">
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-col w-64 border-r border-border bg-card">
        <Sidebar />
      </div>

      {/* Mobile sidebar */}
      <div className="md:hidden">
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" className="p-0 w-64">
            <Sidebar />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col">
        {/* Chat header */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSidebarOpen(true)}>
            <Menu size={18} />
          </Button>
          <div className="flex items-center gap-2">
            {activeChannelId ? (
              <Hash size={16} className="text-muted-foreground" />
            ) : (
              <MessageCircle size={16} className="text-muted-foreground" />
            )}
            <span className="font-semibold">
              {activeChannelId ? activeChannel?.name : activeDmUser?.full_name ?? 'Direct Message'}
            </span>
          </div>
          {isAnnouncementChannel && (
            <Badge variant="outline" className="text-xs ml-auto text-muted-foreground">Announcements only</Badge>
          )}
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 p-4">
          {loading ? (
            <div className="flex items-center justify-center h-full text-muted-foreground">Loading...</div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
              <MessageCircle size={32} className="mb-3 opacity-40" />
              <p className="text-sm">No messages yet. Say something!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message, i) => {
                const sender = (message as unknown as Record<string, unknown>).sender as Record<string, string> | undefined
                const senderName = sender?.full_name ?? sender?.email ?? 'Unknown'
                const isOwn = message.sender_id === currentUser.id
                const showHeader = i === 0 || messages[i - 1].sender_id !== message.sender_id

                return (
                  <div key={message.id} className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}>
                    {showHeader && !isOwn && (
                      <Avatar className="w-8 h-8 flex-shrink-0 mt-1">
                        <AvatarFallback className="text-xs bg-primary/20 text-primary">
                          {senderName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    {!showHeader && !isOwn && <div className="w-8" />}

                    <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
                      {showHeader && (
                        <div className={`flex items-center gap-2 mb-1 ${isOwn ? 'flex-row-reverse' : ''}`}>
                          <span className="text-xs font-medium">{isOwn ? 'You' : senderName}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(message.created_at), { addSuffix: true })}
                          </span>
                        </div>
                      )}
                      <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        isOwn
                          ? 'bg-primary text-primary-foreground rounded-tr-sm'
                          : 'bg-muted rounded-tl-sm'
                      }`}>
                        {message.content}
                      </div>
                    </div>
                  </div>
                )
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>

        {/* Message input */}
        <div className="p-4 border-t border-border">
          {canPost ? (
            <div className="flex gap-2">
              <Input
                placeholder={`Message ${activeChannelId ? '#' + activeChannel?.name : activeDmUser?.full_name ?? ''}...`}
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1"
              />
              <Button size="icon" onClick={sendMessage} disabled={!newMessage.trim()}>
                <Send size={16} />
              </Button>
            </div>
          ) : (
            <div className="text-center text-sm text-muted-foreground py-2">
              Only managers can post in #announcements
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
