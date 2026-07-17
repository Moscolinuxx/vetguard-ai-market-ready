import Link from 'next/link';
import { DisclaimerCard } from '@/components/DisclaimerCard';

const features = [
  ['Trained ML model', 'Loads the supplied Joblib artifact and returns the predicted disease class with probability ranking.'],
  ['Structured screening', 'Collects dog profile, symptoms, vital signs, physical findings, parasite indicators, and exposure signals.'],
  ['Owner-friendly flow', 'Keeps the app usable on mobile and desktop with the same navigation pattern.'],
  ['Decision support', 'Links prediction to clear next actions instead of pretending to replace a veterinarian.']
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-background grid-bg">
      <header className="border-b border-border/70 bg-white/85 backdrop-blur">
        <div className="page-container flex items-center justify-between gap-4 py-4">
          <Link href="/" className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-sm font-bold text-white">VG</div><div><p className="font-extrabold text-ink">VetGuard AI</p><p className="text-xs text-subtext">Dog zoonotic disease screening</p></div></Link>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-subtext md:flex"><a href="#features">Features</a><a href="#workflow">Workflow</a><a href="#safety">Safety</a></nav>
          <Link href="/login" className="btn-primary">Open App</Link>
        </div>
      </header>
      <section className="page-container py-16 sm:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-primarySoft px-4 py-2 text-sm font-bold text-primary">Machine-learning-based dog health screening</p>
            <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight text-ink sm:text-6xl">Detect selected dog-associated zoonotic disease risk earlier.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-subtext">VetGuard AI supports preliminary screening for rabies, leptospirosis, ringworm, scabies, and helminthosis using structured clinical and preventive-health inputs.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link href="/register" className="btn-primary">Create Account</Link><Link href="/login" className="btn-secondary">Login</Link></div>
          </div>
          <div className="card p-6"><div className="rounded-[2rem] bg-muted p-5"><p className="text-sm font-semibold text-subtext">Model output preview</p><h2 className="mt-2 text-2xl font-bold text-ink">Preliminary screening result</h2><div className="mt-5 grid gap-3">{['Predicted disease class', 'Probability ranking', 'Human exposure risk', 'Veterinary recommendation'].map((item) => <div key={item} className="rounded-2xl bg-white p-4 text-sm font-semibold text-ink shadow-soft">{item}</div>)}</div><div className="mt-5"><DisclaimerCard /></div></div></div>
        </div>
      </section>
      <section id="features" className="page-container py-12"><div className="mb-8 max-w-3xl"><p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-primary">Project scope</p><h2 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Built around the research methodology</h2><p className="mt-4 text-base leading-7 text-subtext">The interface follows the model pipeline: user input, validation, preprocessing, prediction, disease result, and referral recommendation.</p></div><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{features.map(([title, text]) => <div key={title} className="soft-card p-6"><h3 className="text-lg font-bold text-ink">{title}</h3><p className="mt-2 text-sm leading-6 text-subtext">{text}</p></div>)}</div></section>
      <section id="workflow" className="page-container py-12"><div className="card p-8"><h2 className="text-3xl font-extrabold text-ink">Core flow</h2><div className="mt-6 grid gap-4 md:grid-cols-5">{['Register/Login', 'Add Dog', 'Start Screening', 'AI Result', 'Report & Reminder'].map((item, index) => <div key={item} className="rounded-2xl border border-border bg-muted p-5"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">{index + 1}</span><p className="mt-4 font-bold text-ink">{item}</p></div>)}</div><div id="safety" className="mt-6"><DisclaimerCard /></div></div></section>
      <footer className="mt-16 border-t border-border bg-white"><div className="page-container flex flex-col justify-between gap-3 py-8 text-sm text-subtext sm:flex-row"><p>VetGuard AI • Computer Engineering project prototype</p><p>Designed for preliminary screening and veterinary referral.</p></div></footer>
    </main>
  );
}
