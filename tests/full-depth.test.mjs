import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getAstrology, parseBirthdate } from '../lib/astrology.ts';
import { makeDetails, detectSystem, detailLabels } from '../lib/details.ts';
import { makeReading } from '../lib/reading.ts';
import { grandSynthesis, summaryCard } from '../lib/product.ts';
import { deck, getCard, getOrientations, uprightSpread } from '../lib/tarotDeck.ts';
import { createEntry, readEntry, writeEntry } from '../lib/history.ts';
import { chat } from '../lib/server/chat.ts';

const profile = {birthdate:'14/05/1990',topic:'career'};
const choice = [1,18,78];
const mixed = ['upright','reversed','upright'];

test('all 78 cards have stable picker numbers, canonical Arcana metadata, and distinct reversal meanings', () => {
  assert.equal(deck.length,78);
  assert.deepEqual(deck.slice(0,22).map(card => card.majorNumber),Array.from({length:22},(_,i) => i));
  assert.equal(deck[0].name[0],'The Fool');
  assert.equal(deck[21].name[0],'The World');
  for (const [index,suit] of ['Wands','Cups','Swords','Pentacles'].entries()) {
    const cards = deck.slice(22 + index * 14,36 + index * 14);
    assert.equal(cards.length,14);
    assert.ok(cards.every(card => card.arcana === 'minor' && card.majorNumber === null && card.suit[0] === suit));
    assert.equal(cards.at(-1).name[0],'King of ' + suit);
  }
  for (const card of deck) {
    assert.equal(getCard(card.number),card);
    for (const lang of [0,1]) {
      assert.ok(card.reversedMeaning[lang].trim());
      assert.notEqual(card.reversedMeaning[lang], card.meaning[lang]);
    }
  }
  assert.equal(getOrientations(['upright','invalid','upright']),null);
});

test('Western modalities and Chinese year stem metadata are derived from the date', () => {
  for (const [date, modality] of [['21/03/2000','Cardinal'],['05/05/2000','Fixed'],['01/06/2000','Mutable'],['04/01/2000','Cardinal']]) {
    assert.equal(getAstrology(parseBirthdate(date)).western.modality[0],modality);
  }
  for (const [date, expected] of [
    ['09/02/2024',['Rabbit','Water','Yin']],
    ['10/02/2024',['Dragon','Wood','Yang']],
    ['28/01/2025',['Dragon','Wood','Yang']],
    ['29/01/2025',['Snake','Wood','Yin']],
  ]) {
    const {animal,element,polarity} = getAstrology(parseBirthdate(date)).chinese;
    assert.deepEqual([animal[0],element[0],polarity[0]],expected);
  }
});

test('all four systems have six substantive sections in Burmese and English, and Tarot responds to reversals', () => {
  assert.equal(detailLabels.length,7);
  for (const lang of ['my','en']) {
    const details = makeDetails(profile,choice,lang,mixed);
    for (const detail of Object.values(details)) {
      for (const section of detail.sections.slice(0,6)) {
        assert.ok(section.join(' ').length > 95);
      }
    }
    const present = details.tarot.cards[1];
    assert.equal(present.orientation,lang === 'en' ? 'Reversed' : 'ပြောင်းပြန်');
    assert.equal(present.meaning,getCard(18).reversedMeaning[lang === 'en' ? 0 : 1]);
    assert.equal(present.sections.length,6);
    assert.notEqual(present.sections[5][0],makeDetails(profile,choice,lang).tarot.cards[1].sections[5][0]);
  }
  assert.match(makeDetails({birthdate:'17/04/2024'},choice,'en').myanmar.sections[6].join(' '),/near the Myanmar year change/);
});

test('Grand Synthesis is grounded in the actual houses, signs, cards, and selected topic', () => {
  const reading = makeReading(profile,choice,'en',mixed);
  const grand = grandSynthesis(reading,'en');
  for (const label of ['Puti','Taurus','Horse','The Fool','The Star','King of Pentacles']) {
    assert.ok(grand.conclusion.includes(label),label);
  }
  assert.equal(grand.verdict.length,3);
  assert.match(grand.verdict[2],/follow-up date/);
  assert.match(grand.convergence,/Shared|No single/);
  assert.doesNotMatch(summaryCard(reading,'en'),/1990/);
  assert.match(grandSynthesis(makeReading(profile,choice,'my',mixed),'my').conclusion,/ပုတိ/);
});

test('saved orientations round-trip and older sessions default to upright without losing the stop date', () => {
  const data = new Map();
  const storage = {getItem:key => data.get(key) ?? null, setItem:(key,value) => data.set(key,value)};
  const entry = createEntry(profile,choice,'test',new Date('2026-01-01T01:00Z'),mixed);
  entry.snapshots[0].stopDate = '2026-02-15';
  writeEntry(storage,entry);
  assert.deepEqual(readEntry(storage,'test').orientations,mixed);
  const [key, raw] = [...data.entries()][0];
  const legacy = JSON.parse(raw);
  delete legacy.orientations;
  data.set(key,JSON.stringify(legacy));
  assert.deepEqual(readEntry(storage,'test').orientations,uprightSpread);
  assert.equal(readEntry(storage,'test').snapshots[0].stopDate,'2026-02-15');
});

test('mentor can open Grand Synthesis and use a reversed spread without an API key', async () => {
  assert.equal(detectSystem('Please use the Grand Synthesis'), 'grand');
  assert.equal(detectSystem('ပေါင်းစည်းသုံးသပ်ချက်ကို ပြောပါ'), 'grand');
  const coach = await chat({lang:'en',profile,spread:choice,orientations:mixed,focus:'grand',
    turns:[{role:'user',content:'I am still waiting for an employer reply.'}]});
  assert.equal(coach.focus,'grand');
  assert.match(coach.text,/^Grand Synthesis/);
  assert.match(coach.text,/discouragement that needs a realistic sign of progress/);
  assert.match(coach.text,/Waiting without a clear date/);
  assert.match(coach.text,/\?$/);
  assert.equal(await chat({lang:'en',profile,spread:choice,orientations:['invalid'],intent:'focus',focus:'grand',turns:[]}),null);
});

