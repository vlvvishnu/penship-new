import { FileText, Cloud, Lock, Zap } from 'lucide-react';

const features = [
  {
    icon: FileText,
    title: 'Industry Standard Format',
    description: 'Automatic screenplay formatting that meets Hollywood standards.',
  },
  {
    icon: Cloud,
    title: 'Cloud Sync',
    description: 'Access your scripts from anywhere, anytime. Never lose your work.',
  },
  {
    icon: Lock,
    title: 'Secure & Private',
    description: 'Your creative work is protected with enterprise-grade security.',
  },
  {
    icon: Zap,
    title: 'Fast & Intuitive',
    description: 'Focus on writing, not formatting. Keyboard shortcuts for everything.',
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Everything You Need
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Powerful features designed for professional screenwriters
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex flex-col items-center text-center p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-colors"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}