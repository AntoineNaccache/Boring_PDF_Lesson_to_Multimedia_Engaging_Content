"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { ThreeScene } from "@/components/three-scene"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Video, ImageIcon, List, Upload, ArrowRight, Check, Loader2, AlertCircle } from "lucide-react"
import { uploadPDF, startConversion } from "@/lib/api"

type OutputFormat = "video" | "comic" | "steps"

export default function UploadPage() {
  const router = useRouter()
  const [file, setFile] = useState<File | null>(null)
  const [selectedFormat, setSelectedFormat] = useState<OutputFormat | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploadProgress, setUploadProgress] = useState<string>("")

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile?.type === "application/pdf") {
      setFile(droppedFile)
    }
  }, [])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile?.type === "application/pdf") {
      setFile(selectedFile)
    }
  }

  const handleConvert = async () => {
    if (!file || !selectedFormat) return

    setIsProcessing(true)
    setError(null)
    setUploadProgress("Uploading file...")

    try {
      // Upload the PDF file
      const uploadResponse = await uploadPDF(file, selectedFormat)
      const jobId = uploadResponse.job_id

      setUploadProgress("Starting conversion...")

      // Start the conversion process
      await startConversion(jobId)

      setUploadProgress("Conversion started!")

      // Navigate to results page with job ID
      router.push(`/results?jobId=${jobId}&format=${selectedFormat}&filename=${encodeURIComponent(file.name)}`)
    } catch (err: any) {
      console.error("Conversion error:", err)
      setError(err.message || "Failed to convert PDF. Please try again.")
      setIsProcessing(false)
      setUploadProgress("")
    }
  }

  const formats = [
    {
      id: "video" as OutputFormat,
      title: "Video Tutorial",
      description: "Animated video with narration",
      icon: Video,
      color: "primary",
    },
    {
      id: "comic" as OutputFormat,
      title: "Comic Style",
      description: "Visual comic-book illustrations",
      icon: ImageIcon,
      color: "accent",
    },
    {
      id: "steps" as OutputFormat,
      title: "Step-by-Step",
      description: "Structured text instructions",
      icon: List,
      color: "chart-3",
    },
  ]

  return (
    <div className="min-h-screen">
      <ThreeScene variant="upload" />
      <Navbar />

      <main className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Convert Your PDF</h1>
            <p className="mt-4 text-lg text-muted-foreground">
              Upload your tutorial PDF and choose your preferred output format
            </p>
          </div>

          {/* Step 1: Upload */}
          <Card className="mb-8 border-border/50 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                  1
                </span>
                Upload Your PDF
              </CardTitle>
              <CardDescription>Drag and drop or click to select your tutorial PDF</CardDescription>
            </CardHeader>
            <CardContent>
              <label
                htmlFor="file-upload"
                className={cn(
                  "flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200",
                  isDragging
                    ? "border-primary bg-primary/10"
                    : file
                      ? "border-primary/50 bg-primary/5"
                      : "border-border hover:border-primary/50 hover:bg-secondary/50",
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div className="flex flex-col items-center justify-center py-6">
                  {file ? (
                    <>
                      <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center mb-4">
                        <Check className="h-6 w-6 text-primary" />
                      </div>
                      <p className="text-lg font-medium">{file.name}</p>
                      <p className="text-sm text-muted-foreground mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      <p className="text-xs text-primary mt-2">Click or drag to replace</p>
                    </>
                  ) : (
                    <>
                      <Upload className="h-10 w-10 text-muted-foreground mb-4" />
                      <p className="text-lg font-medium">Drop your PDF here</p>
                      <p className="text-sm text-muted-foreground mt-1">or click to browse</p>
                    </>
                  )}
                </div>
                <input id="file-upload" type="file" accept=".pdf" className="hidden" onChange={handleFileChange} />
              </label>
            </CardContent>
          </Card>

          {/* Step 2: Format Selection */}
          <Card className="mb-8 border-border/50 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
                  2
                </span>
                Choose Output Format
              </CardTitle>
              <CardDescription>Select how you want your content transformed</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                {formats.map((format) => (
                  <button
                    key={format.id}
                    onClick={() => setSelectedFormat(format.id)}
                    className={cn(
                      "relative p-6 rounded-xl border-2 text-left transition-all duration-200",
                      selectedFormat === format.id
                        ? `border-${format.color} bg-${format.color}/10`
                        : "border-border hover:border-muted-foreground/50",
                    )}
                  >
                    {selectedFormat === format.id && (
                      <div className="absolute top-3 right-3">
                        <div className={`h-5 w-5 rounded-full bg-${format.color} flex items-center justify-center`}>
                          <Check className="h-3 w-3 text-background" />
                        </div>
                      </div>
                    )}
                    <format.icon
                      className={cn(
                        "h-8 w-8 mb-4",
                        selectedFormat === format.id ? `text-${format.color}` : "text-muted-foreground",
                      )}
                    />
                    <h3 className="font-semibold mb-1">{format.title}</h3>
                    <p className="text-sm text-muted-foreground">{format.description}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Error Message */}
          {error && (
            <Card className="mb-8 border-red-500/50 bg-red-500/10 backdrop-blur-sm">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-red-500">Upload Error</p>
                    <p className="text-sm text-red-500/80 mt-1">{error}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Convert Button */}
          <div className="flex flex-col items-center gap-4">
            <Button
              size="lg"
              onClick={handleConvert}
              disabled={!file || !selectedFormat || isProcessing}
              className="gap-2 px-12"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {uploadProgress || "Processing..."}
                </>
              ) : (
                <>
                  Convert Now
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
            {isProcessing && (
              <p className="text-sm text-muted-foreground animate-pulse">
                Please wait, this may take a moment...
              </p>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
