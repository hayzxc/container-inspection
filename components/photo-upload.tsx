"use client"

import { useState, useRef, type ChangeEvent } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, X, Camera } from "lucide-react"

interface PhotoUploadProps {
  label: string
  photoType: string
  photo: string | null
  onCapture: (photoType: string, photo: string | null) => void
}

export function PhotoUpload({ label, photoType, photo, onCapture }: PhotoUploadProps) {
  const [preview, setPreview] = useState<string | null>(photo)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isCamera, setIsCamera] = useState(false)

  const resizeImage = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = (event) => {
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement("canvas")
          let width = img.width
          let height = img.height
          const MAX_WIDTH = 1024
          const MAX_HEIGHT = 1024

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width
              width = MAX_WIDTH
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height
              height = MAX_HEIGHT
            }
          }

          canvas.width = width
          canvas.height = height
          const ctx = canvas.getContext("2d")
          ctx?.drawImage(img, 0, 0, width, height)
          resolve(canvas.toDataURL("image/jpeg", 0.7)) // Compress to 70% quality
        }
        img.src = event.target?.result as string
      }
      reader.readAsDataURL(file)
    })
  }

  const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const resizedImage = await resizeImage(file)
      setPreview(resizedImage)
      onCapture(photoType, resizedImage)
    }
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
      setIsCamera(true)
      // Wait for state update and ref to be available
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      }, 100)
    } catch (err) {
      console.error("Error accessing camera:", err)
      alert("Could not access camera")
    }
  }

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d")
      if (context) {
        context.drawImage(videoRef.current, 0, 0)
        const imageData = canvasRef.current.toDataURL("image/jpeg")
        setPreview(imageData)
        onCapture(photoType, imageData)
        stopCamera()
      }
    }
  }

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
      tracks.forEach((track) => track.stop())
    }
    setIsCamera(false)
  }

  const removePhoto = () => {
    setPreview(null)
    onCapture(photoType, null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <Card className="p-4">
      <label className="block text-sm font-medium mb-3">{label}</label>

      {preview ? (
        <div className="relative">
          <img src={preview || "/placeholder.svg"} alt={label} className="w-full h-48 object-cover rounded-lg" />
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={removePhoto}
            className="absolute top-2 right-2"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      ) : isCamera ? (
        <div className="space-y-2">
          <video ref={videoRef} autoPlay playsInline className="w-full h-48 bg-black rounded-lg object-cover" />
          <canvas ref={canvasRef} className="hidden" width="640" height="480" />
          <div className="flex gap-2">
            <Button type="button" onClick={capturePhoto} variant="default" className="flex-1">
              <Camera className="w-4 h-4 mr-2" />
              Ambil Foto
            </Button>
            <Button type="button" onClick={stopCamera} variant="outline" className="flex-1 bg-transparent">
              Batalkan
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
            <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground mb-3">Pilih file atau ambil foto</p>
          </div>
          <div className="flex gap-2">
            <Button type="button" onClick={() => fileInputRef.current?.click()} variant="outline" className="flex-1">
              Pilih File
            </Button>
            <Button type="button" onClick={startCamera} variant="default" className="flex-1">
              <Camera className="w-4 h-4 mr-2" />
              Kamera
            </Button>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
        </div>
      )}
    </Card>
  )
}
