const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
export function getApiErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'The API request failed. Check that the backend is running and try again.';
}

async function parseError(response: Response): Promise<string> {
  const body = await response.text();
  if (!body) return `${response.status} ${response.statusText}`;
  try {
    const payload = JSON.parse(body) as { detail?: string };
    return payload.detail || body;
  } catch {
    return body;
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const r = await fetch(`${API}${path}`, { cache: 'no-store' });
  if (!r.ok) throw new Error(await parseError(r));
  return r.json() as Promise<T>;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(await parseError(r));
  return r.json() as Promise<T>;
}
export const endpoints = { stats:'/dashboard/stats', sources:'/sources', documents:'/documents', ingestionStart:'/ingestion/start', ingestionJobs:'/ingestion/jobs', ragAsk:'/rag/ask', ragRetrieve:'/rag/retrieve', ragCompare:'/rag/compare', pipelines:'/rag/pipelines', evalQuestions:'/evaluation/questions', evalRun:'/evaluation/run', safetyCheck:'/safety/check', safetyRules:'/safety/rules', safetyRefusals:'/safety/refusals' };
