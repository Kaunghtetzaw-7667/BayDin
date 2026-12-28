import test from 'node:test';
import assert from 'node:assert/strict';
import {startLiveConsultation} from '../lib/server/live-consultation.ts';

const payload={intent:'turn',lang:'my',profile:{birthdate:'1999-08-28'},turns:[
  {role:'assistant',content:'ဘာအကြောင်း ဆွေးနွေးချင်လဲ။'},{role:'user',content:'အလုပ်အကြောင်းပါ။'},
]};
const draft='အနှောက်အယှက် ရှိနေရင် အလုပ်ကို တစ်ချက်ချင်း စဉ်းစားကြည့်ပါ။';
const corrected='အနှောင့်အယှက် ရှိနေရင် အလုပ်တွေကို တစ်ခုချင်း စီစဉ်ကြည့်ပါ။';
const answer=text=>({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]});
async function run(editorAvailable){
  const calls=[];
  const events=await startLiveConsultation(payload,new AbortController().signal,{key:'fixture',fetcher:async(url,options)=>{
    calls.push(url);
    if(url.includes(':streamGenerateContent'))return new Response('data: '+JSON.stringify(answer(draft))+'\n\n',{headers:{'content-type':'text/event-stream'}});
    assert.match(JSON.parse(options.body).contents[0].parts[0].text,/အနှောင့်အယှက်/);
    if(!editorAvailable)return new Response(null,{status:503});
    return Response.json(answer(corrected));
  }});
  const output=[];for await(const event of events)output.push(event);
  assert.equal(calls.length,2);
  assert.equal(output.at(-1).type,'done');
  return output.filter(event=>event.type==='delta').map(event=>event.text).join('');
}
test('Burmese replies use the reviewed copy before display',async()=>{
  assert.equal((await run(true)).trim(),corrected);
});
test('known typo corrections still apply if the second request is unavailable',async()=>{
  const text=await run(false);
  assert.match(text,/အနှောင့်အယှက်/);
  assert.doesNotMatch(text,/အနှောက်အယှက်/);
});
