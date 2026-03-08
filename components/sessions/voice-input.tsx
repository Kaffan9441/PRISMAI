"use client"

import { useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Mic, MicOff } from "lucide-react"
import { toast } from "sonner"

interface VoiceInputProps {
  onTranscript: (text: string) => void
}

export function VoiceInput({ onTranscript }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false)
  const [isSupported] = useState(() =>
    typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
  )
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null)

  const startListening = useCallback(() => {
    if (!isSupported) {
      toast.error("Voice input is not supported in this browser. Try Chrome.")
      return
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new SR()
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'
    let finalTranscript = ''

    recognition.onresult = (event: { resultIndex: number; results: Record<number, { isFinal: boolean; 0: { transcript: string } }>; }) => {
      for (let i = event.resultIndex; i < Object.keys(event.results).length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' '
        }
      }
      if (finalTranscript) {
        onTranscript(finalTranscript)
        finalTranscript = ''
      }
    }

    recognition.onerror = (event: { error: string }) => {
      if (event.error !== 'no-speech') {
        toast.error(`Voice input error: ${event.error}`)
      }
      setIsListening(false)
    }

    recognition.onend = () => setIsListening(false)
    recognition.start()
    recognitionRef.current = recognition
    setIsListening(true)
    toast.success("Listening... speak your session notes")
  }, [isSupported, onTranscript])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    setIsListening(false)
  }, [])

  if (!isSupported) {
    return (
      <Button type="button" variant="outline" size="sm" disabled className="text-muted-foreground">
        <MicOff size={14} className="mr-1.5" />
        Voice not supported
      </Button>
    )
  }

  return (
    <Button
      type="button"
      variant={isListening ? "destructive" : "outline"}
      size="sm"
      onClick={isListening ? stopListening : startListening}
    >
      {isListening ? (
        <><div className="w-2 h-2 rounded-full bg-red-500 mr-2 animate-pulse" />Stop Recording</>
      ) : (
        <><Mic size={14} className="mr-1.5" />Voice Input</>
      )}
    </Button>
  )
}
