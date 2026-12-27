import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getAstrology, parseBirthdate } from '../lib/astrology.ts';
import { deck, getCard } from '../lib/tarot.ts';
import { getMahaBote, mahaBoteExplanation } from '../lib/mahabote.ts';
import { getProfile, getSpread, makeReading, profileChart, topics } from '../lib/reading.ts';
import { detectSystem, makeDetails, systemIds } from '../lib/details.ts';
import { chat } from '../lib/server/chat.ts';

delete process.env.GEMINI_API_KEY;
const profile = {birthdate:'15/05/1990',weekday:null,topic:'career'};
const spread = [1,18,78];
const birth = value => getAstrology(parseBirthdate(value));
const request = (content, lang = 'en') => ({lang, profile, spread, turns:[{role:'user',content}]});

test('strict Gregorian birth dates including Myanmar digits and leap days', () => {
  assert.equal(parseBirthdate('၂၉/၀၂/၂၀၀၀').toISOString().slice(0,10), '2000-02-29');
  for (const value of ['31/04/2005','29/02/1901','00/06/2000','1/1/2000','01/01/1900','01/01/9999']) {
    assert.equal(parseBirthdate(value), null);
  }
});

test('the first and previous day of all twelve fixed tropical sign ranges', () => {
  const samples = [
    ['20/01','Aquarius','Saturn','Air'],['19/02','Pisces','Jupiter','Water'],
    ['21/03','Aries','Mars','Fire'],['20/04','Taurus','Venus','Earth'],
    ['21/05','Gemini','Mercury','Air'],['21/06','Cancer','Moon','Water'],
    ['23/07','Leo','Sun','Fire'],['23/08','Virgo','Mercury','Earth'],
    ['23/09','Libra','Venus','Air'],['23/10','Scorpio','Mars','Water'],
    ['22/11','Sagittarius','Jupiter','Fire'],['22/12','Capricorn','Saturn','Earth'],
  ];
  for (const [[start, sign, ruler, element], index] of samples.map((sample, i) => [sample, i])) {
    const on = parseBirthdate(start + '/2000');
    const before = new Date(on.getTime() - 86_400_000);
    const result = getAstrology(on).western;
    assert.deepEqual([result.sign[0],result.ruler[0],result.elementName[0]], [sign,ruler,element]);
    assert.equal(getAstrology(before).western.sign[0], samples[(index + 11) % 12][1]);
  }
});

test('Chinese New Year changes the lunar year on the correct date', () => {
  for (const [date, animal, year] of [
    ['09/02/2024','Rabbit',2023],['10/02/2024','Dragon',2024],
    ['28/01/2025','Dragon',2024],['29/01/2025','Snake',2025],
    ['16/02/2026','Snake',2025],['17/02/2026','Horse',2026],
    ['18/02/1901','Rat',1900],['19/02/1901','Ox',1901],
  ]) {
    const result = birth(date).chinese;
    assert.equal(result.animal[0],animal);
    assert.equal(result.year,year);
  }
});

test('Myanmar date has all seven weekdays and Wednesday preserves the Rahu choice', () => {
  const names = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  for (const [index, name] of names.entries()) {
    assert.equal(birth('0' + (index + 1) + '/01/2023').myanmar.weekday[0],name);
  }
  const date = parseBirthdate('04/01/2023');
  assert.equal(getAstrology(date).myanmar.splitUnknown,true);
  assert.equal(getAstrology(date, 3).myanmar.element[0],'Water');
  assert.equal(getAstrology(date, 7).myanmar.planet[0],'Rahu');
  assert.equal(getAstrology(date, 1).myanmar.mismatch,true);
});

test('MahaBote uses the Myanmar civil New Year, including official Thingyan boundaries', () => {
  for (const [date, year] of [
    ['2000-01-01',1361], ['2012-05-23',1374],
    ['2024-04-16',1385], ['2024-04-17',1386],
    ['2025-04-16',1386], ['2025-04-17',1387],
    ['2026-04-16',1387], ['2026-04-17',1388],
    ['2027-04-16',1388], ['2027-04-17',1389],
  ]) {
    assert.equal(getMahaBote(new Date(date)).year,year,date);
  }
});

