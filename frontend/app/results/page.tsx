"use client"

import { useState, useRef, useEffect, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Navbar } from "@/components/navbar"
import { ThreeScene } from "@/components/three-scene"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  Send,
  Bot,
  User,
  ChevronLeft,
  ChevronRight,
  Download,
  Share2,
  Loader2,
  AlertCircle,
} from "lucide-react"
import { getConversionResult, sendChatMessage, pollJobStatus, type StepData, type ComicPageData } from "@/lib/api"

function ResultsContent() {
  const searchParams = useSearchParams()
  const jobId = searchParams.get("jobId")
  const format = searchParams.get("format") || "video"
  const filename = searchParams.get("filename") || "tutorial.pdf"

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<any>(null)
  const [steps, setSteps] = useState<StepData[]>([])
  const [comicPages, setComicPages] = useState<ComicPageData[]>([])
  
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [currentComicPage, setCurrentComicPage] = useState(0)
  const [messages, setMessages] = useState([
    { role: "bot", content: "Hello! I'm your AI assistant. Ask me anything about the tutorial content!" },
  ])
  const [inputMessage, setInputMessage] = useState("")
  const [isSendingMessage, setIsSendingMessage] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Load conversion result
  useEffect(() => {
    const loadResult = async () => {
      if (!jobId) {
        setError("No job ID provided")
        setIsLoading(false)
        return
      }

      try {
        setIsLoading(true)
        
        // Poll for job completion
        await pollJobStatus(Number(jobId), (status) => {
          console.log("Job status:", status.status)
        })

        // Get the conversion result
        const conversionResult = await getConversionResult(Number(jobId))
        setResult(conversionResult)

        // Set format-specific data
        if (conversionResult.steps_data) {
          setSteps(conversionResult.steps_data)
        }
        if (conversionResult.comic_images) {
          setComicPages(conversionResult.comic_images)
        }

        setIsLoading(false)
      } catch (err: any) {
        console.error("Error loading result:", err)
        setError(err.message || "Failed to load conversion result")
        setIsLoading(false)
      }
    }

    loadResult()
  }, [jobId])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !jobId || isSendingMessage) return

    const userMessage = inputMessage
    setMessages((prev) => [...prev, { role: "user", content: userMessage }])
    setInputMessage("")
    setIsSendingMessage(true)

    try {
      // Send message to backend
      const response = await sendChatMessage(Number(jobId), userMessage)
      setMessages((prev) => [...prev, response.message])
    } catch (err: any) {
      console.error("Chat error:", err)
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          content: "Sorry, I encountered an error. Please try again.",
        },
      ])
    } finally {
      setIsSendingMessage(false)
    }
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen">
        <ThreeScene variant="results" />
        <Navbar />
        <main className="pt-20 pb-8 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl flex items-center justify-center min-h-[60vh]">
            <Card className="border-border/50 bg-card/80 backdrop-blur-sm p-8">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <h2 className="text-xl font-semibold">Processing Your Conversion</h2>
                <p className="text-muted-foreground text-center max-w-md">
                  Please wait while we transform your PDF. This may take a few moments...
                </p>
              </div>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  // Show error state
  if (error || !result) {
    return (
      <div className="min-h-screen">
        <ThreeScene variant="results" />
        <Navbar />
        <main className="pt-20 pb-8 px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl flex items-center justify-center min-h-[60vh]">
            <Card className="border-red-500/50 bg-red-500/10 backdrop-blur-sm p-8">
              <div className="flex flex-col items-center gap-4">
                <AlertCircle className="h-12 w-12 text-red-500" />
                <h2 className="text-xl font-semibold text-red-500">Conversion Failed</h2>
                <p className="text-red-500/80 text-center max-w-md">
                  {error || "Unable to load conversion result"}
                </p>
                <Button onClick={() => window.location.href = "/upload"}>Try Again</Button>
              </div>
            </Card>
          </div>
        </main>
      </div>
    )
  }

  // Use fallback data if backend doesn't return complete data
  const displaySteps = steps.length > 0 ? steps : [
    {
      number: 1,
      title: "Getting Started",
      description: "Begin by reviewing the tutorial content.",
      details: "Follow the instructions carefully and take notes as needed.",
    },
  ]

  const displayComicPages = comicPages.length > 0 ? comicPages : [
    {
      id: 1,
      title: "Chapter 1",
      query: "tutorial content visualization",
      image_path: undefined,
    },
  ]

  return (
    <div className="min-h-screen">
      <ThreeScene variant="results" />
      <Navbar />

      <main className="pt-20 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">Conversion Complete</h1>
              <p className="text-muted-foreground mt-1">{filename}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                <Download className="h-4 w-4" />
                Download
              </Button>
              <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                <Share2 className="h-4 w-4" />
                Share
              </Button>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content Area */}
            <div className="lg:col-span-2 space-y-6">
              {/* Content Viewer */}
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
                <CardContent className="p-0">
                  <Tabs defaultValue={format} className="w-full">
                    <div className="border-b border-border/50 px-4">
                      <TabsList className="h-12 bg-transparent">
                        <TabsTrigger value="video" className="data-[state=active]:bg-secondary">
                          Video
                        </TabsTrigger>
                        <TabsTrigger value="comic" className="data-[state=active]:bg-secondary">
                          Comic
                        </TabsTrigger>
                        <TabsTrigger value="steps" className="data-[state=active]:bg-secondary">
                          Steps
                        </TabsTrigger>
                      </TabsList>
                    </div>

                    {/* Video Player */}
                    <TabsContent value="video" className="m-0">
                      <div className="aspect-video bg-background/50 flex items-center justify-center relative">
                        <img
                          src="/video-tutorial-player-interface-with-code-on-scree.jpg"
                          alt="Video tutorial content"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-background/20 flex items-center justify-center">
                          <button
                            onClick={() => setIsPlaying(!isPlaying)}
                            className="h-20 w-20 rounded-full bg-primary/90 hover:bg-primary flex items-center justify-center transition-colors"
                          >
                            {isPlaying ? (
                              <Pause className="h-8 w-8 text-primary-foreground" />
                            ) : (
                              <Play className="h-8 w-8 text-primary-foreground ml-1" />
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="p-4 border-t border-border/50">
                        <div className="flex items-center gap-4">
                          <Button variant="ghost" size="icon">
                            <SkipBack className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setIsPlaying(!isPlaying)}>
                            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          </Button>
                          <Button variant="ghost" size="icon">
                            <SkipForward className="h-4 w-4" />
                          </Button>
                          <div className="flex-1 h-1 bg-secondary rounded-full overflow-hidden">
                            <div className="w-1/3 h-full bg-primary" />
                          </div>
                          <span className="text-sm text-muted-foreground">2:34 / 8:45</span>
                          <Button variant="ghost" size="icon">
                            <Volume2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </TabsContent>

                    {/* Comic Viewer */}
                    <TabsContent value="comic" className="m-0">
                      <div className="aspect-[4/3] bg-background/50 relative">
                        <img
                          src={displayComicPages[currentComicPage].image_path || `/.jpg?height=600&width=800&query=${encodeURIComponent(displayComicPages[currentComicPage].query)}`}
                          alt={displayComicPages[currentComicPage].title}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="p-4 border-t border-border/50">
                        <div className="flex items-center justify-between">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentComicPage(Math.max(0, currentComicPage - 1))}
                            disabled={currentComicPage === 0}
                          >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            Previous
                          </Button>
                          <span className="text-sm text-muted-foreground">
                            {displayComicPages[currentComicPage].title} ({currentComicPage + 1}/{displayComicPages.length})
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentComicPage(Math.min(displayComicPages.length - 1, currentComicPage + 1))}
                            disabled={currentComicPage === displayComicPages.length - 1}
                          >
                            Next
                            <ChevronRight className="h-4 w-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    </TabsContent>

                    {/* Steps View */}
                    <TabsContent value="steps" className="m-0 p-4">
                      <ScrollArea className="h-[400px] pr-4">
                        <div className="space-y-4">
                          {displaySteps.map((step, index) => (
                            <div
                              key={step.number}
                              className={cn(
                                "p-4 rounded-lg border transition-all cursor-pointer",
                                currentStep === index
                                  ? "border-primary bg-primary/5"
                                  : "border-border hover:border-primary/50",
                              )}
                              onClick={() => setCurrentStep(index)}
                            >
                              <div className="flex items-start gap-4">
                                <div
                                  className={cn(
                                    "flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center text-sm font-bold",
                                    currentStep === index
                                      ? "bg-primary text-primary-foreground"
                                      : "bg-secondary text-muted-foreground",
                                  )}
                                >
                                  {step.number}
                                </div>
                                <div>
                                  <h3 className="font-semibold">{step.title}</h3>
                                  <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                                  {currentStep === index && (
                                    <p className="text-sm mt-3 p-3 bg-secondary/50 rounded-lg">{step.details}</p>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              {/* Step Description Panel */}
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Current Step Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                      {displaySteps[currentStep].number}
                    </span>
                    <h3 className="text-xl font-semibold">{displaySteps[currentStep].title}</h3>
                  </div>
                  <p className="text-muted-foreground mb-4">{displaySteps[currentStep].description}</p>
                  <div className="p-4 bg-secondary/50 rounded-lg">
                    <p className="text-sm">{displaySteps[currentStep].details}</p>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                      disabled={currentStep === 0}
                    >
                      <ChevronLeft className="h-4 w-4 mr-1" />
                      Previous Step
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setCurrentStep(Math.min(displaySteps.length - 1, currentStep + 1))}
                      disabled={currentStep === displaySteps.length - 1}
                    >
                      Next Step
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Chatbot Panel */}
            <div className="lg:col-span-1">
              <Card className="border-border/50 bg-card/80 backdrop-blur-sm h-full flex flex-col">
                <CardHeader className="border-b border-border/50 pb-3">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Bot className="h-5 w-5 text-primary" />
                    AI Assistant
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col p-0">
                  <ScrollArea className="flex-1 p-4">
                    <div className="space-y-4">
                      {messages.map((message, index) => (
                        <div
                          key={index}
                          className={cn("flex gap-3", message.role === "user" ? "justify-end" : "justify-start")}
                        >
                          {message.role === "bot" && (
                            <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                              <Bot className="h-4 w-4 text-primary" />
                            </div>
                          )}
                          <div
                            className={cn(
                              "max-w-[80%] rounded-2xl px-4 py-2",
                              message.role === "user" ? "bg-primary text-primary-foreground" : "bg-secondary",
                            )}
                          >
                            <p className="text-sm">{message.content}</p>
                          </div>
                          {message.role === "user" && (
                            <div className="flex-shrink-0 h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center">
                              <User className="h-4 w-4 text-accent" />
                            </div>
                          )}
                        </div>
                      ))}
                      <div ref={chatEndRef} />
                    </div>
                  </ScrollArea>
                  <div className="p-4 border-t border-border/50">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        handleSendMessage()
                      }}
                      className="flex gap-2"
                    >
                      <Input
                        placeholder="Ask about the tutorial..."
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        disabled={isSendingMessage}
                        className="flex-1"
                      />
                      <Button type="submit" size="icon" disabled={isSendingMessage || !inputMessage.trim()}>
                        {isSendingMessage ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                      </Button>
                    </form>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  )
}
