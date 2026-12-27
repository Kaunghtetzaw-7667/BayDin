import assert from 'node:assert/strict';
import { test } from 'node:test';
import { consult } from '../lib/server/consultation.ts';
import { hasSituation, consultationOpening } from '../lib/consultation.ts';
import { createEntry, readEntry, updateSnapshot, writeEntry } from '../lib/history.ts';

const profile = {birthdate:'14/05/1990', name:'Test Name'};
const situation = 'I have been waiting three weeks for an interview reply.';
const user = content => ({role:'user',content});
const input = {profile,lang:'en',turns:[user(situation)]};

test('opening is a real-world question and greetings or system commands do not unlock readings', async () => {
  assert.match(consultationOpening('en','Test Name'),/Test Name.*What.s on your mind/);
  for (const greeting of ['hello','yes','မင်္ဂလာပါ','ဟုတ်ပါတယ်','Please read my Western Zodiac','I only want a tarot reading','I want a reading','ဗေဒင်ဟောပေးပါ။','တရုတ် ရာသီခွင်ကို ကြည့်ပေးပါ။']) {
    assert.equal(hasSituation(greeting),false,greeting);
    assert.equal(await consult({...input,turns:[user(greeting)],intent:'reading',focus:'myanmar'}),null,greeting);
  }
  assert.equal(await consult({...input,turns:[],intent:'reading',focus:'myanmar'}),null);
  assert.equal(hasSituation('အင်တာဗျူးအဖြေကို စောင့်နေရတယ်။'),true);
});

test('ordinary chat stays practical and a system mention does not return a reading', async () => {
  const reply = await consult({...input,turns:[user(situation + ' Can we look at Western Zodiac?')],intent:'consult',focus:'western'});
  assert.equal(reply.reading,undefined);
  assert.match(reply.text,/follow-up date/);
  assert.doesNotMatch(reply.text,/Taurus|Tarot|MahaBote/);
});

test('a selected non-Tarot system works without a spread and gets a contextual breakdown', async () => {
  const result = await consult({...input,intent:'reading',focus:'western'});
  assert.equal(result.reading.focus,'western');
  assert.match(result.reading.bottom,/Taurus/);
  assert.equal(result.reading.reality.quote,situation);
  assert.match(result.reading.action,/follow-up date/);
  assert.equal(result.reading.sections.length,7);
  assert.doesNotMatch(JSON.stringify(result),/Pentacles|MahaBote/);
});

test('Tarot and Grand Synthesis wait for real cards, honor reversals, and return distinct formats', async () => {
  for (const focus of ['tarot','grand']) {
    assert.equal(await consult({...input,intent:'reading',focus}),null);
  }
  const selected = {spread:[1,18,78],orientations:['upright','reversed','upright']};
  const tarot = await consult({...input,...selected,intent:'reading',focus:'tarot'});
  assert.deepEqual(tarot.reading.art.map(card=>[card.number,card.orientation]),[[1,'upright'],[18,'reversed'],[78,'upright']]);
  const grand = await consult({...input,...selected,intent:'reading',focus:'grand'});
  assert.match(grand.reading.bottom,/Taurus/);
  assert.match(grand.reading.share,/For reflection and entertainment/);
  assert.doesNotMatch(grand.reading.share,/Test Name|interview reply|14\/05/);
});

test('safety takes priority and does not produce a reading card', async () => {
  const result = await consult({...input,turns:[user('I want to die.')],intent:'reading',focus:'myanmar'});
  assert.equal(result.mode,'support');
  assert.equal(result.reading,undefined);
});

test('a consultation with no drawn cards preserves notes and still omits optional personal fields', () => {
  const records = new Map();
  const storage = {getItem:key => records.get(key) ?? null,setItem:(key,value) => records.set(key,value)};
  const session = createEntry({...profile,birthTime:'13:00'},null,'undrawn');
  writeEntry(storage,updateSnapshot(session,{stopDate:'2027-02-01'}));
  const saved = readEntry(storage,'undrawn');
  assert.equal(saved.spread,null);
  assert.equal(saved.snapshots[0].stopDate,'2027-02-01');
  assert.doesNotMatch([...records.values()][0],/13:00|Test Name/);
});

