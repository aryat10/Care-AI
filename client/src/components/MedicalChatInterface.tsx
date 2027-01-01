import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { ArrowUp, SquarePen } from 'lucide-react';
import { getFirstAid, postSymptoms, wakeServer } from '@/services/apiService';
import ChatMessage, { Message } from './ChatMessage';
import FirstAidSelect from './FirstAidSelect';

const EXAMPLES = [
  'Mild headache and a runny nose since yesterday',
  'Sore throat and it hurts to swallow',
  'Upset stomach after eating out last night',
];

const MAX_LENGTH = 1000;
const SLOW_AFTER_MS = 7000;

type Request = { kind: 'symptoms' | 'firstaid'; text: string };

const MedicalChatInterface = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSlow, setIsSlow] = useState(false);
  const [lastRequest, setLastRequest] = useState<Request | null>(null);
  const latestQuestionRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nextId = useRef(0);
  const conversation = useRef(0);

  useEffect(wakeServer, []);

  // Show the latest question at the top, so its answer reads from the start
  useEffect(() => {
    latestQuestionRef.current?.scrollIntoView({ block: 'start' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (!isLoading) return setIsSlow(false);
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, [isLoading]);

  // Grow the box with its text
  useEffect(() => {
    const box = inputRef.current;
    if (!box) return;
    box.style.height = 'auto';
    box.style.height = `${Math.min(box.scrollHeight, 160)}px`;
  }, [input]);

  const add = (type: Message['type'], content: string) =>
    setMessages((previous) => [...previous, { id: String(nextId.current++), type, content }]);

  const ask = async (request: Request) => {
    const current = conversation.current;
    setLastRequest(request);
    setIsLoading(true);
    try {
      const reply = await (request.kind === 'symptoms' ? postSymptoms(request.text) : getFirstAid(request.text));
      if (current === conversation.current) add('bot', reply);
    } catch {
      if (current === conversation.current) {
        add('error', "I couldn't get an answer just now. If this is an emergency, call 112.");
      }
    } finally {
      if (current === conversation.current) setIsLoading(false);
    }
  };

  const sendSymptoms = (text: string) => {
    const value = text.trim();
    if (!value || isLoading) return;
    add('user', value);
    setInput('');
    ask({ kind: 'symptoms', text: value });
  };

  const sendFirstAid = (condition: string) => {
    if (isLoading) return;
    add('user', `First aid: ${condition}`);
    ask({ kind: 'firstaid', text: condition });
  };

  const retry = () => {
    if (!lastRequest || isLoading) return;
    setMessages((previous) => previous.slice(0, -1));
    ask(lastRequest);
  };

  const startOver = () => {
    conversation.current += 1;
    setMessages([]);
    setInput('');
    setIsLoading(false);
    inputRef.current?.focus();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    sendSymptoms(input);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      sendSymptoms(input);
    }
  };

  const latestQuestion = messages.map((message) => message.type).lastIndexOf('user');

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 lg:gap-8 lg:px-6">
      <aside className="hidden w-60 shrink-0 overflow-y-auto py-6 lg:block">
        <h2 className="px-3 pb-2 text-sm font-semibold text-muted-foreground">First aid</h2>
        <FirstAidSelect layout="list" onSelect={sendFirstAid} disabled={isLoading} />
      </aside>

      <section aria-label="Chat" className="flex min-w-0 flex-1 flex-col border-border bg-card lg:my-4 lg:rounded-2xl lg:border">
        {messages.length > 0 && (
          <div className="flex justify-end border-b px-4 py-1.5">
            <button
              type="button"
              onClick={startOver}
              className="inline-flex min-h-9 items-center gap-2 rounded-md px-2.5 text-sm font-medium hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
            >
              <SquarePen className="h-4 w-4" aria-hidden="true" /> New chat
            </button>
          </div>
        )}

        <div className="min-h-0 flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center px-5 py-8">
              <h1 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">How are you feeling?</h1>
              <p className="mt-3 max-w-prose text-muted-foreground">
                Describe your symptoms and get short, practical advice on what to do next and when to see a doctor.
              </p>
              <ul className="mt-7 divide-y border-y">
                {EXAMPLES.map((example) => (
                  <li key={example}>
                    <button
                      type="button"
                      onClick={() => sendSymptoms(example)}
                      className="w-full px-1 py-3.5 text-left transition-colors hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {example}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div aria-live="polite" className="mx-auto max-w-2xl space-y-6 px-5 py-6">
              {messages.map((message, index) => (
                <div key={message.id} ref={index === latestQuestion ? latestQuestionRef : undefined} className="scroll-mt-6">
                  <ChatMessage
                    message={message}
                    onRetry={index === messages.length - 1 && !isLoading ? retry : undefined}
                  />
                </div>
              ))}
              {isLoading && (
                <p className="animate-pulse text-muted-foreground motion-reduce:animate-none">
                  {isSlow ? 'Still working. The server may be waking up, which can take a minute.' : 'Looking into it…'}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="border-t">
          <div className="lg:hidden">
            <FirstAidSelect layout="strip" onSelect={sendFirstAid} disabled={isLoading} />
          </div>
          <form onSubmit={handleSubmit} className="mx-auto max-w-2xl px-4 pb-3 pt-1 lg:pt-4">
            <div className="flex items-end gap-2 rounded-2xl border border-input bg-background p-2 focus-within:border-ring focus-within:ring-1 focus-within:ring-ring">
              <label htmlFor="symptoms" className="sr-only">Describe your symptoms</label>
              <textarea
                id="symptoms"
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={MAX_LENGTH}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Describe your symptoms"
                className="max-h-40 flex-1 resize-none bg-transparent px-2 py-2 text-base outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={isLoading || !input.trim()}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <ArrowUp className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-center text-xs text-muted-foreground">
              General information from AI, not a diagnosis. Each question is answered on its own.
            </p>
          </form>
        </div>
      </section>
    </div>
  );
};

export default MedicalChatInterface;
