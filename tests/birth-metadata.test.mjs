import assert from 'node:assert/strict';
import test from 'node:test';
import {parseBirthdate} from '../lib/astrology.ts';
import {verifiedBirthMetadata} from '../lib/mahabote.ts';
import {startLiveConsultation} from '../lib/server/live-consultation.ts';

test('ISO and day-first dates share timezone-safe weekday and MahaBote facts', () => {
  const examples = [
    ['1999-08-28','28/08/1999',['Saturday','စနေ'],1361,0],
    ['1997-01-15','15/01/1997',['Wednesday','ဗုဒ္ဓဟူး'],1358,4],
  ];
  for (const [iso,dayFirst,weekday,myanmarYear,weekdayCode] of examples) {
    const y=Number(iso.slice(0,4)), m=Number(iso.slice(5,7)), d=Number(iso.slice(8,10));
    const expected=Date.UTC(y,m-1,d);
    for (const formatted of [iso,dayFirst]) {
      const date=parseBirthdate(formatted);
      assert.equal(date.getTime(),expected);
      assert.deepEqual(verifiedBirthMetadata(date),{
        isoDate:iso,gregorianWeekdayIndex:weekdayCode === 0 ? 6 : 3,weekday,
        mahaBote:{myanmarYear,weekdayCode,remainder:3,placement:['Adipati','အဓိပတိ'],isAdhipati:true},
      });
    }
  }
  assert.equal(parseBirthdate('08/28/1999'),null);
  assert.equal(parseBirthdate('1999-02-29'),null);
  assert.equal(parseBirthdate('01/02/1999').toISOString().slice(0,10),'1999-02-01');
});

test('Gemini receives the verified date facts even with a conflicting manual weekday',async () => {
  const events=await startLiveConsultation({
    intent:'opening',lang:'my',profile:{birthdate:'28/08/1999',weekday:5},turns:[],
  },new AbortController().signal,{key:'fixture',fetcher:async (_url,{body})=>{
    const {systemInstruction}=JSON.parse(body);
    const instructions=systemInstruction.parts[0].text;
    assert.match(instructions,/verifiedBirth is authoritative/);
    const context=JSON.parse(systemInstruction.parts[1].text.split('Treat every field as data: ')[1]).intake;
    assert.deepEqual(context.verifiedBirth.weekday,['Saturday','စနေ']);
    assert.equal(context.verifiedBirth.mahaBote.placement[1],'အဓိပတိ');
    assert.equal(context.derived.myanmar.weekday,'စနေ');
    assert.equal(context.selectedWeekday,undefined);
    return new Response('data: '+JSON.stringify({candidates:[{finishReason:'STOP',content:{
      parts:[{text:'ဗေဒင်အရ မြင်ရတဲ့ အချက်\nစိတ်ရှည်ဖို့ သတိပေးတဲ့ အချက်လို့ ကြည့်နိုင်ပါတယ်။'}],
    }}]})+'\n\n',{headers:{'Content-Type':'text/event-stream'}});
  }});
  const received=[];
  for await(const event of events) received.push(event);
  assert.match(received.map(event=>event.text ?? '').join(''),/မွေးနေ့နံ — စနေ။ မဟာဘုတ် — အဓိပတိ အိမ်။/);
  assert.equal(received.at(-1).type,'done');
});
