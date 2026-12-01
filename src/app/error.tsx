"use client";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (<main className="mx-auto max-w-lg px-4 py-20 text-center"><h1 className="text-2xl font-bold">Something went wrong</h1><p className="mt-2">The error has been logged. Please try again.</p><button className="btn btn-primary mt-4" onClick={reset}>Try again</button></main>);
}
