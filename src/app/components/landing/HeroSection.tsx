import { Link } from 'react-router';
import { Button } from '@/app/components/ui/button';
import { Sparkles } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="relative py-20 sm:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      
      <div className="container relative mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8">
            <Sparkles className="w-4 h-4" />
            <span>Professional Screenplay Writing</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight mb-6">
            Write Your Story.
            <span className="block text-primary mt-2">Beautifully.</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            Penship is a distraction-free screenplay editor with industry-standard formatting, offline support, and everything you need to bring your stories to life.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/auth?mode=signup">
              <Button size="lg" className="w-full sm:w-auto text-lg h-14 px-8 bg-primary hover:bg-primary/90">
                Start Writing Free
              </Button>
            </Link>
            <Link to="/auth">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg h-14 px-8 border-2">
                Sign In
              </Button>
            </Link>
          </div>
        </div>

        {/* Screenplay Preview Mockup */}
        <div className="max-w-4xl mx-auto mt-16">
          <div className="relative rounded-lg overflow-hidden shadow-2xl border border-border/50">
            {/* Browser-like header */}
            <div className="bg-muted/50 px-4 py-3 flex items-center gap-2 border-b border-border/50">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
              </div>
              <div className="ml-4 text-sm text-muted-foreground">Untitled Script — Penship</div>
            </div>
            
            {/* Screenplay content */}
            <div className="bg-[#1a1a1a] dark:bg-[#0a0a0a] p-8 font-mono text-sm leading-relaxed min-h-[400px]">
              <div className="space-y-4">
                <div className="text-[#34b3ff] font-semibold">FADE IN:</div>
                
                <div className="mt-6">
                  <div className="text-[#34b3ff] font-semibold">INT. MOTHERSHIP - BRIDGE - DAWN</div>
                </div>
                
                <div className="mt-4 text-gray-300">
                  The first rays of sunlight pierce through shattered clouds, painting the snow-capped summit in shades of gold and rose.
                </div>
                
                <div className="mt-6 text-center">
                  <div className="text-[#ff5cc8] font-semibold">ALEX</div>
                </div>
                
                <div className="mt-2 text-gray-300 ml-20">
                  This is it. Everything we've worked for.
                </div>
                
                <div className="mt-6 text-center">
                  <div className="text-[#ff5cc8] font-semibold">MAYA</div>
                </div>
                
                <div className="mt-2 text-gray-300 ml-20">
                  (focused)<br />
                  Look at the view...
                </div>
              </div>
              
              {/* Watermark */}
              <div className="absolute bottom-4 right-4 text-xs text-muted-foreground/30">
                Exit with 5 words →
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}