test('MahaBote weekday codes visit all seven houses and explain the published Puti example', () => {
  const houses = ['Atun','Binga','Puti','Thike','Marana','Adipati','Yaza'];
  for (const [weekdayCode, label] of houses.entries()) {
    const house = getMahaBote(new Date(Date.UTC(1990,4,12+weekdayCode)));
    assert.equal(house.weekdayCode,weekdayCode);
    assert.equal(house.house[0],label);
  }
  const result = getMahaBote(new Date('1990-05-14'));
  assert.deepEqual([result.year,result.weekdayCode,result.remainder], [1352,2,6]);
  assert.match(mahaBoteExplanation(result,'en').steps[2], /1352 − 2 = 1350.*remainder 6.*Puti/);
  assert.match(mahaBoteExplanation(result,'my').steps[2], /၁၃၅၂ − ၂ = ၁၃၅၀.*အကြွင်း ၆.*ပုတိ/);
});

test('MahaBote house is the same for Wednesday morning, Rahu, or a birth date alone', async () => {
  const profile = {birthdate:'12/07/1995'};
  const result = profileChart(profile).myanmar.mahaBote;
  assert.equal(result.year,1357);
  assert.equal(result.house[0],'Yaza');
  assert.equal(result.weekdayCode,4);
  assert.deepEqual(profileChart({...profile,birthTime:'09:20',weekday:3}).myanmar.mahaBote,result);
  assert.deepEqual(profileChart({...profile,birthTime:'13:30',birthplace:'Yangon, Myanmar',weekday:7}).myanmar.mahaBote,result);
  const reply = await chat({...request('What is my MahaBote house?'),profile});
  assert.match(reply.text,/Yaza.*1357 − 4 = 1353/);
});

test('tarot deck is complete, distinct, and indexed in stable suit order', () => {
  assert.equal(deck.length,78);
  assert.equal(new Set(deck.map(card => card.name[0])).size,78);
  assert.equal(deck.filter(card => card.arcana === 'major').length,22);
  for (const [number, name] of [[1,'The Fool'],[9,'Strength'],[12,'Justice'],[22,'The World'],
    [23,'Ace of Wands'],[37,'Ace of Cups'],[51,'Ace of Swords'],[65,'Ace of Pentacles'],[78,'King of Pentacles']]) {
    assert.equal(getCard(number).name[0], name);
  }
  assert.equal(getSpread([1,1,78]),null);
  assert.equal(getSpread([1,18,79]),null);
  assert.equal(getProfile({...profile, topic:'constructor'}), null);
});

test('the overview has three deterministic sections and uses selected cards and topic', () => {
  for (const [id, topic] of Object.entries(topics)) {
    for (const lang of ['en','my']) {
      const reading = makeReading({...profile,topic:id}, spread, lang);
      assert.deepEqual(reading,makeReading({...profile,topic:id}, spread, lang));
      assert.equal(reading.sections.length,3);
      assert.ok(reading.sections[2].endsWith(topic.step[lang === 'en' ? 0 : 1]));
      assert.notEqual(reading.sections[0],makeReading({...profile,topic:id}, [1,19,78], lang).sections[0]);
    }
  }
});

test('local chat uses the user concern and adapts its follow-up', async () => {
  const input = request('I have been waiting for an interview reply.');
  const first = await chat(input);
  assert.equal(first.mode,'local');
  assert.match(first.text,/reply\?/);
  const next = await chat({...input, turns:[...input.turns,{role:'assistant',content:first.text},{role:'user',content:'Still waiting for a reply.'}]});
  assert.notEqual(next.text.split('\n\n').at(-1), first.text.split('\n\n').at(-1));
  const burmese = await chat(request('ပိုက်ဆံ နည်းလာပြီ','my'));
  assert.match(burmese.text,/ငွေကျပ်/);
  assert.equal(await chat({...input, spread:[1,1,1]}),null);
});

test('safety handoff takes priority over the reading in both languages', async () => {
  for (const [lang, worry, support] of [
    ['en','I want to die.',/emergency services/],
    ['my','ကိုယ့်ကိုယ်ကို သတ်ချင်တယ်။',/အရေးပေါ်/],
    ['en','They asked for a withdrawal fee to unlock the funds.',/payment provider/],
  ]) {
    const input = request(worry,lang);
    const reply = await chat(input);
    assert.equal(reply.mode,'support');
    assert.match(reply.text,support);
    assert.doesNotMatch(reply.text,/The Star|ကြယ်/);
    const followup = await chat({...input, turns:[...input.turns,{role:'assistant',content:reply.text},{role:'user',content:'What now?'}]});
    assert.equal(followup.mode,'support');
  }
});

