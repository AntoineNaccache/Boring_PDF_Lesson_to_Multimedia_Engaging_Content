"use client"

import { useState } from "react"
import { Navbar } from "@/components/navbar"
import { ThreeScene } from "@/components/three-scene"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { Zap, Shield, Code, Layers, Settings, HelpCircle, ArrowRight, BookOpen, Terminal, Sparkles } from "lucide-react"

const sections = [
  {
    id: "getting-started",
    title: "Getting Started",
    icon: Zap,
    content: [
      {
        title: "Introduction",
        text: `DocuMorph is an AI-powered platform that transforms tutorial PDFs into interactive multi-media content. Our advanced processing engine analyzes your documents and converts them into three distinct formats:

• **Video Tutorials** - Animated presentations with narration
• **Comic-Style Guides** - Visual comic-book illustrations  
• **Step-by-Step Instructions** - Structured text with clear formatting

Each conversion is powered by state-of-the-art machine learning models that understand context, extract key information, and generate engaging content.`,
      },
      {
        title: "Quick Start Guide",
        text: `1. Navigate to the **Convert** page
2. Upload your tutorial PDF (max 50MB)
3. Select your preferred output format
4. Click **Convert Now** and wait for processing
5. View your results with the integrated AI chatbot

The conversion typically takes 1-3 minutes depending on document length and complexity.`,
      },
    ],
  },
  {
    id: "features",
    title: "Features",
    icon: Layers,
    content: [
      {
        title: "Video Generation",
        text: `Our video generation engine creates professional-quality tutorial videos with:

• **AI-Generated Narration** - Natural-sounding voice synthesis
• **Dynamic Animations** - Smooth transitions and visual effects
• **Code Highlighting** - Syntax-highlighted code blocks
• **Customizable Styles** - Multiple themes and color schemes
• **Chaptered Content** - Auto-generated chapter markers`,
      },
      {
        title: "Comic-Style Conversion",
        text: `Transform dense text into engaging visual narratives:

• **Panel Layout** - Automatic comic panel arrangement
• **Character Generation** - AI-generated illustrations
• **Speech Bubbles** - Contextual dialogue placement
• **Visual Effects** - Action lines and emphasis effects
• **Page Navigation** - Easy browsing between pages`,
      },
      {
        title: "Step-by-Step Format",
        text: `Structured instructions for easy following:

• **Numbered Steps** - Clear progression markers
• **Collapsible Sections** - Expandable detail panels
• **Code Blocks** - Formatted and copyable code
• **Progress Tracking** - Visual completion indicators
• **Searchable Content** - Quick keyword search`,
      },
    ],
  },
  {
    id: "api",
    title: "API Reference",
    icon: Code,
    content: [
      {
        title: "Authentication",
        text: `All API requests require authentication via API key:

\`\`\`bash
curl -X POST https://api.documorph.ai/v1/convert \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: multipart/form-data" \\
  -F "file=@tutorial.pdf" \\
  -F "format=video"
\`\`\`

Get your API key from the dashboard settings page.`,
      },
      {
        title: "Endpoints",
        text: `**POST /v1/convert**
Upload and convert a PDF document.

**GET /v1/status/:id**
Check conversion job status.

**GET /v1/result/:id**
Download converted content.

**DELETE /v1/job/:id**
Cancel a pending conversion.`,
      },
    ],
  },
  {
    id: "integrations",
    title: "Integrations",
    icon: Settings,
    content: [
      {
        title: "Webhooks",
        text: `Configure webhooks to receive notifications when conversions complete:

\`\`\`json
{
  "event": "conversion.complete",
  "job_id": "abc123",
  "format": "video",
  "status": "success",
  "download_url": "https://..."
}
\`\`\`

Set up webhooks in your dashboard settings.`,
      },
      {
        title: "Third-Party Apps",
        text: `DocuMorph integrates with popular tools:

• **Notion** - Import pages directly
• **Google Drive** - Connect cloud storage
• **Slack** - Receive conversion notifications
• **Zapier** - Automate workflows
• **GitHub** - Convert README files`,
      },
    ],
  },
  {
    id: "security",
    title: "Security",
    icon: Shield,
    content: [
      {
        title: "Data Protection",
        text: `Your documents are protected with enterprise-grade security:

• **Encryption** - AES-256 encryption at rest
• **TLS 1.3** - Secure data transmission
• **Auto-Deletion** - Files removed after 24 hours
• **Access Control** - Role-based permissions
• **Audit Logs** - Complete activity tracking`,
      },
      {
        title: "Compliance",
        text: `DocuMorph is compliant with:

• SOC 2 Type II
• GDPR
• CCPA
• HIPAA (Enterprise plan)

Contact us for detailed compliance documentation.`,
      },
    ],
  },
  {
    id: "faq",
    title: "FAQ",
    icon: HelpCircle,
    content: [
      {
        title: "General Questions",
        text: `**What file formats are supported?**
Currently, we support PDF files up to 50MB. Support for DOCX and PPT coming soon.

**How long does conversion take?**
Typically 1-3 minutes for most documents. Longer documents may take up to 10 minutes.

**Can I edit the converted content?**
Yes! All output formats can be downloaded and edited in compatible applications.

**Is there a free tier?**
Yes, new users get 5 free conversions per month.`,
      },
      {
        title: "Technical Questions",
        text: `**What AI models do you use?**
We use a proprietary combination of GPT-4, Stable Diffusion, and custom-trained models.

**Can I self-host DocuMorph?**
Enterprise plans include self-hosted deployment options.

**What's the API rate limit?**
Free: 10 requests/hour
Pro: 100 requests/hour
Enterprise: Unlimited`,
      },
    ],
  },
]

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState("getting-started")

  const currentSection = sections.find((s) => s.id === activeSection)

  return (
    <div className="min-h-screen">
      <ThreeScene variant="results" />
      <Navbar />

      <main className="pt-20 pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="py-12 border-b border-border/50">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold">Documentation</h1>
                <p className="text-muted-foreground">Everything you need to know about DocuMorph</p>
              </div>
            </div>
          </div>

          <div className="flex gap-8 pt-8">
            {/* Sidebar Navigation */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <div className="sticky top-24">
                <nav className="space-y-1">
                  {sections.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={cn(
                        "w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-left transition-colors",
                        activeSection === section.id
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary/50",
                      )}
                    >
                      <section.icon className="h-4 w-4" />
                      <span className="text-sm font-medium">{section.title}</span>
                    </button>
                  ))}
                </nav>

                <div className="mt-8 p-4 rounded-xl bg-secondary/50 border border-border/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Terminal className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">Quick Start</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">Get started with your first conversion</p>
                  <Link href="/upload">
                    <Button size="sm" className="w-full gap-2">
                      Try Now
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              </div>
            </aside>

            {/* Mobile Section Selector */}
            <div className="lg:hidden w-full mb-6">
              <ScrollArea className="w-full pb-4">
                <div className="flex gap-2">
                  {sections.map((section) => (
                    <button
                      key={section.id}
                      onClick={() => setActiveSection(section.id)}
                      className={cn(
                        "flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors",
                        activeSection === section.id
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground",
                      )}
                    >
                      <section.icon className="h-4 w-4" />
                      {section.title}
                    </button>
                  ))}
                </div>
              </ScrollArea>
            </div>

            {/* Content Area */}
            <div className="flex-1 min-w-0">
              {currentSection && (
                <div className="space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <currentSection.icon className="h-5 w-5 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold">{currentSection.title}</h2>
                  </div>

                  {currentSection.content.map((item, index) => (
                    <Card key={index} className="border-border/50 bg-card/80 backdrop-blur-sm">
                      <CardContent className="p-6">
                        <h3 className="text-xl font-semibold mb-4">{item.title}</h3>
                        <div className="prose prose-invert max-w-none">
                          {item.text.split("\n\n").map((paragraph, pIndex) => {
                            if (paragraph.startsWith("```")) {
                              const code = paragraph.replace(/```\w*\n?/g, "")
                              return (
                                <pre key={pIndex} className="bg-background/50 p-4 rounded-lg overflow-x-auto text-sm">
                                  <code>{code}</code>
                                </pre>
                              )
                            }
                            return (
                              <p
                                key={pIndex}
                                className="text-muted-foreground leading-relaxed whitespace-pre-wrap"
                                dangerouslySetInnerHTML={{
                                  __html: paragraph
                                    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-foreground">$1</strong>')
                                    .replace(/• /g, '<span class="text-primary mr-2">•</span>'),
                                }}
                              />
                            )
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  ))}

                  {/* Navigation */}
                  <div className="flex items-center justify-between pt-6 border-t border-border/50">
                    {sections.findIndex((s) => s.id === activeSection) > 0 && (
                      <Button
                        variant="outline"
                        onClick={() => {
                          const currentIndex = sections.findIndex((s) => s.id === activeSection)
                          setActiveSection(sections[currentIndex - 1].id)
                        }}
                      >
                        Previous: {sections[sections.findIndex((s) => s.id === activeSection) - 1]?.title}
                      </Button>
                    )}
                    <div className="flex-1" />
                    {sections.findIndex((s) => s.id === activeSection) < sections.length - 1 && (
                      <Button
                        onClick={() => {
                          const currentIndex = sections.findIndex((s) => s.id === activeSection)
                          setActiveSection(sections[currentIndex + 1].id)
                        }}
                      >
                        Next: {sections[sections.findIndex((s) => s.id === activeSection) + 1]?.title}
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Sparkles className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">DocuMorph</span>
            </div>
            <div className="text-sm text-muted-foreground">© 2026 DocuMorph. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </div>
  )
}
