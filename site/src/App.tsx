import { useEffect, useState } from 'react';
import Navigation from './components/Navigation';
import Main from './components/Main';
import Pipeline from './components/Pipeline';
import Project from './components/Project';
import Expertise from './components/Expertise';
import Timeline from './components/Timeline';
import Contact from './components/Contact';

export type Mode = 'light' | 'dark';

function firstMode(): Mode {
  try {
    const saved = localStorage.getItem('mode');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* storage can be blocked */ }
  const host = document.documentElement.dataset.theme;
  if (host === 'light' || host === 'dark') return host;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [mode, setMode] = useState<Mode>(firstMode);

  useEffect(() => { document.body.className = mode; }, [mode]);

  const toggle = () => {
    const next = mode === 'dark' ? 'light' : 'dark';
    setMode(next);
    try { localStorage.setItem('mode', next); } catch { /* storage can be blocked */ }
  };

  return (
    <>
      <Navigation mode={mode} onModeChange={toggle} />
      <Main />
      <main>
        <Pipeline />
        <Project />
        <Expertise />
        <Timeline />
      </main>
      <Contact />
    </>
  );
}