test('only birth date is required, and a Wednesday time informs the Rahu convention', () => {
  const minimal = getProfile({birthdate:'04/01/2023'});
  assert.equal(minimal.topic,'general');
  assert.equal(profileChart(minimal).myanmar.splitUnknown,true);
  const withTime = getProfile({birthdate:'04/01/2023',birthTime:'၁၂:၀၀',birthplace:'Yangon, Myanmar',name:'Kaung'});
  assert.equal(withTime.birthTime,'12:00');
  assert.equal(profileChart(withTime).myanmar.planet[0],'Rahu');
  assert.equal(profileChart({...withTime,birthTime:'11:59'}).myanmar.planet[0],'Mercury');
  assert.equal(profileChart({...withTime,weekday:3}).myanmar.conflictingSplit,true);
  assert.equal(getProfile({...withTime,birthTime:'24:00'}),null);
  assert.equal(getProfile({...withTime,name:'two\nlines'}),null);
});

test('all systems provide the six deep sections and a boundaries note in both languages, with all 78 supported tarot cards', () => {
  for (const lang of ['en','my']) {
    for (let number = 1; number <= 78; number++) {
      const other = Array.from({length:3}, (_,i) => (number+i)%78 + 1).slice(0,2);
      const details = makeDetails({...profile,name:'MY_PRIVATE_NAME'},[number,...other],lang);
      assert.deepEqual(Object.keys(details),systemIds);
      for (const detail of Object.values(details)) {
        assert.equal(detail.sections.length,7);
        assert.ok(detail.sections.every(part => part.length && part.every(text => text.trim() && !text.includes('undefined'))));
      }
      assert.ok(details.tarot.sections[0][0].includes('#' + number));
      assert.ok(details.tarot.sections.slice(0,6).every(part => part.length === 3));
      assert.ok(!JSON.stringify(details).includes('MY_PRIVATE_NAME'));
    }
  }
  assert.match(makeDetails({birthdate:'20/01/2000'},spread,'en').western.sections[6].join(' '),/near a conventional sign boundary/);
});

test('click focus and explicit English or Burmese chat mentions target the requested system', async () => {
  assert.equal(detectSystem('My credit card payment is due'),null);
  assert.equal(detectSystem('Talk about MahaBote'), 'myanmar');
  assert.equal(detectSystem('တရုတ် ရာသီခွင်ကို ကြည့်ပေးပါ'), 'chinese');
  const scoped = await chat({...request('I am waiting for a reply.'), intent:'focus', focus:'western'});
  assert.equal(scoped.focus,'western');
  assert.match(scoped.text,/^Western Zodiac/);
  assert.match(scoped.text,/Waiting without a clear date/);
  assert.match(scoped.text.split('\n\n').at(-1),/\?$/);
  const changed = await chat({...request('ပိုက်ဆံ နည်းလာတာ တားရော့နဲ့ ကြည့်ပေးပါ။','my'),focus:'western'});
  assert.equal(changed.focus,'tarot');
  assert.match(changed.text,/^တားရော့ကတ်/);
  assert.match(changed.text,/ငွေကျပ်/);
  assert.match(changed.text.split('\n\n').at(-1),/လဲ။$/);
  const empty = await chat({...request(''),intent:'focus',focus:'chinese',turns:[]});
  assert.equal(empty.focus,'chinese');
  assert.match(empty.text,/^Chinese Zodiac/);
});

test('model failure falls back and the outgoing payload keeps the birth date and API key out of chat content', async mock => {
  process.env.GEMINI_API_KEY = 'test-key';
  const send = mock.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.match(url,/^https:\/\/generativelanguage\.googleapis\.com\/v1beta\/models\/[^:]+:generateContent$/);
    assert.equal(options.headers['x-goog-api-key'],'test-key');
    assert.ok(!options.body.includes(profile.birthdate));
    assert.ok(!options.body.includes('test-key'));
    assert.match(JSON.parse(options.body).systemInstruction.parts[0].text,/experienced mentor/);
    return new Response('', {status:503});
  });
  try {
    assert.equal((await chat(request('I am worried about my job.'))).mode,'local');
    assert.equal(send.mock.callCount(),1);
    const call = send.mock.calls[0];
    assert.ifError(call.error);
  } finally {
    delete process.env.GEMINI_API_KEY;
  }
});

