"use client"

import { useEffect, useRef, useState } from "react"
import QRCode from "qrcode"
import { Button } from "@/components/ui/button"
import { Download, QrCode } from "lucide-react"

interface QRDisplayProps {
  token: string
  studentName: string
}

export function QRDisplay({ token, studentName }: QRDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [dataUrl, setDataUrl] = useState<string>("")

  const appUrl = typeof window !== 'undefined' ? window.location.origin : ''
  const checkinUrl = `${appUrl}/checkin/${token}`

  useEffect(() => {
    if (!canvasRef.current) return
    QRCode.toCanvas(canvasRef.current, checkinUrl, {
      width: 200,
      margin: 2,
      color: {
        dark: '#ffffff',
        light: '#0a0a0f',
      },
    })
    QRCode.toDataURL(checkinUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    }).then(setDataUrl)
  }, [checkinUrl])

  const handleDownload = () => {
    const link = document.createElement('a')
    link.download = `qr-${studentName.toLowerCase().replace(/\s+/g, '-')}.png`
    link.href = dataUrl
    link.click()
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="p-4 rounded-2xl bg-background border border-border">
        <canvas ref={canvasRef} className="rounded-lg" />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium">{studentName}</p>
        <p className="text-xs text-muted-foreground mt-0.5">Student Check-in QR Code</p>
      </div>
      <Button variant="outline" size="sm" onClick={handleDownload} disabled={!dataUrl}>
        <Download size={14} className="mr-1.5" />
        Download PNG
      </Button>
      <div className="text-xs text-muted-foreground text-center max-w-[200px] break-all">
        <QrCode size={12} className="inline mr-1" />
        {checkinUrl}
      </div>
    </div>
  )
}
