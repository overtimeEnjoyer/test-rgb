'use client';

import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h2 className="text-xl font-semibold">Something went wrong</h2>
      <p className="text-sm text-slate-600">{error.message || 'Unexpected error'}</p>
      <Button variant="outline" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
