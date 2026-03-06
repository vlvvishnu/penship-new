import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@/contexts/AuthContext';
import { LandingHeader } from "@/app/components/landing/LandingHeader";
import { HeroSection } from "@/app/components/landing/HeroSection";
import { FeaturesSection } from "@/app/components/landing/FeaturesSection";
import { AboutSection } from "@/app/components/landing/AboutSection";
import { PenshipIcon } from "@/app/components/PenshipIcon";
import { Loader2 } from 'lucide-react';

// Returns true if the app is running as an installed PWA
function isPWA(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    (window.navigator as any).standalone === true // iOS Safari
  );
}

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;

    if (user) {
      // Logged in → always go to dashboard
      navigate('/dashboard', { replace: true });
    } else if (isPWA()) {
      // Not logged in + running as PWA → go straight to login
      navigate('/auth', { replace: true });
    }
    // Not logged in + normal browser → show landing page (no redirect)
  }, [user, loading, navigate]);

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // In PWA mode this won't render (redirect happens above)
  // In browser mode this shows the landing page for non-logged-in users
  return (
    <div className="min-h-screen bg-background">
      <LandingHeader />
      <main>
        <HeroSection />
        <FeaturesSection />
        <AboutSection />

        {/* CTA Section */}
        <section className="py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
              Ready to Start Writing?
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
              Join writers who trust Penship for their screenplays and stories.
            </p>
            <a
              href="/auth?mode=signup"
              className="inline-flex items-center gap-2 h-14 px-10 text-lg font-semibold rounded-xl bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-all"
            >
              Get Started Free
            </a>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 border-t border-border">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <PenshipIcon size={32} />
                <span className="font-bold font-['Kyiv_Type_Serif']">Penship</span>
              </div>
              <p className="text-sm text-muted-foreground">
                © {new Date().getFullYear()} Penship. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default Index;