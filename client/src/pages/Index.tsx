import { useEffect, useState } from 'react';
import { Github, HeartPulse, Linkedin, Mail, Moon, Phone, Sun } from 'lucide-react';
import MedicalChatInterface from '@/components/MedicalChatInterface';

const LINKS = [
  { label: 'GitHub', href: 'https://github.com/aryat10/Care-AI', icon: Github },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/aryatsrivastavaweb/', icon: Linkedin },
  { label: 'Email', href: 'mailto:aryatsrishadow007@gmail.com', icon: Mail },
];

const iconButton =
  'flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring';

const Index = () => {
  // index.html sets the class before first paint
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {
      // Storage is blocked: the choice lasts until the page is closed
    }
  };

  return (
    <div className="flex h-dvh flex-col">
      <header className="border-b bg-card lg:border-0 lg:bg-transparent">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 lg:px-6 lg:pt-4">
          <div className="flex items-center gap-2 text-lg font-semibold tracking-tight">
            <HeartPulse className="h-6 w-6 text-primary" aria-hidden="true" />
            Care AI
          </div>
          <div className="flex items-center gap-1">
            <nav aria-label="Links" className="hidden items-center sm:flex">
              {LINKS.map(({ label, href, icon: Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={iconButton}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </a>
              ))}
            </nav>
            <button type="button" onClick={toggleTheme} aria-label={isDark ? 'Use light theme' : 'Use dark theme'} className={iconButton}>
              {isDark ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
            </button>
            <a
              href="tel:112"
              className="ml-1 inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-destructive px-3.5 text-sm font-semibold text-destructive-foreground transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destructive"
            >
              <Phone className="h-4 w-4" aria-hidden="true" /> Call 112
            </a>
          </div>
        </div>
      </header>
      <main className="flex min-h-0 flex-1 flex-col">
        <MedicalChatInterface />
      </main>
    </div>
  );
};

export default Index;
