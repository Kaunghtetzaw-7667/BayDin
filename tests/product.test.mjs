import assert from 'node:assert/strict';
import { test } from 'node:test';
import { makeReading } from '../lib/reading.ts';
import { addCheckIn, createEntry, listEntries, readEntry, updateSnapshot, validStopDate, writeEntry } from '../lib/history.ts';
import { differences, mergeFacts, summaryCard, synthesis, mentorTakeaway } from '../lib/product.ts';

const profile = {birthdate:'12/07/1995',topic:'career',birthTime:'13:19',birthplace:'PRIVATE CITY',name:'PRIVATE NAME'};
const choices = [1,18,78];
function memoryStorage() {
  const records = new Map();
  return {
    get length() { return records.size; },
    key(index) { return [...records.keys()][index] ?? null; },
    getItem(key) { return records.get(key) ?? null; },
    setItem(key,value) { records.set(key,String(value)); },
  };
}

test('recap captures up to three literal practical constraints and updates a corrected one', () => {
  const facts = mergeFacts([], 'I have been waiting for 3 weeks. I have $800 in cash. My friend offered to help.');
  assert.deepEqual(facts.map(fact => fact.category),['support','money','waiting']);
  assert.match(facts[2].text,/3 weeks/);
  assert.match(facts[1].text,/\$800/);
  assert.deepEqual(mergeFacts(facts,'Should I ask about a loan?'),facts);
  const updated = mergeFacts(facts, 'I received an interview reply today.');
  assert.deepEqual(differences(facts,updated),[{
    before:'I have been waiting for 3 weeks', after:'I received an interview reply today',
  }]);
  const burmese = mergeFacts([],'အကြောင်းပြန်တာကို ၃ ပတ် စောင့်နေတယ်။ ငွေ ၅ သိန်းပဲ ကျန်တယ်။ ၂၅ ရက်အထိ စောင့်မယ်။');
  assert.deepEqual(burmese.map(fact=>fact.category),['timing','money','waiting']);
  assert.deepEqual(mergeFacts([],'ငွေ ထပ်တောင်းသင့်လား။'),[]);
});

test('history reopens the same archetypes and preserves dated observations without raw optional birth fields', () => {
  const storage = memoryStorage();
  const facts = mergeFacts([],'I have been waiting for 3 weeks.');
  let entry = writeEntry(storage,createEntry(profile,choices,'sample',new Date('2025-10-01T10:30:00Z')));
  entry = writeEntry(storage,updateSnapshot(entry,{facts,stopDate:'2025-10-15',takeaway:'What is your next step?'}));
  entry = writeEntry(storage,addCheckIn(entry,{
    note:'I got an interview reply today.',
    stopDate:'2025-10-20',facts:mergeFacts(facts,'I got an interview reply today.'),
  },new Date('2025-10-08T10:30:00Z')));
  const history = listEntries(storage);
  const reopened = readEntry(storage,'sample');
  assert.deepEqual(history,[reopened]);
  assert.deepEqual(reopened.spread,choices);
  assert.equal(reopened.snapshots[0].stopDate,'2025-10-15');
  assert.equal(reopened.snapshots[1].stopDate,'2025-10-20');
  assert.equal(reopened.snapshots[0].takeaway,'What is your next step?');
  assert.equal(reopened.snapshots[1].date,'2025-10-08T10:30:00.000Z');
  assert.equal(makeReading(reopened.profile,choices,'en').chart.myanmar.weekdayIndex,7);
  const contents = storage.getItem(storage.key(0));
  for (const field of ['13:19','PRIVATE CITY','PRIVATE NAME','turns']) assert.ok(!contents.includes(field));
  assert.throws(() => writeEntry(storage,{...entry,version:1}),/another tab/);
  assert.ok(!validStopDate('2025-02-30'));
  assert.ok(validStopDate('2024-02-29'));
});

test('synthesis reflects the four calculations and can report tension or alignment', () => {
  const reading = makeReading(profile,choices,'en');
  const lines = synthesis(reading,'en');
  assert.match(lines.convergence,/Shared emphasis/);
  assert.match(lines.tension,/small move now.*review before committing/);
  assert.notEqual(synthesis(makeReading(profile,[1,3,78],'en'),'en').tension, lines.tension);
  assert.match(synthesis(reading,'my').tension,/စတင်|ဦးစား/);
});

test('share card uses exactly four system lines, a Green Light, a Guardrail and a disclaimer', () => {
  const read = makeReading(profile,choices,'en');
  const text = summaryCard({...read, turns:[{content:'PRIVATE CHAT'}], stopDate:'2025-10-15'},'en');
  const lines = text.split('\n');
  assert.equal(lines.length,7);
  assert.deepEqual(lines.slice(0,4).map(line => line.split(' — ')[0]),[
    'Myanmar MahaBote','Western Zodiac','Chinese Zodiac','Tarot',
  ]);
  assert.match(lines[4],/^Green Light/);
  assert.match(lines[5],/^Guardrail/);
  assert.match(lines[6],/reflection and entertainment/);
  for (const value of Object.values(profile)) assert.ok(!text.includes(value));
  assert.doesNotMatch(text,/PRIVATE CHAT|2025-10-15/);
  assert.match(summaryCard(read,'my'),/ကြိုပြင်ဆင်ချက်/);
});

test('history captures a short mentor takeaway rather than the response body', () => {
  assert.equal(mentorTakeaway({mode:'local',text:'Opening details.\n\nWhat can you check today?'},'en'),'What can you check today?');
  assert.doesNotMatch(mentorTakeaway({mode:'support',text:'PRIVATE CRISIS DETAILS'},'en'),/PRIVATE/);
});

