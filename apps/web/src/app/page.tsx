export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-bg-base px-6 py-16 text-text-primary">
      <div className="w-full max-w-xl rounded-xl border border-border-default bg-bg-surface p-8">
        <p className="font-mono text-xs uppercase tracking-widest text-accent-primary">
          VowSpace v1.0
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
          Design. Visualize. Customize. Celebrate.
        </h1>
        <p className="mt-3 text-sm text-text-muted">
          Monorepo boilerplate is initialized and ready for authentication and
          workspace setup.
        </p>
      </div>
    </main>
  );
}
