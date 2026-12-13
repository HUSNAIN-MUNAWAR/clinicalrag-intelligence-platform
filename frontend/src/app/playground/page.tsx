'use client';
import { useEffect, useState } from 'react';
import { apiGet, apiPost, endpoints } from '@/lib/api';
import type { Pipeline, RagAnswer } from '@/types/api';
import { EmptyState, ErrorState, LoadingState } from '@/components/AsyncState';

export default function Playground() {
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [q, setQ] = useState('What are common symptoms of hypertension?');
  const [pid, setPid] = useState('hybrid');
  const [ans, setAns] = useState<RagAnswer | null>(null);
  const [pipelineError, setPipelineError] = useState<string | null>(null);
  const [askError, setAskError] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);

  useEffect(() => {
    let active = true;
    apiGet<Pipeline[]>(endpoints.pipelines)
      .then((items) => {
        if (active) setPipelines(items);
      })
      .catch((error: unknown) => {
        if (active) setPipelineError(error instanceof Error ? error.message : 'Unable to load retrieval pipelines.');
      });
    return () => {
      active = false;
    };
  }, []);

  async function ask() {
    const question = q.trim();
    if (!question || isAsking) return;

    setIsAsking(true);
    setAskError(null);
    setAns(null);
    try {
      setAns(await apiPost<RagAnswer>(endpoints.ragAsk, { question, pipeline_id: pid, top_k: 6, safety_mode: true }));
    } catch (error: unknown) {
      setAskError(error instanceof Error ? error.message : 'Unable to retrieve a citation-grounded answer.');
    } finally {
      setIsAsking(false);
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">RAG Playground</h1>
      <div className="card mt-6 p-6 space-y-4">
        <textarea className="input h-28 w-full" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={pid} onChange={(e) => setPid(e.target.value)}>
          {pipelines.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
              {p.experimental ? ' (experimental)' : ''}
            </option>
          ))}
        </select>
        {pipelineError && <ErrorState message={pipelineError} />}
        <button className="btn" onClick={ask} disabled={isAsking || !q.trim()} aria-busy={isAsking}>
          {isAsking ? 'Retrieving evidence…' : 'Ask with citations'}
        </button>
        {isAsking && <LoadingState label="Retrieving evidence and building citations…" />}
        {askError && <ErrorState message={askError} />}
      </div>
      {ans && (
        <div className="card mt-6 p-6">
          <div className="text-sm text-slate-500">
            {ans.pipeline_used} - {ans.confidence_level} - {ans.latency_breakdown.total_ms} ms
          </div>
          <p className="mt-4 whitespace-pre-wrap">{ans.answer}</p>
          <h3 className="mt-6 font-semibold">Citations</h3>
          <div className="mt-2 space-y-2">
            {ans.citations.length > 0 ? ans.citations.map((c) => (
                <div key={c.citation_id} className="rounded-xl border p-3 text-sm">
                  <b>{c.citation_id}</b> {c.title} - {c.section}
                  <div className="text-slate-500">{c.quote}</div>
                </div>
              )) : <EmptyState message="No citations were returned. Treat this response as ungrounded and verify the indexed sources." />}
          </div>
          <h3 className="mt-6 font-semibold">Retrieved evidence</h3>
          <pre className="mt-2 max-h-96 overflow-auto rounded-xl bg-slate-950 p-4 text-xs text-slate-100">
            {JSON.stringify(ans.retrieved_chunks, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
