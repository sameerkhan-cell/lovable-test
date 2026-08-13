import { useState } from 'react';
import { env } from '@/app/config/env';
import { apiRequest } from '@/lib/api/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

export function HelpCenterPage() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<unknown[]>([]);
  const orgId = env.publicOrgId;

  const search = async () => {
    if (!orgId || !q) return;
    const data = await apiRequest<unknown[]>(
      `/knowledge/public/search${`?q=${encodeURIComponent(q)}&organizationId=${orgId}`}`,
      { auth: false },
    );
    setResults(data);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-2xl font-bold">Help Center</h1>
        <p className="mb-6 text-sm text-muted-foreground">Search knowledge base articles</p>
        {!orgId && (
          <Card className="mb-4 border-amber-200 bg-amber-50 p-4 text-sm">
            Set VITE_PUBLIC_ORG_ID in frontend .env for public help search.
          </Card>
        )}
        <div className="flex gap-2">
          <Input placeholder="Search..." value={q} onChange={(e) => setQ(e.target.value)} />
          <Button onClick={search}>Search</Button>
        </div>
        <div className="mt-6 space-y-3">
          {results.map((r, i) => {
            const row = r as Record<string, unknown>;
            return (
            <Card key={i} className="p-4">
              <h3 className="font-medium">{String(row.title ?? 'Article')}</h3>
              <p className="text-sm text-muted-foreground">{String(row.summary ?? '')}</p>
            </Card>
            );
          })}
        </div>
        <p className="mt-8 text-center text-sm">
          <a href="/chat" className="text-primary hover:underline">Start live chat →</a>
        </p>
      </div>
    </div>
  );
}
