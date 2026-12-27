import test from 'node:test';
import assert from 'node:assert/strict';
import {startLiveConsultation,requestedFocus} from '../lib/server/live-consultation.ts';

const intake = {
  lang:'my', intent:'opening', profile:{birthdate:'05/02/1990',topic:'career'},
  note:'အလုပ်အကြောင်းပြန်စာ စောင့်နေတာ သုံးပတ်ရှိပြီ။', turns:[],
  spread:[1,7,78], orientations:['upright','reversed','upright'],
};
const signal = () => new AbortController().signal;

function streamFixture(text, {complete = true} = {}) {
  const data = text.map(content => 'data: ' + JSON.stringify({candidates:[{content:{parts:[{text:content}]}}]}) + '\r\n\r\n');
  if (complete) data.push('data: ' + JSON.stringify({candidates:[{finishReason:'STOP'}]}) + '\r\n\r\n');
  const bytes = new TextEncoder().encode(data.join(''));
  return new Response(new ReadableStream({
    start(controller) {
      for (let offset=0; offset<bytes.length; offset+=9) controller.enqueue(bytes.slice(offset,offset+9));
      controller.close();
    },
  }),{headers:{'content-type':'text/event-stream'}});
}

async function collect(events) {
  const result = [];
  for await (const event of events) result.push(event);
  return result;
}

test('opening sends note and calculations privately and returns streaming mentor text',async () => {
  let request;
  const events = await startLiveConsultation(intake,signal(),{key:'fixture-only',fetcher:async (url,options) => {
    assert.match(url,/^https:\/\/generativelanguage\.googleapis\.com\/v1beta\/models\/[^:]+:streamGenerateContent\?alt=sse$/);
    assert.equal(options.headers['x-goog-api-key'],'fixture-only');
    request = JSON.parse(options.body);
    return streamFixture(['သုံးပတ် စောင့်နေရတာ ကြာနေပြီ။ ','အကြောင်းပြန်မယ့်ရက် ပြောထားလား။']);
  }});
  assert.equal(request.generationConfig.candidateCount,1);
  assert.doesNotMatch(JSON.stringify(request),/fixture-only/);
  assert.match(request.systemInstruction.parts[0].text,/first reply/);
  assert.match(request.systemInstruction.parts[1].text,/"derived":/);
  assert.match(request.systemInstruction.parts[1].text,/"orientation":/);
  assert.match(request.contents.at(-1).parts.at(-1).text,/သုံးပတ်/);
  const output = await collect(events);
  assert.deepEqual(output.map(event => event.type),['delta','delta','done']);
  assert.match(output[0].text,/သုံးပတ်/);
  assert.equal(output.at(-1).focus,null);
});

test('plain Burmese requests attach the requested deterministic reading',async () => {
  assert.equal(requestedFocus('မဟာဘုတ်ကနေ စပြောပါ'),'myanmar');
  assert.equal(requestedFocus('ကတ်တွေနဲ့ ပေါင်းကြည့်ပါ'),'tarot');
  assert.equal(requestedFocus('ဆက်ပြောပါ','myanmar'),'myanmar');
  assert.equal(requestedFocus('အလုပ်လျှောက်ထားတာ သုံးပတ်ရှိပြီ။','myanmar'),null);
  for (const [content,focus] of [['မဟာဘုတ်ကနေ စပြောပါ','myanmar'],['ကတ်တွေနဲ့ ပေါင်းကြည့်ပါ','tarot']]) {
    const events = await startLiveConsultation({...intake,intent:'turn',turns:[{role:'assistant',content:'အလုပ်ကိစ္စက ဘယ်လိုရှိလဲ။'},{role:'user',content}]},signal(),{
      key:'fixture-only',fetcher:async (_url,options) => {
        const {systemInstruction,contents} = JSON.parse(options.body);
        assert.match(systemInstruction.parts[1].text,new RegExp('"focus":"' + focus + '"'));
        assert.match(systemInstruction.parts[1].text,/"sections":/);
        assert.equal(contents.at(-1).parts.at(-1).text,content);
        assert.equal(contents.at(-2).role,'model');
        return streamFixture(['ဒီဖတ်ချက်နဲ့ အလုပ်စောင့်နေတာကို တွဲစဉ်းစားကြည့်ရအောင်။']);
      },
    });
    assert.equal((await collect(events)).at(-1).focus,focus);
  }
});

test('optional Tarot is left out of Grand Synthesis when no draw was supplied',async () => {
  const events = await startLiveConsultation({...intake,spread:null,intent:'system',focus:'grand'},signal(),{
    key:'fixture-only',fetcher:async (_url,options) => {
      const {systemInstruction} = JSON.parse(options.body);
      assert.match(systemInstruction.parts[0].text,/leave Tarot out/);
      assert.match(systemInstruction.parts[1].text,/"tarot":null/);
      return streamFixture(['Let’s consider the situation together.']);
    },
  });
  assert.deepEqual((await collect(events)).at(-1),{type:'done',focus:'grand'});
});

test('missing or rejected keys and interrupted streams do not manufacture replies',async () => {
  await assert.rejects(startLiveConsultation(intake,signal(),{key:'',fetcher:()=>assert.fail('provider contacted')}),{code:'API_KEY_REQUIRED'});
  await assert.rejects(startLiveConsultation(intake,signal(),{key:'bad',fetcher:async ()=>new Response('',{status:401})}),{code:'API_KEY_REJECTED'});
  await assert.rejects(startLiveConsultation(intake,signal(),{key:'bad',fetcher:async ()=>Response.json({
    error:{details:[{reason:'API_KEY_INVALID'}]},
  },{status:400})}),{code:'API_KEY_REJECTED'});
  const events = await startLiveConsultation(intake,signal(),{key:'fixture-only',fetcher:async ()=>streamFixture(['Incomplete output. '],{complete:false})});
  await assert.rejects(collect(events),{code:'STREAM_INCOMPLETE'});
});

test('interface directions and generic closings are filtered before display',async () => {
  const events = await startLiveConsultation(intake,signal(),{key:'fixture-only',fetcher:async ()=>streamFixture([
    'Click the Tarot button. ', 'You mentioned a three-week delay. ', 'How else can I help you?',
  ])});
  const output = await collect(events);
  assert.equal(output.filter(event=>event.type==='delta').map(event=>event.text).join('').trim(),'You mentioned a three-week delay.');
});


test('Gemini thought parts stay private and prompt blocks surface as errors',async () => {
  const hidden = {text:'Private model thought.',thought:true};
  const visible = {text:'What date did the employer give you?'};
  const event = {candidates:[{finishReason:'STOP',content:{parts:[hidden,visible]}}]};
  const events = await startLiveConsultation(intake,signal(),{key:'fixture-only',fetcher:async ()=>
    new Response('data: ' + JSON.stringify(event) + '\n\n',{headers:{'content-type':'text/event-stream'}}),
  });
  assert.equal((await collect(events))[0].text,visible.text);

  const blocked = await startLiveConsultation(intake,signal(),{key:'fixture-only',fetcher:async ()=>
    new Response('data: {"promptFeedback":{"blockReason":"SAFETY"}}\n\n',{headers:{'content-type':'text/event-stream'}}),
  });
  await assert.rejects(collect(blocked),{code:'RESPONSE_BLOCKED'});
});
