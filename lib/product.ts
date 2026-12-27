import { local } from './astrology.ts';
import type { Lang, Local } from './astrology.ts';
import type { makeReading } from './reading.ts';

type Reading = ReturnType<typeof makeReading>;
type Archetypes = readonly [Local, Local, Local, Local];
type Theme = 'initiative' | 'stability' | 'perspective' | 'connection';
type Direction = 'act' | 'review';
type Signal = readonly [Theme, Direction];

const themeNames: Record<Theme, Local> = {
  initiative:['taking initiative','ကိုယ်တိုင် စတင်လှုပ်ရှားခြင်း'],
  stability:['building stability','တည်ငြိမ်မှု တည်ဆောက်ခြင်း'],
  perspective:['checking assumptions','ကိုယ်ယူဆထားတာတွေ ပြန်စစ်ခြင်း'],
  connection:['working with others','တခြားသူတွေနဲ့ ပူးပေါင်းခြင်း'],
};
const systemNames: Archetypes = [
  ['Myanmar MahaBote','မြန်မာ မဟာဘုတ်'], ['Western Zodiac','အနောက်တိုင်းရာသီခွင်'],
  ['Chinese Zodiac','တရုတ်ရာသီခွင်'], ['Tarot','တားရော့'],
];
const houseSignals: Signal[] = [
  ['perspective','review'], ['initiative','act'], ['initiative','act'],
  ['connection','act'], ['perspective','review'], ['stability','review'], ['connection','review'],
];
const westernSignals: Record<string, Signal> = {
  fire:['initiative','act'], earth:['stability','review'],
  air:['perspective','act'], water:['connection','review'],
};
const chineseSignals: Record<string, Signal> = {
  Rat:['perspective','review'], Ox:['stability','review'], Tiger:['initiative','act'],
  Rabbit:['connection','review'], Dragon:['connection','act'], Snake:['perspective','review'],
  Horse:['initiative','act'], Goat:['connection','act'], Monkey:['perspective','act'],
  Rooster:['perspective','review'], Dog:['connection','review'], Pig:['connection','act'],
};
const majorSignals: Signal[] = [
  ['initiative','act'], ['initiative','act'], ['perspective','review'], ['connection','review'],
  ['stability','act'], ['connection','review'], ['connection','act'], ['initiative','act'],
  ['stability','review'], ['perspective','review'], ['perspective','review'], ['perspective','review'],
  ['perspective','review'], ['perspective','review'], ['stability','review'], ['perspective','review'],
  ['stability','act'], ['initiative','act'], ['perspective','review'], ['connection','act'],
  ['perspective','review'], ['stability','review'],
];
const suitThemes: Theme[] = ['initiative','connection','perspective','stability'];
const actionRanks = new Set([0,2,5,7,10,11]);

function tarotSignal(number: number): Signal {
  if (number <= 22) return majorSignals[number - 1];
  const offset = number - 23;
  return [suitThemes[Math.floor(offset / 14)], actionRanks.has(offset % 14) ? 'act' : 'review'];
}

