import { Navbar } from "@/components/navbar"
import { ThreeScene } from "@/components/three-scene"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { ArrowRight, FileText, Video, ImageIcon, List, Zap, Sparkles } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <ThreeScene variant="hero" />
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm text-primary">
              <Zap className="h-4 w-4" />
              AI-Powered Document Transformation
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-balance">
              Transform PDFs into
              <span className="block text-primary">Interactive Media</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
              Convert your tutorial PDFs into engaging videos, comic-style visuals, or structured step-by-step guides
              with our advanced AI processing.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/upload">
                <Button size="lg" className="gap-2 text-base px-8">
                  Start Converting
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/docs">
                <Button size="lg" variant="outline" className="gap-2 text-base px-8 bg-transparent">
                  View Documentation
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold">Choose Your Output Format</h2>
            <p className="mt-4 text-muted-foreground text-lg">Three powerful ways to transform your content</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="group relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:border-primary/50 transition-all duration-300">
              <CardContent className="p-8">
                <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Video className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Video Tutorial</h3>
                <p className="text-muted-foreground">
                  Transform your PDF into an engaging video with narration, animations, and visual transitions that
                  bring your content to life.
                </p>
              </CardContent>
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary to-accent scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
            </Card>

            <Card className="group relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:border-accent/50 transition-all duration-300">
              <CardContent className="p-8">
                <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-accent/10 text-accent group-hover:bg-accent group-hover:text-accent-foreground transition-colors">
                  <ImageIcon className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Comic Style</h3>
                <p className="text-muted-foreground">
                  Convert complex instructions into beautiful, comic-book style illustrations that make learning fun and
                  memorable.
                </p>
              </CardContent>
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-accent to-primary scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
            </Card>

            <Card className="group relative overflow-hidden border-border/50 bg-card/50 backdrop-blur-sm hover:border-chart-3/50 transition-all duration-300">
              <CardContent className="p-8">
                <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-chart-3/10 text-chart-3 group-hover:bg-chart-3 group-hover:text-background transition-colors">
                  <List className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Step-by-Step</h3>
                <p className="text-muted-foreground">
                  Get structured, numbered instructions with clear headings and organized sections for easy following.
                </p>
              </CardContent>
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-chart-3 to-primary scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-y border-border/50">
        <div className="mx-auto max-w-7xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "10K+", label: "PDFs Converted" },
              { value: "98%", label: "Accuracy Rate" },
              { value: "3x", label: "Faster Learning" },
              { value: "24/7", label: "AI Processing" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-4xl sm:text-5xl font-bold text-primary">{stat.value}</div>
                <div className="mt-2 text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold">How It Works</h2>
            <p className="mt-4 text-muted-foreground text-lg">Three simple steps to transform your documents</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Upload Your PDF",
                description: "Drag and drop your tutorial PDF or browse to select from your device.",
                icon: FileText,
              },
              {
                step: "02",
                title: "Choose Format",
                description: "Select between video, comic-style images, or structured text output.",
                icon: Zap,
              },
              {
                step: "03",
                title: "Get Results",
                description: "View your transformed content with an AI chatbot for questions.",
                icon: ArrowRight,
              },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="text-8xl font-bold text-primary/10 absolute -top-4 -left-2">{item.step}</div>
                <div className="relative pt-8">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-secondary mb-4">
                    <item.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <Card className="border-primary/20 bg-gradient-to-b from-card to-primary/5 p-8 sm:p-12">
            <CardContent className="p-0">
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">Ready to Transform Your Documents?</h2>
              <p className="text-muted-foreground text-lg mb-8 max-w-xl mx-auto">
                Join thousands of users who are already converting their PDFs into engaging multi-media content.
              </p>
              <Link href="/upload">
                <Button size="lg" className="gap-2 text-base px-8">
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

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
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/docs" className="hover:text-foreground transition-colors">
                Documentation
              </Link>
              <Link href="#" className="hover:text-foreground transition-colors">
                Privacy
              </Link>
              <Link href="#" className="hover:text-foreground transition-colors">
                Terms
              </Link>
            </div>
            <div className="text-sm text-muted-foreground">© 2026 DocuMorph. All rights reserved.</div>
          </div>
        </div>
      </footer>
    </div>
  )
}
