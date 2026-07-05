import { DashboardGrid } from './DashboardGrid';

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <header className="mb-5 flex items-baseline justify-between">
        <h1 className="text-lg font-bold tracking-tight">Command Center</h1>
        <Today />
      </header>
      <DashboardGrid />
    </main>
  );
}

function Today() {
  const label = new Date().toLocaleDateString('de-DE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'Europe/Berlin',
  });
  return <span className="text-sm text-ink-dim">{label}</span>;
}
