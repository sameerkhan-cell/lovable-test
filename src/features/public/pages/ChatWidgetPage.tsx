import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { webchatApi } from '@/features/webchat/api';

export function ChatWidgetPage() {
  const [widgetKey, setWidgetKey] = useState('');
  const [name, setName] = useState('');
  const [sessionToken, setSessionToken] = useState('');
  const [text, setText] = useState('');
  const [messages, setMessages] = useState<Array<{ content?: string; direction?: string }>>([]);

  const start = async () => {
    const res = await webchatApi.startSession({ widgetKey, displayName: name || 'Guest' });
    setSessionToken(res.sessionToken);
    const msgs = await webchatApi.getCustomerMessages(res.sessionToken);
    setMessages(msgs as typeof messages);
  };

  const send = async () => {
    if (!sessionToken || !text) return;
    await webchatApi.sendCustomerMessage({ text }, sessionToken);
    setText('');
    const msgs = await webchatApi.getCustomerMessages(sessionToken);
    setMessages(msgs as typeof messages);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <Card className="w-full max-w-md p-5">
        <h1 className="text-lg font-bold">Live Chat</h1>
        {!sessionToken ? (
          <div className="mt-4 space-y-3">
            <Input placeholder="Widget key" value={widgetKey} onChange={(e) => setWidgetKey(e.target.value)} />
            <Input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
            <Button className="w-full" onClick={start}>Start chat</Button>
          </div>
        ) : (
          <div className="mt-4">
            <div className="mb-3 max-h-64 space-y-2 overflow-auto rounded border p-3">
              {messages.map((m, i) => (
                <div key={i} className={`text-sm ${m.direction === 'OUTBOUND' ? 'text-right text-primary' : ''}`}>
                  {m.content}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type message..." />
              <Button onClick={send}>Send</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
