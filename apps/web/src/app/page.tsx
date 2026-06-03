import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-center font-mono text-sm flex flex-col gap-8">
        <h1 className="text-4xl font-bold tracking-tight">
          Welcome to StartupOS
        </h1>
        <p className="text-lg text-muted-foreground max-w-md text-center">
          All-in-One Startup Management Platform. HR, Recruitment, CRM,
          Projects, Documents, and more.
        </p>
        <div className="flex gap-4">
          <Link
            href="/dashboard"
            className="rounded-md bg-primary px-6 py-3 text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/login"
            className="rounded-md border border-border px-6 py-3 font-medium hover:bg-muted transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
