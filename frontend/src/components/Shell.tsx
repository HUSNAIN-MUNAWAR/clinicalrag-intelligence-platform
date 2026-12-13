'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';

const nav = [['/','Overview'],['/sources','Data Sources'],['/ingestion','Ingestion'],['/playground','RAG Playground'],['/comparison','Comparison Lab'],['/retrieval-inspector','Retrieval Inspector'],['/evaluation','Evaluation'],['/safety','Safety Center'],['/knowledge-explorer','Knowledge Explorer'],['/settings','Settings']] as const;

function Navigation({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="mt-8 space-y-1" aria-label="Primary navigation">
      {nav.map(([href, label]) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={`block rounded-xl px-3 py-2 text-sm transition-colors ${active ? 'bg-slate-800 text-white' : 'text-slate-200 hover:bg-slate-800'}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function Sidebar({ onNavigate, mobile = false }: { onNavigate: () => void; mobile?: boolean }) {
  return (
    <aside className={`${mobile ? 'fixed inset-y-0 left-0 z-40 w-72 shadow-2xl' : 'fixed inset-y-0 left-0 hidden w-72 md:block'} bg-slate-950 p-6 text-white`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-xl font-bold">ClinicalRAG</div>
          <div className="mt-1 text-xs text-slate-400">Evidence-Based Medical RAG Platform</div>
        </div>
        {mobile && <button className="icon-button" type="button" onClick={onNavigate} aria-label="Close navigation"><X size={20} /></button>}
      </div>
      <Navigation onNavigate={onNavigate} />
      <div className="absolute bottom-6 left-6 right-6 text-xs text-slate-400">Educational/research only. Not medical advice.</div>
    </aside>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen">
      <Sidebar onNavigate={() => undefined} />
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
        <div><div className="font-bold">ClinicalRAG</div><div className="text-xs text-slate-500">Evidence workspace</div></div>
        <button className="icon-button" type="button" onClick={() => setOpen(true)} aria-label="Open navigation" aria-expanded={open}><Menu size={22} /></button>
      </div>
      {open && <><div className="fixed inset-0 z-30 bg-slate-950/50 md:hidden" aria-hidden="true" onClick={() => setOpen(false)} /><Sidebar mobile onNavigate={() => setOpen(false)} /></>}
      <main className="min-w-0 p-4 md:ml-72 md:p-8">{children}</main>
    </div>
  );
}
