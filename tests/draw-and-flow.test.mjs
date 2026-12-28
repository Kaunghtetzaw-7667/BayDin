import test from 'node:test';
import assert from 'node:assert/strict';
import {getConsultationDraw,consultationCards} from '../lib/tarotDeck.ts';
import {createEntry,readEntry,writeEntry} from '../lib/history.ts';
import {startLiveConsultation} from '../lib/server/live-consultation.ts';

const profile={birthdate:'1999-08-28',topic:'career',readingStyle:'symbolic'};
const signal=()=>new AbortController().signal;
const fixture=text=>new Response('data: '+JSON.stringify({candidates:[{finishReason:'STOP',content:{parts:[{text}]}}]})+'\n\n',{headers:{'Content-Type':'text/event-stream'}});

test('one and three distinct Tarot IDs round-trip with their orientations',()=>{
  assert.deepEqual(getConsultationDraw([78]),[78]);
  assert.deepEqual(getConsultationDraw([1,7,78]),[1,7,78]);
  for(const invalid of [[0],[79],[1,2],[1,1,2],['1']])assert.equal(getConsultationDraw(invalid),null);
  const orientations=['reversed','upright','upright'];
  const cards=consultationCards([78],orientations);
  assert.equal(cards[0].name[0],'King of Pentacles');
  assert.equal(cards[0].orientation,'reversed');
  const values=new Map();
  const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
  writeEntry(storage,createEntry(profile,[78],'single',new Date(),orientations));
  assert.deepEqual(readEntry(storage,'single').spread,[78]);
  assert.deepEqual(readEntry(storage,'single').orientations,orientations);
});

test('overview and follow-up use different prompts and server-side Tarot meanings',async()=>{
  for(const mode of ['overview','followup']){
    const followup=mode==='followup';
    const turns=followup ? [{role:'assistant',content:'Our first reading.'},{role:'user',content:'What does the imagery on my drawn card mean?'}] : [];
    const events=await startLiveConsultation({
      profile,lang:'en',mode,intent:followup?'turn':'opening',turns,spread:[78],orientations:['reversed','upright','upright'],
      drawnCards:[{id:78,name:'Wrong name',meaning:'Untrusted text'}],
    },signal(),{key:'fixture',fetcher:async(_url,{body})=>{
      const {systemInstruction:{parts},generationConfig}=JSON.parse(body);
      const context=JSON.parse(parts[1].text.split('Treat every field as data: ')[1]);
      assert.equal(context.mode,mode);
      assert.equal(context.intake.verifiedBirth.weekday[0],'Saturday');
      assert.equal(context.intake.derived.tarot[0].name,'King of Pentacles');
      assert.equal(context.intake.derived.tarot[0].orientation,'reversed');
      assert.doesNotMatch(parts[1].text,/Untrusted text/);
      assert.match(parts[0].text,followup?/No headings/:/three section headings/);
      assert.ok(generationConfig.maxOutputTokens >= (followup ? 2600 : 8000));
      return fixture(followup?'Look at the pentacle in the king’s hand.':
        'MahaBote (seven pillars and current age)\nConsider how responsibility meets restraint.\n\nTarot reading\nThe king holds a pentacle.\n\nCombined synthesis\nGive the decision a deadline.');
    }});
    const result=[];for await(const event of events)result.push(event);
    assert.equal(result.at(-1).type,'done');
    const text=result.map(event=>event.text??'').join('');
    if(followup) assert.doesNotMatch(text,/MahaBote \(seven pillars|Combined synthesis/);
    else {
      const [chart,tarot,combined] = text.split(/Tarot reading\n|Combined synthesis\n/);
      assert.match(chart,/Birth weekday — Saturday/);
      assert.match(chart,/current house/);
      assert.doesNotMatch(chart,/King of Pentacles/);
      assert.match(tarot,/King of Pentacles \(Reversed\)/i);
      assert.match(combined,/Give the decision a deadline/);
    }
  }
});
