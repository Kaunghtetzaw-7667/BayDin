import { LiveError, startLiveConsultation } from '../lib/server/live-consultation.ts';

const headers = {'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json = (status: number, data: object, extra: Record<string,string> = {}) =>
  Response.json(data,{status,headers:{...headers,...extra}});

async function readPayload(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new LiveError('INVALID_JSON',400);
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = '';
  try {
    while (true) {
      const {done,value} = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 400_000) throw new LiveError('BODY_TOO_LARGE',413);
      text += decoder.decode(value,{stream:true});
    }
    return JSON.parse(text + decoder.decode());
  } catch (error) {
    if (error instanceof LiveError) throw error;
    throw new LiveError('INVALID_JSON',400);
  } finally {
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export default {
  async fetch(request: Request) {
    if (request.method !== 'POST') return json(405,{error:'Use POST.'},{Allow:'POST'});
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin) return json(403,{error:'Invalid origin.'});
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) {
      return json(415,{error:'Use JSON.'});
    }

    const controller = new AbortController();
    const signal = AbortSignal.any([request.signal,controller.signal]);
    try {
      const payload = await readPayload(request);
      const iterator = (await startLiveConsultation(payload,signal))[Symbol.asyncIterator]();
      const encoder = new TextEncoder();
      const stream = new ReadableStream<Uint8Array>({
        async pull(output) {
          try {
            const event = await iterator.next();
            if (signal.aborted) {
              if (!controller.signal.aborted) output.close();
              return;
            }
            if (event.done) output.close();
            else output.enqueue(encoder.encode(JSON.stringify(event.value)+'\n'));
          } catch (error) {
            if (signal.aborted) {
              if (!controller.signal.aborted) output.close();
              return;
            }
            const code = error instanceof LiveError ? error.code : 'STREAM_FAILED';
            output.enqueue(encoder.encode(JSON.stringify({type:'error',code})+'\n'));
            output.close();
          }
        },
        async cancel() {
          controller.abort();
          await iterator.return?.().catch(() => {});
        },
      });
      return new Response(stream,{headers:{...headers,'Content-Type':'application/x-ndjson; charset=utf-8'}});
    } catch (error) {
      const status = error instanceof LiveError ? error.status : 502;
      const code = error instanceof LiveError ? error.code : 'STREAM_FAILED';
      const messages: Record<string,string> = {
        API_KEY_REQUIRED:'API Key Required for Live Consultation',
        INVALID_JSON:'Invalid JSON.',
        BODY_TOO_LARGE:'Message too large.',
      };
      return json(status,{code,error:messages[code] ?? 'Live consultation is unavailable.'});
    }
  },
};
