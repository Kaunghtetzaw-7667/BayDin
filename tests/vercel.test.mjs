import test from 'node:test';
import assert from 'node:assert/strict';
import chat from '../api/chat.ts';

const url = 'https://baydin.example/api/chat';
const payload = {intent:'opening',lang:'en',profile:{birthdate:'05/02/1990'},note:'I have waited three weeks.',turns:[]};
const request = ({origin = 'https://baydin.example',body = JSON.stringify(payload)} = {}) =>
  new Request(url,{method:'POST',headers:{origin,'Content-Type':'application/json'},body});

test('Vercel handler supports a public HTTPS origin and requires the configured key',async context => {
  const oldKey = process.env.GEMINI_API_KEY;
  context.after(() => {
    if (oldKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = oldKey;
  });
  delete process.env.GEMINI_API_KEY;
  const reply = await chat.fetch(request());
  assert.equal(reply.status,503);
  assert.equal((await reply.json()).code,'API_KEY_REQUIRED');
  assert.equal((await chat.fetch(request({origin:'https://other.example'}))).status,403);
  assert.equal((await chat.fetch(new Request(url))).status,405);
  assert.equal((await chat.fetch(request({body:'bad json'}))).status,400);
  assert.equal((await chat.fetch(request({body:' '.repeat(400_001)}))).status,413);

  process.env.GEMINI_API_KEY = 'fixture';
  const send = context.mock.method(globalThis,'fetch',async (endpoint,options) => {
    assert.match(endpoint,/:streamGenerateContent\?alt=sse$/);
    assert.equal(options.headers['x-goog-api-key'],'fixture');
    return new Response('data: '+JSON.stringify({
      candidates:[{content:{parts:[{text:'Did they give you a reply date?'}]},finishReason:'STOP'}],
    })+'\n\n',{headers:{'Content-Type':'text/event-stream'}});
  });
  const stream = await chat.fetch(request());
  assert.equal(stream.status,200);
  assert.match(stream.headers.get('content-type'),/^application\/x-ndjson/);
  assert.deepEqual((await stream.text()).trim().split('\n').map(line => JSON.parse(line)),[
    {type:'delta',text:'Did they give you a reply date?'},
    {type:'done',focus:null},
  ]);
  assert.equal(send.mock.callCount(),1);
});
