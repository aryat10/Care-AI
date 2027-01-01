import { useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';

export interface Message {
  id: string;
  type: 'user' | 'bot' | 'error';
  content: string;
}

interface ChatMessageProps {
  message: Message;
  onRetry?: () => void;
}

const BULLET = /^[-*•]\s+/;
const actionClass =
  'inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring';

// Replies are plain text: "- " bullets, then "See a doctor if:" and "Note:" lines
const Reply = ({ content }: { content: string }) => {
  const lines = content.split('\n').map((line) => line.trim()).filter(Boolean);
  const blocks: JSX.Element[] = [];
  let bullets: string[] = [];

  const flush = () => {
    if (!bullets.length) return;
    blocks.push(
      <ul key={`list-${blocks.length}`} className="space-y-2">
        {bullets.map((text, index) => (
          <li key={index} className="relative pl-5 before:absolute before:left-0.5 before:top-[0.6em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-primary">
            {text}
          </li>
        ))}
      </ul>
    );
    bullets = [];
  };

  lines.forEach((raw) => {
    const line = raw.replace(BULLET, '');
    const doctor = line.match(/^see a doctor if:\s*(.*)/i);
    const note = line.match(/^note:\s*(.*)/i);

    if (doctor) {
      flush();
      blocks.push(
        <div key={`doctor-${blocks.length}`} className="rounded-lg bg-accent px-4 py-3">
          <p className="font-semibold">See a doctor if</p>
          <p className="mt-0.5">{doctor[1].charAt(0).toUpperCase() + doctor[1].slice(1)}</p>
        </div>
      );
    } else if (note) {
      flush();
      blocks.push(<p key={`note-${blocks.length}`} className="text-sm text-muted-foreground">{note[1]}</p>);
    } else if (BULLET.test(raw)) {
      bullets.push(line);
    } else {
      flush();
      blocks.push(<p key={`text-${blocks.length}`}>{line}</p>);
    }
  });
  flush();

  return <div className="space-y-4">{blocks}</div>;
};

const ChatMessage = ({ message, onRetry }: ChatMessageProps) => {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (message.type === 'user') {
    return (
      <div className="ml-auto w-fit max-w-[85%] animate-slide-up whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-primary-foreground">
        {message.content}
      </div>
    );
  }

  if (message.type === 'error') {
    return (
      <div role="alert" className="animate-slide-up rounded-xl border border-destructive/40 px-4 py-3">
        <p>{message.content}</p>
        {onRetry && (
          <button type="button" onClick={onRetry} className={`${actionClass} -ml-2 mt-1`}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Try again
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="animate-slide-up break-words leading-relaxed">
      <Reply content={message.content} />
      <button type="button" onClick={copy} className={`${actionClass} -ml-2 mt-2`}>
        {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
};

export default ChatMessage;
