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
} from "lucide-react"

function ResultsContent() {
  const searchParams = useSearchParams()
  const format = searchParams.get("format") || "video"
  const filename = searchParams.get("filename") || "tutorial.pdf"

  const [isPlaying, setIsPlaying] = useState(false)
  const [currentStep, setCurrentStep] = useState(0)
  const [currentComicPage, setCurrentComicPage] = useState(0)
  const [messages, setMessages] = useState([
    { role: "bot", content: "Hello! I'm your AI assistant. Ask me anything about the tutorial content!" },
  ])
  const [inputMessage, setInputMessage] = useState("")
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return

    setMessages((prev) => [...prev, { role: "user", content: inputMessage }])

    // Simulate bot response
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          content:
            "That's a great question! Based on the tutorial content, I can help explain that concept further. The key point is to follow each step carefully and ensure you understand the underlying principles before moving on.",
        },
      ])
    }, 1000)

    setInputMessage("")
  }

  const steps = [
    {
      number: 1,
      title: "Getting Started",
      description:
        "Begin by opening your development environment and creating a new project. Make sure you have all the necessary dependencies installed.",
      details:
        "Initialize your project with the required configuration files and set up your folder structure according to best practices.",
    },
    {
      number: 2,
      title: "Setting Up Components",
      description: "Create the main component structure following the architecture outlined in the tutorial.",
      details: "Break down your UI into reusable components that can be composed together to build complex interfaces.",
    },
    {
      number: 3,
      title: "Adding Functionality",
      description: "Implement the core logic and event handlers to make your components interactive.",
      details: "Use state management patterns to handle user interactions and data flow between components.",
    },
    {
      number: 4,
      title: "Styling & Polish",
      description: "Apply styles and animations to enhance the visual appearance and user experience.",
      details: "Use CSS-in-JS or utility classes to create responsive layouts that work across all device sizes.",
    },
    {
      number: 5,
      title: "Testing & Deployment",
      description: "Test your application thoroughly and prepare it for production deployment.",
      details: "Write unit tests, perform integration testing, and optimize your build for production environments.",
    },
  ]

  const comicPages = [
    {
      id: 1,
      title: "Chapter 1: The Beginning",
      query: "comic book style illustration of a developer starting a project",
    },
    { id: 2, title: "Chapter 2: Building Blocks", query: "comic book style illustration of coding components" },
    {
      id: 3,
      title: "Chapter 3: Adding Magic",
      query: "comic book style illustration of adding functionality to an app",
    },
    {
      id: 4,
      title: "Chapter 4: The Grand Finale",
      query: "comic book style illustration of launching a completed app",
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
                          src={`/.jpg?height=600&width=800&query=${encodeURIComponent(comicPages[currentComicPage].query)}`}
                          alt={comicPages[currentComicPage].title}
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
                            {comicPages[currentComicPage].title} ({currentComicPage + 1}/{comicPages.length})
                          </span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentComicPage(Math.min(comicPages.length - 1, currentComicPage + 1))}
                            disabled={currentComicPage === comicPages.length - 1}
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
                          {steps.map((step, index) => (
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
                      {steps[currentStep].number}
                    </span>
                    <h3 className="text-xl font-semibold">{steps[currentStep].title}</h3>
                  </div>
                  <p className="text-muted-foreground mb-4">{steps[currentStep].description}</p>
                  <div className="p-4 bg-secondary/50 rounded-lg">
                    <p className="text-sm">{steps[currentStep].details}</p>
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
                      onClick={() => setCurrentStep(Math.min(steps.length - 1, currentStep + 1))}
                      disabled={currentStep === steps.length - 1}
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
                        className="flex-1"
                      />
                      <Button type="submit" size="icon">
                        <Send className="h-4 w-4" />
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
