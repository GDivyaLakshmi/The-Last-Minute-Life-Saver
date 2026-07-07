import Link from 'next/link';
import { ShieldAlert, Zap, Clock, BellRing, Target, ArrowRight } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background">
      {/* Header navbar */}
      <header className="sticky top-0 z-50 w-full glass-panel border-b border-border">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 bg-primary rounded-lg text-primary-foreground shadow-lg shadow-primary/20">
              <Zap className="h-5 w-5" />
            </span>
            <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-foreground via-zinc-200 to-muted bg-clip-text text-transparent">
              LifeSaver
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How it works</a>
            <a href="#scoring" className="hover:text-foreground transition-colors">Scoring Engine</a>
          </nav>
          <div className="flex items-center gap-4">
            <Link 
              href="/login" 
              className="text-sm font-medium hover:text-foreground transition-colors"
            >
              Sign In
            </Link>
            <Link 
              href="/signup" 
              className="px-4 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col justify-center items-center">
        <section className="container mx-auto px-6 pt-20 pb-16 text-center max-w-4xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-semibold mb-6 animate-pulse-slow">
            <ShieldAlert className="h-3.5 w-3.5" />
            Hackathon Project - Anti-Procrastination Companion
          </div>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6 leading-tight">
            Stop Ignoring Reminders.<br />
            <span className="bg-gradient-to-r from-primary via-accent to-destructive bg-clip-text text-transparent">
              Force Action. Save Your Deadlines.
            </span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Passive notifications don't work. The Last-Minute Life Saver uses deterministic scheduling, accountability milestones, and escalation rules to ensure you actually complete tasks.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link 
              href="/signup" 
              className="inline-flex items-center justify-center px-6 py-3.5 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-all shadow-lg shadow-primary/25"
            >
              Defeat Procrastination Now
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <a 
              href="#how-it-works" 
              className="inline-flex items-center justify-center px-6 py-3.5 glass-card border border-border text-foreground font-semibold rounded-lg hover:bg-secondary transition-all"
            >
              Explore Scoring System
            </a>
          </div>
        </section>

        {/* Value Prop Columns */}
        <section id="features" className="container mx-auto px-6 py-16">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="glass-panel p-8 rounded-2xl flex flex-col gap-4 border border-border">
              <span className="p-3 bg-primary/10 text-primary w-fit rounded-xl">
                <Clock className="h-6 w-6" />
              </span>
              <h3 className="text-xl font-semibold">Mathematical Urgency Scoring</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Prioritizes tasks using a formula factoring priority, effort, and snooze counts. Clamps overdue tasks so they stay locked at the top of your list.
              </p>
            </div>
            <div className="glass-panel p-8 rounded-2xl flex flex-col gap-4 border border-border">
              <span className="p-3 bg-accent/10 text-accent w-fit rounded-xl">
                <BellRing className="h-6 w-6" />
              </span>
              <h3 className="text-xl font-semibold">Escalating Alarms</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Starts with mild reminders, but climbs to hard notifications and UI-locking interfaces if tasks are ignored near the final countdown.
              </p>
            </div>
            <div className="glass-panel p-8 rounded-2xl flex flex-col gap-4 border border-border">
              <span className="p-3 bg-destructive/10 text-destructive w-fit rounded-xl">
                <Target className="h-6 w-6" />
              </span>
              <h3 className="text-xl font-semibold">AI Micro-Steps breakdown</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Breaks daunting objectives down into bite-sized actionable items using OpenAI, removing the cognitive block that leads to procrastination.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full glass-panel border-t border-border mt-auto">
        <div className="container mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground">
          <p>© 2026 The Last-Minute Life Saver. Built for modern high-performers.</p>
          <p>Powered by Next.js, Supabase, and OpenAI.</p>
        </div>
      </footer>
    </div>
  );
}