export function synthesis(reading: Reading, lang: Lang) {
  const {chart, cards} = reading;
  const [past, present, future] = cards.map(card => {
    const [theme,direction] = tarotSignal(card.number);
    return [theme,card.orientation === 'reversed' ? 'review' : direction] as const;
  });
  const tarotThemes = new Set<Theme>([present[0]]);
  if (past[0] === future[0]) tarotThemes.add(past[0]);
  const [house, western, chinese] = [
    houseSignals[chart.myanmar.mahaBote.remainder],
    westernSignals[chart.western.element],
    chineseSignals[chart.chinese.animal[0]],
  ];
  const directions = [house[1], western[1], chinese[1], present[1]];
  const themes = [new Set([house[0]]), new Set([western[0]]), new Set([chinese[0]]), tarotThemes];
  const t = (pair: Local) => local(pair, lang);
  const my = lang === 'my';
  const list = (values: string[]) => new Intl.ListFormat(lang, {style:'short'}).format(values);
  const joinSystems = (ids: number[]) => list(ids.map(index => t(systemNames[index])));
  const repeated = (Object.keys(themeNames) as Theme[]).map(theme => ({
    theme, ids:themes.flatMap((entry, index) => entry.has(theme) ? [index] : []),
  })).filter(item => item.ids.length > 1).sort((a,b) => b.ids.length - a.ids.length);
  const both = repeated.slice(0,2).map(({theme, ids}) => `${t(themeNames[theme])} (${joinSystems(ids)})`);
  const active = directions.flatMap((value,index) => value === 'act' ? [index] : []);
  const slower = directions.flatMap((value,index) => value === 'review' ? [index] : []);
  return {
    leading: repeated[0] ? t(themeNames[repeated[0].theme]) : '',
    mixed:active.length > 0 && slower.length > 0,
    convergence:both.length ? (my ? `${both.join('၊ ')} ကို စနစ်တစ်ခုထက်ပိုပြီး အလေးပေးပါတယ်။` : `Shared emphasis on ${both.join(' and ')}.`)
      : t(['No single theme repeats across these four readings.','ဒီဖတ်ချက်လေးမျိုးမှာ ထပ်တူ ပေါ်နေတဲ့ အဓိကအချက် မရှိပါ။']),
    tension:active.length && slower.length
      ? (my ? `${joinSystems(active)} က ခြေလှမ်းအသေးတစ်ခု စဖို့ ဦးစားပေးပြီး ${joinSystems(slower)} က ကတိမပေးခင် ပြန်စစ်ဖို့ ဦးစားပေးပါတယ်။`
        : `${joinSystems(active)} ${active.length === 1 ? 'favors' : 'favor'} a small move now, while ${joinSystems(slower)} ${slower.length === 1 ? 'favors' : 'favor'} a review before committing.`)
      : directions[0] === 'act'
        ? t(['No timing conflict here. All four favor a small, reversible step.','အချိန်ရွေးပုံ မကွဲပါ။ လေးမျိုးစလုံးက ပြန်ပြင်လို့ရတဲ့ ခြေလှမ်းအသေးတစ်ခု စဖို့ ဦးစားပေးပါတယ်။'])
        : t(['No timing conflict here. All four favor checking before committing.','အချိန်ရွေးပုံ မကွဲပါ။ လေးမျိုးစလုံးက ကတိမပေးခင် ပြန်စစ်ဖို့ ဦးစားပေးပါတယ်။']),
  };
}

