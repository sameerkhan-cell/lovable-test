import { Card } from '@/components/ui/card';

export function AiSettingsPage() {
  return (
    <div className="p-6">
      <h1 className="mb-2 text-2xl font-bold">AI Assistant</h1>
      <p className="mb-6 text-sm text-muted-foreground">
        Agents can use AI suggest-reply in inbox when enabled. Configure AI provider in backend .env (AI_ENABLED).
      </p>
      <Card className="p-5 text-sm text-muted-foreground">
        <ul className="list-disc space-y-2 pl-5">
          <li>POST /ai/tickets/:id/analyze — ticket analysis</li>
          <li>POST /ai/tickets/:id/suggest-reply — reply suggestions</li>
          <li>GET /ai/tickets/:id/insights — stored insights</li>
        </ul>
      </Card>
    </div>
  );
}
