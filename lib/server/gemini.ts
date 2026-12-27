import type { Turn } from './chat.ts';

type Part = { text?: string; thought?: boolean };

export function geminiText(parts: Part[] | undefined) {
  return Array.isArray(parts)
    ? parts.filter(part => !part.thought && typeof part.text === 'string').map(part => part.text).join('')
    : '';
}

export function geminiRequest({
  key, instructions, turns, maxOutputTokens, signal, stream = false, fetcher = fetch,
}: {
  key: string;
  instructions: string[];
  turns: Turn[];
  maxOutputTokens: number;
  signal: AbortSignal;
  stream?: boolean;
  fetcher?: typeof fetch;
}) {
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
  const operation = stream ? 'streamGenerateContent?alt=sse' : 'generateContent';
  const contents: {role: 'user' | 'model'; parts: {text: string}[]}[] = [];
  for (const turn of turns) {
    const role = turn.role === 'assistant' ? 'model' : 'user';
    const previous = contents.at(-1);
    if (previous?.role === role) previous.parts.push({text:turn.content});
    else contents.push({role,parts:[{text:turn.content}]});
  }

  return fetcher('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':' + operation,{
    method:'POST',
    headers:{'x-goog-api-key':key,'Content-Type':'application/json'},
    body:JSON.stringify({
      systemInstruction:{parts:instructions.map(text => ({text}))},
      contents,
      generationConfig:{candidateCount:1,maxOutputTokens},
    }),
    signal,
  });
}