export function grandSynthesis(reading: Reading, lang: Lang) {
  const {chart, cards, topic} = reading;
  const themes = synthesis(reading,lang);
  const t = (pair: Local) => local(pair,lang);
  const house = t(chart.myanmar.mahaBote.house);
  const western = t(chart.western.sign);
  const animal = t(chart.chinese.animal);
  const [past,present,future] = cards.map(card => t(card.name));
  const core = t(cards[1].meaning);
  const my = lang === 'my';
  return {
    convergence:my
      ? `${themes.convergence} ထပ်တွေ့တဲ့အမြင်ကို လက်ရှိကတ် «${present}» ရဲ့ ${core} နဲ့ တွဲကြည့်ပါ။ ကိုယ်တကယ် တွေ့ခဲ့တာတစ်ခုကို မှတ်ပြီး အဲဒါက ဒီဖတ်ချက်နဲ့ ဘယ်လောက် နီးစပ်သလဲ စစ်ပါ။`
      : `${themes.convergence} Compare that pattern with the present card’s theme of ${core}. Look for one incident where the same behavior actually helped you so the overlap can inform a concrete decision.`,
    tension:themes.mixed
      ? (my ? `${themes.tension} ပြန်လှည့်ရလွယ်တဲ့ အစမ်းခြေလှမ်းတစ်ခု စနိုင်သေးပေမဲ့ အချိန်၊ ငွေ၊ ဆက်ဆံရေးအပေါ် ပိုကြီးတဲ့ ကတိကိုတော့ လိုအပ်တဲ့ အချက် စုံမှ ပေးပါ။`
        : `${themes.tension} Resolve the difference by separating a reversible test from a commitment. You can gather information now and set a clear condition for spending more time or money later.`)
      : (my ? `${themes.tension} လက်တွေ့ အခြေအနေမှာ ဒီနည်း အလုပ်ဖြစ်နေသလားဆိုတာ ပြန်ကြည့်မယ့် ရက်တစ်ရက်နဲ့ မြင်နိုင်တဲ့ အချက်တစ်ခု သတ်မှတ်ပါ။`
        : `${themes.tension} Give the shared approach a review date and define the evidence that would tell you to change direction.`),
    verdict: my ? [
      themes.leading ? `${themes.leading} က စနစ်တွေကြား ထပ်ပေါ်ပါတယ်။ အချိန်၊ ငွေ ဒါမှမဟုတ် ယုံကြည်မှု အများကြီး မသုံးဘဲ လုပ်နိုင်မယ့် အပိုင်းမှာ အရင်သုံးကြည့်ပါ။`
        : `လက်ရှိကတ် «${present}» က ${core} ကို ပြန်ကြည့်ဖို့ ဖိတ်ခေါ်ပါတယ်။ တစ်ခုတည်းသော လမ်းကို အလျင်ဆုံးဖြတ်မယ့်အစား စမ်းကြည့်လို့ရတဲ့ ရွေးစရာတစ်ခုကို ရှာပါ။`,
      themes.mixed ? `ရှေ့တိုးချင်စိတ်နဲ့ ပြန်စစ်ဖို့ လိုတာ နှစ်ဘက်စလုံးရှိပါတယ်။ ${t(topic.risk)}`
        : `အလေးပေးချက်တွေ တူနေတာက လက်တွေ့အဖြေ ရပြီးသားလို့ မဆိုလိုပါ။ ${t(topic.risk)}`,
      `${t(topic.step)} ဘယ်အချက် မပြောင်းရင် ရှေ့ဆက်ပုံ ပြင်မလဲ ကြိုသတ်မှတ်ပါ။`,
    ] : [
      themes.leading ? `Several systems return to ${themes.leading}. Apply it first where you can learn something without a large commitment of time, money, or trust.`
        : `The present card, ${present}, invites you to look at ${core}. Start with one option you can test while keeping other possibilities open.`,
      themes.mixed ? `Initiative and verification both matter here. ${t(topic.risk)}`
        : `The readings share an emphasis, but the outcome still depends on what actually happens. ${t(topic.risk)}`,
      `${t(topic.step)} Decide in advance which missing result would make you change course.`,
    ],
    conclusion: my
      ? `မြန်မာ ${house} အိမ်က ဖိအားကို ကိုင်တွယ်ပုံ၊ ${western} က အလုပ်စတင်ပြီး အရှိန်ညှိပုံ၊ တရုတ် ${animal} နှစ်ဖွားက အချိန်နဲ့ အရင်းအမြစ် ထိန်းပုံကို ပြန်ကြည့်စေပါတယ်။ «${past}» က အတိတ်အလေ့အကျင့်ကို၊ «${present}» က လက်ရှိ ${core} ကို၊ «${future}» က ကိုယ်ရွေးနိုင်တဲ့ နောက်ခြေလှမ်းကို စဉ်းစားစေပါတယ်။ ဖတ်ချက်တွေကို လက်တွေ့အချက်အလက်နဲ့ တွဲကြည့်ပါ။ ကိုယ်ထိန်းနိုင်တာ တစ်ခုကို လုပ်ပြီး သတ်မှတ်ထားတဲ့ရက်မှာ အဖြစ်အပျက်အတိုင်း ပြန်ဆုံးဖြတ်ပါ။`
      : `The ${house} MahaBote house gives you a lens on how you handle pressure. ${western} adds a lens on pace, and the ${animal} on timing and resources. In the spread, ${past} points back to a habit you can examine, ${present} brings ${core} into focus, and ${future} is a possible direction to test. Check the symbols against the facts in front of you. Take one step you control, then use your review date to decide what the results justify.`,
  };
}

export function summaryCard(reading: Reading, lang: Lang) {
  const t = (pair: Local) => local(pair, lang);
  const {chart, cards} = reading;
  const labels = [
    t(chart.myanmar.mahaBote.house), t(chart.western.sign), t(chart.chinese.animal),
    cards.map(card => t(card.name)).join(' · '),
  ];
  // Only computed labels and authored lines enter the share payload.
  const green = t(cards[1].meaning);
  return [
    ...systemNames.map((name, index) => `${t(name)} — ${labels[index]}`),
    lang === 'my' ? `အားပေးချက် — ${green} ကို လက်ရှိကိစ္စမှာ အသုံးချနိုင်မယ့် အပိုင်းကို ရှာကြည့်ပါ။`
      : `Green Light — Look for a way to practice ${green} in the choice ahead.`,
    t(['Guardrail — Choose one small, reversible step and set a date to review it.','ကြိုပြင်ဆင်ချက် — ပြန်ပြင်လို့ရတဲ့ ခြေလှမ်းအသေးတစ်ခု ရွေးပြီး ပြန်သုံးသပ်မယ့်ရက် သတ်မှတ်ပါ။']),
    t(['For reflection and entertainment.','ကိုယ့်ကိုယ်ကို ပြန်သုံးသပ်ဖို့နဲ့ ဖျော်ဖြေရေးအတွက်သာ ဖြစ်ပါတယ်။']),
  ].join('\n');
}

