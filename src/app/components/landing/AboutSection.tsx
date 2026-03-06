export function AboutSection() {
  return (
    <section id="how-it-works" className="py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-6">
            Built for Writers, By Writers
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Penship is a modern screenwriting tool that combines industry-standard formatting with powerful features. Whether you're writing your first script or your fiftieth, Penship provides the tools you need to bring your stories to life.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-12">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">Fast</div>
              <p className="text-sm text-muted-foreground">Lightning quick editor</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">Secure</div>
              <p className="text-sm text-muted-foreground">Your work is protected</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">Simple</div>
              <p className="text-sm text-muted-foreground">Easy to use interface</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}