const factPatterns = {
  timing: /\b(?:stop date|deadline|cut[- ]?off|(?:stop|follow up|decide|pause|walk away|give (?:it|them|myself))\b.{0,45}\b(?:by|on|until|in|if)|set.{0,25}\bdate)\b|(?:နောက်ဆုံးရက်|ရပ်မယ့်ရက်|ရပ်မဲ့ရက်|သတ်မှတ်ရက်|ရက်အထိ|ပြန်မေးမယ်)/iu,
  money: /\b(?:runway|cash|money|budget|rent|salary|debt|savings|funds?|income|expenses?)\b|ငွေ|ပိုက်ဆံ|လစာ|အကြွေး|အသုံးစရိတ်|လခ/iu,
  support: /\b(?:help(?:ed|ing)?|support(?:ed|ing)?|referred|referral|lend|loaned|cover(?:ed|ing)?|introduced)\b|အကူအညီ|ကူညီ|ထောက်ပံ့|မိတ်ဆက်ပေး|ကူပေး/iu,
  waiting: /\b(?:wait(?:ed|ing)?|reply|replies|response|pending|interview(?:ed)?|offer|heard back|applied|application|follow[- ]?up|delay(?:ed)?|hiring)\b|စောင့်|အကြောင်း.{0,5}ပြန်|အင်တာဗျူး|လျှောက်ထား|နောက်ကျ/iu,
};
type Category = keyof typeof factPatterns;
export type Fact = {category:Category; text:string};
const clauses = /[;\n!?။]+|\.(?=\s|$)|(?:,\s*|\s+(?:and|but)\s+)(?=(?:I\b|my\b|we\b|they\b|there\b))/iu;
const uncertain = /^(?:what\b|when\b|how\b|should\b|could\b|would\b|can\b|will\b|is\b|are\b|do\b|may\b|if\b|maybe\b|suppose\b|imagine\b|hypothetically\b)|(?:\b(?:if i|might|maybe|could potentially)\b|မလား$|ရမလဲ$|သင့်လား$|လို့ထင်)/iu;
const detailLimit = 200;
export function shortText(text: string, limit: number) {
  const clean = text.replace(/\s+/gu,' ').trim();
  return clean.length > limit ? clean.slice(0,limit - 1).trimEnd() + '…' : clean;
}

export function mergeFacts(previous: Fact[], text: string): Fact[] {
  let updated = [...previous];
  // Consider only observations, constraints, and stated plans from the user.
  // Keep the clause itself rather than inferring dates or amounts.
  for (const sentence of text.match(/[^!?။\n]+[!?။\n]?/gu) ?? []) {
    if (sentence.endsWith('?') || /(?:မလား|ရမလဲ|သင့်လား)[။\s]*$/u.test(sentence)) continue;
    for (const fragment of sentence.split(clauses)) {
      const value = fragment.trim();
      if (!value || uncertain.test(value)) continue;
      const matching = (Object.keys(factPatterns) as Category[]).filter(category => factPatterns[category].test(value));
      if (!matching.length) continue;
      const entry: Fact = {category:matching[0], text:shortText(value,detailLimit)};
      updated = [entry,...updated.filter(item => item.category !== entry.category && item.text !== entry.text)];
    }
  }
  return updated.slice(0,3);
}

export function validFact(value: unknown): value is Fact {
  if (!value || typeof value !== 'object') return false;
  const {category, text} = value as Record<string, unknown>;
  return typeof category === 'string' && Object.hasOwn(factPatterns,category)
    && typeof text === 'string' && text.length > 0 && text.length <= detailLimit;
}

export function differences(before: Fact[], after: Fact[]) {
  return after.flatMap(fact => {
    const earlier = before.find(item => item.category === fact.category);
    return earlier?.text === fact.text ? [] : [{before:earlier?.text ?? '', after:fact.text}];
  });
}

export function mentorTakeaway(reply: {text:string;mode:string}, lang: Lang) {
  if (reply.mode === 'support') {
    return local(['Pause the reading and reach out for real-world support.','ဖတ်ချက်ကို ခဏရပ်ပြီး သင့်အနီးအနားက လက်တွေ့ အကူအညီကို တောင်းပါ။'],lang);
  }
  const finalParagraph = reply.text.trim().split(/\n\s*\n/u).at(-1) ?? '';
  return shortText(finalParagraph.split(/(?<=[.!?။])\s+/u).at(-1) ?? '',260);
}

