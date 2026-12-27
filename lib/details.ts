import { getAstrology, local } from './astrology.ts';
import type { Lang, Local } from './astrology.ts';
import { profileChart, readingTopic } from './reading.ts';
import { getMahaBote, mahaBoteExplanation } from './mahabote.ts';
import type { Profile, Spread } from './reading.ts';
import { getCard, orient, majorLabel, minorLabel, orientationLabels, uprightSpread } from './tarotDeck.ts';
import type { DrawnCard, Orientations } from './tarotDeck.ts';
import { chineseThemes, splitWednesday, weekdayThemes, westernThemes } from './system-themes.ts';

export const systems = {
  myanmar: ['Myanmar MahaBote / Day-Element','မြန်မာ မဟာဘုတ် / နေ့နံဓာတ်'],
  western: ['Western Zodiac','အနောက်တိုင်း ရာသီခွင်'],
  chinese: ['Chinese Zodiac','တရုတ် ရာသီခွင်'],
  tarot: ['Tarot Spread','တားရော့ကတ် အခင်းအကျင်း'],
} satisfies Record<string, Local>;
export type System = keyof typeof systems;
export const systemIds = Object.keys(systems) as System[];
export const validSystem = (value: unknown): value is System =>
  typeof value === 'string' && Object.hasOwn(systems, value);

export const detailLabels: Local[] = [
  ['Character & Mindset','စိတ်နေစိတ်ထား / အကျင့်စရိုက်'],
  ['What Is Showing Up Now','အခု ဘာပေါ်နေလဲ / ဘာဖြစ်နေလဲ'],
  ['Strengths / Luck','ဘာအားကောင်းနေလဲ / ကံ'],
  ['Friction & Risks','ဘာခက်ခဲနေလဲ / အနှောင့်အယှက်'],
  ['Future Outlook','အနာဂတ် အလားအလာ'],
  ['How to Act & Carry Yourself','ဘယ်လိုလုပ်သင့်လဲ / ဘယ်လိုနေသင့်လဲ'],
  ['Missing Data & Boundaries','မပြည့်စုံသေးတဲ့ အချက်အလက်နှင့် တွက်ချက်မှု အကန့်အသတ်'],
];
export const focusNames = {...systems, grand:['Grand Synthesis','စနစ်အားလုံး ပေါင်းစည်းသုံးသပ်ချက်'] as const};
export type Focus = keyof typeof focusNames;
export const validFocus = (value: unknown): value is Focus =>
  typeof value === 'string' && Object.hasOwn(focusNames, value);

export function detectSystem(text: string): Focus | null {
  const mentions = [
    {id:'grand' as const, pattern:/\b(?:grand synthesis|final verdict|final conclusion|all (?:four )?systems|cross[- ]system)\b|ပေါင်းစည်းသုံးသပ်|နောက်ဆုံးသုံးသပ်ချက်/iu},
    {id:'myanmar' as const, pattern:/\b(?:myanmar(?:\s+(?:astrology|weekday|system))?|burmese astrology|maha\s*bote|rahu|day[- ]element)\b|မဟာဘုတ်|နေ့နံ|ရာဟု|မြန်မာ.{0,6}(?:ဗေဒင်|ရာသီခွင်)/iu},
    {id:'western' as const, pattern:/\b(?:western(?:\s+(?:astrology|zodiac|system|sign))?|sun sign|ruling planet|tropical zodiac|aries|taurus|gemini|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)\b|အနောက်တိုင်း|နေရာသီ|ရာသီဖွား/iu},
    {id:'chinese' as const, pattern:/\b(?:chinese(?:\s+(?:astrology|zodiac|system|sign))?|lunar (?:new year|year)|zodiac animal|shengxiao|bazi)\b|တရုတ်.{0,12}(?:ရာသီ|နှစ်|ဗေဒင်)|လနှစ်သစ်|လပြက္ခဒိန်/iu},
    {id:'tarot' as const, pattern:/\b(?:tarot|arcana|three[- ]card spread|(?:past|present|future|tarot) cards?)\b|တားရော့|(?:အတိတ်|လက်ရှိ|အနာဂတ်)\s*ကတ်|ကတ်ဖတ်/iu},
  ].map(({id,pattern}) => ({id, index:text.search(pattern)})).filter(match => match.index >= 0);
  return mentions.sort((a,b) => a.index-b.index)[0]?.id ?? null;
}

const majorMoves: Local[] = [
  ['take a small first step while keeping a way back','ပြန်လှည့်နိုင်တဲ့ လမ်းထားပြီး ခြေလှမ်း အသေးတစ်ခု စပါ'],
  ['list three tools or contacts you can use now','အခု သုံးနိုင်တဲ့ ပစ္စည်း ဒါမှမဟုတ် ဆက်သွယ်နိုင်သူ သုံးခုကို စာရင်းရေးပါ'],
  ['write down your hunch and what would verify it','ကိုယ်ထင်နေတာနဲ့ အဲဒါကို ဘယ်လိုအတည်ပြုမလဲ ရေးပါ'],
  ['choose one thing that needs regular care this week','ဒီတစ်ပတ် ပုံမှန်ဂရုစိုက်ဖို့ လိုတာတစ်ခု ရွေးပါ'],
  ['write who owns the next step and when it is due','နောက်တစ်လှမ်းကို ဘယ်သူလုပ်ပြီး ဘယ်တော့ အပြီးသတ်မလဲ ရေးပါ'],
  ['ask someone experienced how they handled a similar choice','အတွေ့အကြုံရှိသူကို အလားတူ ဆုံးဖြတ်ချက် ဘယ်လို ချခဲ့လဲ မေးပါ'],
  ['write the value you want this choice to reflect','ဒီရွေးချယ်မှုမှာ ကိုယ်ဖော်ပြချင်တဲ့ တန်ဖိုးတစ်ခုကို ရေးပါ'],
  ['pick one goal for this week and set aside a competing task','ဒီတစ်ပတ် ရည်မှန်းချက်တစ်ခု ရွေးပြီး အပြိုင်အလုပ်တစ်ခုကို ခဏထားပါ'],
  ['choose one calm sentence to use under pressure','ဖိအားကြားမှာ တည်ငြိမ်စွာ ပြောနိုင်မယ့် စာကြောင်းတစ်ခု ရွေးပါ'],
  ['take ten minutes to think before asking for more opinions','နောက်ထပ် အကြံမတောင်းခင် ဆယ်မိနစ်လောက် ကိုယ့်ဘာသာ စဉ်းစားပါ'],
  ['make one plan for a favorable outcome and one for a delay','အဆင်ပြေရင် လုပ်မယ့် အစီအစဉ်တစ်ခုနဲ့ နောက်ကျရင် လုပ်မယ့် အစီအစဉ်တစ်ခု ထားပါ'],
  ['put the terms in writing and check them against the evidence','သတ်မှတ်ချက်တွေကို ရေးပြီး သက်သေအချက်အလက်နဲ့ တိုက်စစ်ပါ'],
  ['describe the choice from the other person’s point of view','တစ်ဖက်လူ ရှုထောင့်ကနေ ဒီရွေးချယ်မှုကို ဖော်ပြပါ'],
  ['name one old obligation you are ready to end','လွှတ်ချဖို့ အဆင်သင့် ဖြစ်နေတဲ့ တာဝန်ဟောင်းတစ်ခု ရေးပါ'],
  ['adjust a single part of the plan and see how it affects the rest','အစီအစဉ်ရဲ့ တစ်ပိုင်းကိုသာ ပြောင်းပြီး ကျန်တဲ့အပိုင်းကို ဘယ်လို သက်ရောက်လဲ ကြည့်ပါ'],
  ['write down what makes the current option hard to walk away from','လက်ရှိရွေးချယ်မှုကနေ ထွက်ဖို့ ဘာကြောင့်ခက်လဲ ရေးပါ'],
  ['check which part of the plan still works after the setback','အခက်အခဲပြီးနောက် အစီအစဉ်ရဲ့ ဘယ်အပိုင်း အသုံးဝင်နေသေးလဲ စစ်ပါ'],
  ['set a small goal that would make progress visible within a week','တစ်ပတ်အတွင်း တိုးတက်မှု မြင်ရစေမယ့် ရည်မှန်းချက်အသေးတစ်ခု ထားပါ'],
  ['identify one uncertain claim and look for an independent source','မသေချာတဲ့ ပြောဆိုချက်တစ်ခုကို ရွေးပြီး သီးခြား အရင်းအမြစ်ကနေ စစ်ပါ'],
  ['tell someone what is working and name how you want to build on it','ဘာအလုပ်ဖြစ်နေလဲ တစ်ယောက်ယောက်ကို ပြောပြီး ဘယ်လို ဆက်တိုးမလဲ သတ်မှတ်ပါ'],
  ['review one old choice and decide what you would do differently today','ဆုံးဖြတ်ချက်ဟောင်းတစ်ခုကို ပြန်ကြည့်ပြီး ဒီနေ့ဆို ဘာပြောင်းလုပ်မလဲ ဆုံးဖြတ်ပါ'],
  ['write down one lesson to carry into the next commitment','နောက်ထပ် တာဝန်မှာ ယူသွားမယ့် သင်ခန်းစာတစ်ခုကို ရေးပါ'],
];

const suitFields: Local[] = [
  ['initiative, effort and commitments','အစပြုလုပ်ဆောင်မှု၊ အားထုတ်မှုနဲ့ တာဝန်တွေ'],
  ['feelings, trust and relationships','ခံစားချက်၊ ယုံကြည်မှုနဲ့ ဆက်ဆံရေး'],
  ['facts, decisions and conversations','အချက်အလက်၊ ဆုံးဖြတ်ချက်နဲ့ ဆွေးနွေးမှု'],
  ['time, money and material resources','အချိန်၊ ငွေနဲ့ လက်တွေ့ အရင်းအမြစ်တွေ'],
];

const rankMoves: Local[] = [
  ['pick one idea you can try on a small scale','အသေးစား စမ်းကြည့်လို့ရတဲ့ အကြံတစ်ခု ရွေးပါ'],
  ['compare two options using the same criterion','ရွေးစရာနှစ်ခုကို စံတစ်ခုတည်းနဲ့ ချိန်ကြည့်ပါ'],
  ['ask for input from someone who can contribute something specific','တစ်ခုခု တိတိကျကျ ကူညီပေးနိုင်သူဆီက အကြံတောင်းပါ'],
  ['set a boundary that protects what is working','အလုပ်ဖြစ်နေတာကို ကာကွယ်ပေးမယ့် စည်းတစ်ခု သတ်မှတ်ပါ'],
  ['name the specific strain before you try to fix it','ပြင်ဖို့ မကြိုးစားခင် ဘယ်အပိုင်း ခက်နေလဲ အတိအကျ ရေးပါ'],
  ['notice what is being exchanged and check whether it feels fair','ဘယ်အရာတွေ ဖလှယ်နေလဲ ကြည့်ပြီး မျှတမှု ရှိမရှိ စစ်ပါ'],
  ['set a review date or evidence threshold for continued effort','ဆက်လုပ်မယ်ဆိုရင် ပြန်စစ်မယ့် ရက် ဒါမှမဟုတ် လိုမယ့် သက်သေကို သတ်မှတ်ပါ'],
  ['set aside a short work session with a concrete outcome','ရလဒ်တစ်ခု ရည်ရွယ်ပြီး ခဏတာ လုပ်မယ့် အချိန် ဖယ်ထားပါ'],
  ['check what is sustainable if you have to continue alone','တစ်ယောက်တည်း ဆက်လုပ်ရရင် ဘာက ရေရှည်ခံနိုင်လဲ စစ်ပါ'],
  ['decide what is yours to carry into the next stage','နောက်အဆင့်မှာ ကိုယ်ဆက်တာဝန်ယူမယ့် အရာကို ရွေးပါ'],
  ['ask a beginner’s question and try a small example','စတင်လေ့လာသူလို တစ်ခွန်းမေးပြီး ဥပမာအသေးတစ်ခု စမ်းပါ'],
  ['choose a pace that leaves enough time to check the result','ရလဒ်ကို စစ်ဖို့ အချိန်ကျန်မယ့် အရှိန်ကို ရွေးပါ'],
  ['make room for someone’s needs and say where your own limits are','တစ်ဖက်လူရဲ့ လိုအပ်ချက်ကို နေရာပေးပြီး ကိုယ့်စည်းကိုပါ ပြောပါ'],
  ['set one clear standard for the decision and explain it to others','ဆုံးဖြတ်ချက်အတွက် ရှင်းတဲ့ စံတစ်ခုကို သတ်မှတ်ပြီး သက်ဆိုင်သူတွေကို ရှင်းပြပါ'],
];

const positions: Local[] = [['Past','အတိတ်'],['Present','လက်ရှိ'],['Future','အနာဂတ်']];

export interface Detail { title: string; sections: string[][]; cards?: TarotDetail[]; }

export function makeDetails(profile: Profile, spread: Spread, lang: Lang, orientations?: Orientations): Record<System, Detail>;
export function makeDetails(profile: Profile, spread: Spread | null, lang: Lang, orientations: Orientations, only: System): Partial<Record<System, Detail>>;
export function makeDetails(profile: Profile, spread: Spread | null, lang: Lang, orientations = uprightSpread, only?: System): Partial<Record<System, Detail>> {
  const chart = profileChart(profile);
  const topic = readingTopic(profile);
  const wants = (system: System) => only === undefined || only === system;
  const t = (pair: Local) => local(pair, lang);
  const my = lang === 'my';
  const w = chart.western;
  const d = chart.myanmar;
  const house = mahaBoteExplanation(d.mahaBote, lang);
  const c = chart.chinese;
  const [dw, df, da] = d.splitUnknown ? splitWednesday : weekdayThemes[d.weekdayIndex];
  const [ws, wf, wa] = westernThemes[w.sign[0]];
  const [cs, cf, ca] = chineseThemes[c.animal[0]];
  const format = (id: System, sections: string[][]): Detail => ({title:t(systems[id]),sections});
  const adjacentSigns = [-1,1].map(offset => getAstrology(new Date(chart.date.getTime() + offset * 86_400_000)).western.sign[0]);
  const nearCusp = adjacentSigns.some(sign => sign !== w.sign[0]);
  const earlyYear = chart.date.getUTCMonth() < 2;
  const nearThingyan = [-2,2].some(offset => profileChartForDay(chart.date,offset) !== d.mahaBote.year);
  const missing = !profile.birthTime && !profile.birthplace
    ? t(['Birth time and place are missing.','မွေးချိန်နဲ့ မွေးရပ်ဒေသ မပါသေးပါ။'])
    : !profile.birthTime ? t(['Birth time is missing.','မွေးချိန် မပါသေးပါ။'])
      : !profile.birthplace ? t(['Birthplace is missing.','မွေးရပ်ဒေသ မပါသေးပါ။'])
        : t(['Birth time and place were supplied. This app does not resolve the city to a historical time zone.','မွေးချိန်နဲ့ မွေးရပ်ဒေသ ပါပါတယ်။ မြို့နာမည်ကနေ အဲဒီကာလအတွက် အချိန်ဇုန်ကို ဒီအက်ပ်က သီးခြား မတွက်ပေးပါ။']);

  const myanmar = wants('myanmar') ? format('myanmar', [
    [my ? `မဟာဘုတ်အိမ်က ${house.house} ဖြစ်ပါတယ်။ ${house.steps[2]}` : `Your MahaBote house is ${house.house}. ${house.steps[2]}`,
      my ? `မွေးနေ့နံက ${t(d.weekday)} ပါ။ ${t(d.planet)}၊ ${t(d.element)} ဓာတ်နဲ့ ${t(d.symbol)} သင်္ကေတကို သုံးထားပါတယ်။ လက်ရှိကိစ္စမှာ ဘာက ရှေ့တိုးစေပြီး ဘာက အချိန်ဆွဲနေစေလဲ ဒီအမြင်နဲ့ ပြန်ကြည့်ပါ။`
        : `Your weekday lens is ${t(d.weekday)}, with ${t(d.planet)}, the ${t(d.element)} element, and the ${t(d.symbol)} symbol. Use it to examine how you are handling the situation today, especially what keeps it moving or keeps it stuck.`],
    [my ? `ဒီနေ့နံနဲ့ စဉ်းစားရင် ${t(dw)} က အားသာချက်တစ်ခု ဖြစ်နိုင်ပါတယ်။ ကိုယ်က အရင်က ဒါကို သုံးခဲ့တဲ့ လက်တွေ့ ဥပမာတစ်ခု ရှာပါ။ အဲဒီနည်းထဲက ဘာကို ဒီတစ်ခါ ပြန်သုံးလို့ရမလဲ ကြည့်ပါ။`
        : `A strength to look for is ${t(dw)}. Recall one concrete example when that worked for you. Reuse the behavior that helped in that example.`],
    [my ? `သတိထားရမှာက ${t(df)} ပါ။ အလေ့အကျင့်ဟောင်းကို ဆက်လုပ်နေမိရင် လက်ရှိ ဆုံးဖြတ်ချက်က ဘာကြောင့် မပြတ်သားသေးလဲ ပြန်ကြည့်ပါ။ ${t(topic.risk)}`
        : `Watch for ${t(df)}. Check whether an old way of responding is keeping this decision open. ${t(topic.risk)}`],
    [my ? `လက်တွေ့လုပ်စရာတစ်ခု ရွေးပါ။ ${t(da)} ဖိအားရှိလာရင်လည်း တည်တည်ငြိမ်ငြိမ်နဲ့ ကိုယ်လိုတာကို တည့်တည့်ပြောပါ။`
        : `A practical move is to ${t(da)}. Keep your tone steady and state what you need plainly, especially under pressure.`],
    [
      d.mismatch
        ? t(['The selected weekday differs from the civil date. This reading follows the weekday calculated from the date.',
          'ရွေးထားတဲ့ နေ့နံနဲ့ မွေးရက် မကိုက်ညီပါ။ ဒီဖတ်ချက်မှာ မွေးရက်ကနေ တွက်ထားတဲ့ နေ့နံကို သုံးထားပါတယ်။'])
        : d.splitUnknown
        ? t(['Wednesday morning and Rahu are both possible. Add a local birth time or choose the known Wednesday period to narrow the weekday reading.','ဗုဒ္ဓဟူးနံနက်နဲ့ ရာဟု နှစ်မျိုးလုံး ဖြစ်နိုင်ပါတယ်။ မွေးရာဒေသရဲ့ မွေးချိန်ကို ထည့်ပါ၊ ဒါမှမဟုတ် သိထားတဲ့ အချိန်ပိုင်းကို ရွေးပါ။'])
        : d.conflictingSplit
          ? t(['The birthplace’s local clock time and your selected Wednesday period differ under the noon convention. The weekday view uses the period you selected.','မွန်းတည့် ၁၂ နာရီ ခွဲတဲ့နည်းအရ ထည့်ထားတဲ့ မွေးချိန်နဲ့ ရွေးထားတဲ့ ဗုဒ္ဓဟူး အချိန်ပိုင်း မကိုက်ပါ။ ဖတ်ချက်မှာ ကိုယ်တိုင် ရွေးထားတဲ့ အချိန်ပိုင်းကို သုံးထားပါတယ်။'])
          : d.weekdayIndex === 3 || d.weekdayIndex === 7
            ? t(['A local-time noon split is used if the Wednesday period is left automatic. Traditional rules may place the cutoff differently.','ဗုဒ္ဓဟူး အချိန်ပိုင်းကို အလိုအလျောက်ထားရင် မွေးရာဒေသရဲ့ မွန်းတည့် ၁၂ နာရီနဲ့ ခွဲပါတယ်။ အစဉ်အလာအလိုက် သတ်မှတ်ချိန် ကွာနိုင်ပါတယ်။'])
            : missing,
      house.note,
      t(nearThingyan ? ['The entered date is near the Myanmar year change. The house uses the civil date on the Thingyan/New Year calendar boundary.', 'မွေးရက်က သင်္ကြန်နှစ်ကူးနားမှာ ဖြစ်ပါတယ်။ မြန်မာပြက္ခဒိန်ရဲ့ နှစ်ဆန်းတစ်ရက် သတ်မှတ်ချက်အရ မွေးရက်ကို ယူပြီး မဟာဘုတ်တွက်ထားပါတယ်။'] : ['The Myanmar year follows the civil Thingyan/New Year boundary, which can vary by Gregorian year.', 'မြန်မာနှစ်ကို သင်္ကြန်အပြီး နှစ်ဆန်းတစ်ရက်မှာ ပြောင်းတွက်ပါတယ်။ ခရစ်နှစ်အလိုက် ရက်စွဲ ကွာနိုင်ပါတယ်။']),
    ],
  ]) : undefined;

  const western = wants('western') ? format('western', [
    [my ? `မွေးနေ့အရ ${t(w.sign)} ဖြစ်ပါတယ်။ ရိုးရာအုပ်စိုးဂြိုဟ် ${t(w.ruler)} နဲ့ ${t(w.elementName)} ဓာတ်က အခုကိစ္စကို တုံ့ပြန်ပုံ ပြန်ကြည့်ဖို့ အကြောင်းအရာတွေပါ။ ကိုယ်မျှော်လင့်တဲ့ ရလဒ်နဲ့ လက်ရှိ လုပ်နေတာကို သီးခြား ရေးကြည့်ပါ။`
        : `The date-based Sun sign is ${t(w.sign)}, with traditional ruler ${t(w.ruler)} and the ${t(w.elementName)} element. Use those symbols to examine your current approach. Write down the outcome you want and what you are doing now as separate statements.`],
    [my ? `${t(ws)} က အခု အသုံးဝင်နိုင်ပါတယ်။ အဲဒီအားသာချက်ကို ပြနိုင်မယ့် လက်တွေ့ အပြုအမူတစ်ခု ရွေးပြီး မကြာခင် စမ်းကြည့်ပါ။`
        : `The strength worth bringing forward is ${t(ws)}. Identify one visible behavior that would express it and try it in a low-stakes part of the situation.`],
    [my ? `ဖိအားအောက်မှာ ${t(wf)} ဖြစ်တတ်တာကို သတိထားပါ။ ဘာသိထားလဲ၊ ဘာကို မျှော်လင့်နေတာလဲ ခွဲကြည့်ရင် အလျင်စလို မတုံ့ပြန်မိဖို့ အထောက်အကူဖြစ်နိုင်ပါတယ်။ ${t(topic.risk)}`
        : `Under pressure, watch for ${t(wf)}. Separate the facts you have from the outcome you hope for so that urgency has less control over the decision. ${t(topic.risk)}`],
    [my ? `${t(wa)} အဲဒီလုပ်ဆောင်ချက်ကနေ ဘာသိလာလဲ ကြည့်ပြီးမှ ပိုကြီးတဲ့ ကတိတစ်ခု ပေးပါ။`
        : `For the next move, ${t(wa)}. Review what this actually teaches you before making a commitment that costs more time, money or goodwill.`],
    [missing, nearCusp
      ? t(['This date is near a conventional sign boundary. Exact cusps, the Ascendant and transits require a timed chart and resolved birthplace.','ဒီရက်က သမားရိုးကျ ရာသီအကူးအပြောင်းရက်နဲ့ နီးပါတယ်။ ရာသီအကူးအပြောင်း၊ လဂ်နဲ့ ဂြိုဟ်သွား အတိအကျအတွက် မွေးချိန်နဲ့ တည်နေရာ သတ်မှတ်ပြီး ဇာတာတွက်ဖို့ လိုပါတယ်။'])
      : t(['This view uses fixed tropical Sun-sign dates and traditional rulers. The Ascendant, houses and transits require a timed chart and resolved birthplace.','သတ်မှတ်ထားတဲ့ အနောက်တိုင်း နေရာသီရက်စွဲနဲ့ ရိုးရာ အုပ်စိုးဂြိုဟ်တွေကို သုံးထားပါတယ်။ လဂ်၊ ဇာတာအိမ်တွေနဲ့ ဂြိုဟ်သွားအတွက် မွေးချိန်နဲ့ တည်နေရာ သတ်မှတ်ပြီး တွက်ရပါမယ်။'])],
  ]) : undefined;

  const chinese = wants('chinese') ? format('chinese', [
    [my ? `တရုတ် လပြက္ခဒိန်နှစ် ${c.year} အရ ${t(c.animal)} နှစ်ဖွားပါ။ ဒီသင်္ကေတနဲ့ အချိန်ယူ ဆုံးဖြတ်ပုံ၊ အရင်းအမြစ် စီမံပုံ ဒါမှမဟုတ် အခြားသူတွေရဲ့ ကတိကို ယုံကြည်ပုံထဲက အခုသက်ဆိုင်တာကို ရွေးကြည့်ပါ။`
        : `Your animal is the ${t(c.animal)} in lunar year ${c.year}. Use the animal as a lens for how you handle timing, resources, and other people’s commitments. Pick the part that actually matters in your situation today.`],
    [my ? `အားသာချက်တစ်ခုက ${t(cs)} ပါ။ ကိုယ်ထိန်းနိုင်တဲ့ အပိုင်းတစ်ခုမှာ ဒီအားသာချက်ကို သုံးနိုင်ရင် အခြားသူ အကြောင်းပြန်တာကို စောင့်နေချိန်မှာတောင် တစ်စုံတစ်ရာ ရှေ့တိုးနိုင်ပါတယ်။`
        : `Look for a chance to practice ${t(cs)}. Apply it to a part of the situation you can influence, so some progress is possible even if someone else has yet to respond.`],
    [my ? `${t(cf)} ကို သတိထားပါ။ စောင့်ဆိုင်းမှု ဆက်တိုးနေသလား၊ စရိတ် ပိုကုန်လာသလား၊ ကတိပေးထားသူဆီက အတည်ပြုချက် ရှိသလား စစ်ပါ။ သက်ဆိုင်တဲ့ အချက်တစ်ချက်ကိုပဲ စစ်တာနဲ့ စနိုင်ပါတယ်။`
        : `Watch for ${t(cf)}. Check whether the wait has grown longer, the cost has increased, or a promised contribution has been confirmed. Start with the one fact that would most change your decision.`],
    [my ? `${t(ca)} ဘယ်အချိန် ပြန်စစ်မလဲ ထည့်သတ်မှတ်ထားရင် လက်တွေ့အခြေအနေ ပြောင်းလာတဲ့အခါ ဆုံးဖြတ်ချက်ကို ပြန်ချိန်လို့ရပါတယ်။ ${t(topic.step)}`
        : `For the next step, ${t(ca)}. Give yourself a review point so you can respond to new evidence as it arrives. ${t(topic.step)}`],
    [earlyYear
      ? t(['January and February can straddle Lunar New Year. The result uses the Chinese lunar year in the China reference calendar, and dates near its boundary deserve a calendar check.','ဇန်နဝါရီနဲ့ ဖေဖော်ဝါရီက တရုတ်နှစ်သစ် အကူးအပြောင်း ဖြစ်နိုင်ပါတယ်။ တရုတ်ဒေသကို အခြေခံတဲ့ လပြက္ခဒိန်နှစ်ကို သုံးထားပြီး နယ်နိမိတ်ရက်နီးရင် ပြက္ခဒိန်နဲ့ ပြန်စစ်ပါ။'])
      : t(['The animal uses the Lunar New Year boundary. Birth time and place are relevant to more detailed systems such as BaZi, which this animal-year view does not calculate.','နှစ်ဖွားတိရစ္ဆာန်ကို တရုတ်နှစ်သစ်ကူးရက်နဲ့ တွက်ပါတယ်။ BaZi လို အသေးစိတ်စနစ်တွေအတွက် မွေးချိန်နဲ့ နေရာ သက်ဆိုင်ပြီး ဒီနှစ်ဖွားဖတ်ချက်မှာ သီးခြား မတွက်ပါ။'])],
  ]) : undefined;

  const frames = readingFrames(profile.topic, lang);
  const tendencies = [
    ['taking stock and adapting after setbacks','အဆင်မပြေမှုတွေ နောက်မှာ အခြေအနေပြန်ကြည့်ပြီး လိုက်လျောညီထွေ ဖြစ်အောင် ပြောင်းခြင်း'],
    ['putting energy into an endeavor that can grow','ကြီးထွားနိုင်မယ့် အလုပ်တစ်ခုမှာ အားထုတ်မှု ထည့်ခြင်း'],
    ['making decisions visible and owning their consequences','ဆုံးဖြတ်ချက်ကို ပွင့်လင်းစွာ ပြောပြီး သက်ရောက်မှုတွေကို တာဝန်ယူခြင်း'],
    ['taking responsibility while leaving room for others','တာဝန်ယူရင်း တခြားသူတွေ ပါဝင်နိုင်ဖို့ နေရာပေးခြင်း'],
    ['knowing when an old arrangement needs to end','အစီအစဉ်ဟောင်းတစ်ခု ဘယ်အချိန် ရပ်သင့်လဲ သိခြင်း'],
    ['building a reserve and caring for what you already have','အရန်ထားပြီး ရှိပြီးသား အရင်းအမြစ်တွေကို ဂရုစိုက်ခြင်း'],
    ['noticing subtle friction early and making room for repair','သိမ်မွေ့တဲ့ အခက်အခဲကို စောစော သတိထားမိပြီး ပြင်ဆင်ဖို့ နေရာပေးခြင်း'],
  ] satisfies Local[];
  const h = t(tendencies[d.mahaBote.remainder]);
  const m = t(w.modality);
  const pacing: Record<string, Local> = {
    Cardinal:['set a starting point others can see and agree to','တခြားသူတွေ မြင်နိုင်ပြီး သဘောတူနိုင်တဲ့ အစပြုမှတ်တိုင်တစ်ခု ချပါ'],
    Fixed:['protect the useful routine and agree in advance on a review date','အသုံးဝင်တဲ့ အလေ့အကျင့်ကို ဆက်ထိန်းပြီး ပြန်စစ်မယ့်ရက်ကို ကြိုသတ်မှတ်ပါ'],
    Mutable:['try a different method while keeping the same success criterion','အောင်မြင်မှုစံကို ဆက်ထားပြီး နည်းလမ်းတစ်မျိုး ပြောင်းစမ်းပါ'],
  };
  const pace = t(pacing[w.modality[0]]);
  const resources: Record<string, Local> = {
    Wood:['giving a promising idea room to grow','အလားအလာရှိတဲ့ အကြံတစ်ခု ရှင်သန်ဖို့ နေရာပေးခြင်း'],
    Fire:['providing energy while watching your capacity','ကိုယ်ခံနိုင်စွမ်းကို သတိထားရင်း အားအင်ထည့်ခြင်း'],
    Earth:['keeping resources steady through consistent routines','အလေ့အကျင့်မှန်မှန်နဲ့ အရင်းအမြစ်တွေ တည်ငြိမ်စေခြင်း'],
    Metal:['setting precise terms and removing avoidable commitments','သတ်မှတ်ချက်တွေ တိကျစေပြီး ရှောင်လို့ရတဲ့ တာဝန်တွေ ဖယ်ရှားခြင်း'],
    Water:['adapting to information that changes your choices','ရွေးချယ်ပုံကို ပြောင်းလဲစေတဲ့ သတင်းအချက်အလက်နဲ့ လိုက်လျောညီထွေ နေခြင်း'],
  };
  const rec = t(resources[c.element[0]]);
  const polarity = t(c.polarity);
  const polarityMove = c.polarity[0] === 'Yin'
    ? t(['observe a response before increasing the commitment','ကတိကို တိုးမပေးခင် တုံ့ပြန်ပုံတစ်ခုကို အရင်စောင့်ကြည့်ပါ'])
    : t(['make a modest proposal and ask for a specific response','အဆိုအသေးတစ်ခု တင်ပြီး တိကျတဲ့ အဖြေတစ်ခု တောင်းပါ']);

  const expand = (detail: Detail, character: string[], now: string, advantage: string, risk: string, outlook: string[], action: string) => {
    const [current, strength, friction, practice, limits] = detail.sections;
    detail.sections = [character,[...current,now],[...strength,advantage],[...friction,risk],outlook,[...practice,action],limits];
  };

  if (myanmar) expand(myanmar,
    my ? [
      `မဟာဘုတ် ${house.house} အိမ်ကို ${h} ဆိုတဲ့ အမြင်နဲ့ ကြည့်နိုင်ပါတယ်။ နေ့နံဘက်မှာတော့ ${t(dw)} က အသုံးဝင်နိုင်တဲ့ အမူအကျင့်ပါ။`,
      `အိမ်သင်္ကေတနဲ့ နေ့နံအကြောင်းအရာကို လက်တွေ့ အတွေ့အကြုံနှစ်ခုနဲ့ တိုက်ကြည့်ပါ။ တစ်ခုက ဖိအားနည်းတဲ့အချိန်၊ နောက်တစ်ခုက ကိုယ့်ကို အမြန်ဆုံးဖြတ်ခိုင်းတဲ့ အချိန် ဖြစ်ပါစေ။`,
    ] : [
      `The ${house.house} house offers a lens on ${h}. The day-element reading adds the behavior of ${t(dw)}. Notice whether these habits show up together or at different moments.`,
      'Compare two recent examples, one low-pressure and one urgent. Use the contrast to see what you tend to do under pressure and what you can choose to do differently.',
    ],
    frames.current,
    my ? 'အခွင့်ကောင်းကို လူတစ်ယောက်ရဲ့ မျှော်လင့်ချက်ထက် လက်တွေ့အကူအညီ ရနိုင်တဲ့ နေရာကနေ ရှာပါ။ ဘယ်သူ တာဝန်ယူမလဲ၊ ဘယ်တော့ လုပ်ပေးနိုင်မလဲ သိအောင် မေးပါ။' : 'Look for an opening where somebody can offer practical help. Ask what they can do and when they can do it so you can plan around a real commitment.',
    my ? 'မဖြစ်သေးတဲ့ ကတိကို ဖြစ်ပြီးသားလို မတွက်ပါနဲ့။ စောင့်ရတဲ့အချိန်၊ ကိုယ်ဆက်ထမ်းရတဲ့ တာဝန်နဲ့ အခွင့်အလမ်း ကုန်ကျစရိတ်ကို သီးခြားမှတ်ပါ။' : 'Keep promises and completed actions separate. Track the time you spend waiting, the work you take on, and the alternatives the wait is costing you.',
    my ? [
      `နောက်တစ်ကြိမ် ပြန်ကြည့်တဲ့အခါ ${h} က လက်တွေ့ ရှေ့တိုးစေသလား စစ်ပါ။ တာဝန်ကို ရှင်းရှင်းလင်းလင်း ခွဲနိုင်ပြီး အဖြေရမယ့်ရက် သိလာရင် ဆက်လုပ်မယ့်လမ်း ကြည်လာနိုင်ပါတယ်။`,
      frames.outlook,
    ] : [
      `At your next review, check whether ${h} has changed anything observable. An explicit owner and response date could make the next move clearer. Continued silence is a reason to keep an alternative open.`,
      frames.outlook,
    ],frames.review);

  if (western) expand(western,
    my ? [
      `${t(w.sign)} ရဲ့ ${t(w.elementName)} ဓာတ်က ဘာကို အရင်သတိထားမိလဲ စဉ်းစားဖို့ အထောက်အကူ ဖြစ်နိုင်ပါတယ်။ ${m} ပုံစံက စတင်ပုံ၊ ဆက်ထိန်းပုံ၊ နည်းလမ်းပြောင်းပုံကို ပြန်ကြည့်ဖို့ သင်္ကေတပါ။`,
      `${t(w.ruler)} ကို အုပ်စိုးဂြိုဟ်အဖြစ် သုံးထားပါတယ်။ သင်္ကေတ သုံးခုကို အကျင့်စရိုက်အတည်ပြုချက်လို မယူဘဲ တကယ်ပြုမူခဲ့တဲ့ ဥပမာနဲ့ စစ်ကြည့်ပါ။`,
    ] : [
      `The ${t(w.sign)} Sun combines the ${t(w.elementName)} element, ${m.toLowerCase()} modality and the traditional ruler ${t(w.ruler)}. The element describes a symbolic emphasis, while the modality describes how you might start, sustain or adapt an effort.`,
      `One behavior to examine is ${t(ws)}. Think of where it helped recently and where the same behavior was out of proportion to the problem.`,
    ],
    my ? `${frames.current} အရင်ဆုံး ဆုံးဖြတ်ချက်တစ်ခုကိုသာ ရွေးပြီး ကိုယ်ထိန်းနိုင်တာနဲ့ တခြားသူ အဖြေပေးမှ သိနိုင်တာကို ခွဲပါ။` : `${frames.current} Narrow it to one decision and distinguish the choice you control from the response only someone else can give.`,
    my ? 'အခွင့်ကောင်းဆိုတာ ကိုယ်စမ်းကြည့်နိုင်တဲ့ နေရာနဲ့ သက်သေတစ်ခု ရနိုင်တာပါ။ ရလဒ်ကို တခြားသူ နားလည်နိုင်အောင် အသေးစား လုပ်ဆောင်မှုတစ်ခုနဲ့ ပြပါ။' : 'A useful opening is somewhere you can demonstrate progress and get feedback. Choose a step small enough that somebody could tell you exactly what worked.',
    my ? 'ကိုယ့်နည်းလမ်းက အရင်တစ်ခါ အလုပ်ဖြစ်ခဲ့လို့ ဒီတစ်ခါလည်း ဖြစ်မယ်လို့ အလိုအလျောက် မယူဆပါနဲ့။ ဘယ်အချက်က တူပြီး ဘယ်အချက်က ကွာသလဲ စစ်ပါ။' : 'A strategy that worked once can fail when the constraints change. Compare the current deadline, resources and willingness of the people involved with what you had last time.',
    my ? [`ရှေ့ဆက်ဖို့ ${pace} အဲဒါက အသစ်တစ်ခုကို သိလာစေရင် နောက်တစ်လှမ်း ချိန်ညှိလို့ ရပါတယ်။ အခြေအနေ မပြောင်းသေးရင် ဆက်စောင့်မလား ရွေးစရာပြောင်းမလား အရင်သတ်မှတ်ထားတဲ့ရက်မှာ ပြန်ကြည့်ပါ။`,frames.outlook]
      : [`For the next stage, ${pace}. If the step brings information you can use, adjust the next action accordingly. If nothing changes, use the review date to decide whether to keep waiting or change tactics.`,frames.outlook],
    frames.review);

  if (chinese) expand(chinese,
    my ? [
      `${t(c.animal)}၊ ${t(c.element)} ဓာတ်နဲ့ ${polarity} ကို တွဲဖတ်ရာမှာ ${rec} ဆိုတဲ့ အကြောင်းအရာက စဉ်းစားစရာပါ။ ယင်/ယန်ကို ကောင်းမကောင်း ဆုံးဖြတ်ဖို့ မသုံးဘဲ လုပ်ဆောင်ပုံ အမျိုးမျိုးကို ပြန်ကြည့်ဖို့ သုံးပါ။`,
      'တစ်ယောက်တည်း စီမံရတဲ့အခါ ပြုမူပုံနဲ့ တာဝန်မျှဝေနိုင်တဲ့အခါ ပြုမူပုံကို ယှဉ်ကြည့်ပါ။ ဘယ်အခြေအနေမှာ ကိုယ့်စွမ်းအား အလဟဿ နည်းသလဲ သတိထားပါ။',
    ] : [
      `The ${polarity} ${t(c.element)} ${t(c.animal)} combines an animal-year symbol with the year’s Heavenly Stem. Use the element as a lens on ${rec} and polarity as a prompt to reflect on your pace and degree of outward action.`,
      'Compare how you organize things when you work alone with how you negotiate when others share responsibility. Notice where your approach conserves effort and where it creates extra work.',
    ],
    frames.current,
    my ? `အခွင့်ကောင်း ပေါ်လာရင် ${polarityMove} လုပ်နိုင်တာကို ရိုးရိုးရှင်းရှင်း ပြောပြီး လက်တွေ့အတည်ပြုချက် တောင်းပါ။` : `When an opportunity appears, ${polarityMove}. Confirm what can actually be delivered and the resources it would take.`,
    my ? 'လူတစ်ယောက်က ကူညီနိုင်မယ်လို့ ပြောတာနဲ့ အကူအညီ တကယ်ရတာကို ခွဲပါ။ အရင်းအမြစ်နဲ့ ကတိကို သေချာမှ တွက်ရင် ခံနိုင်စွမ်းကို ပိုမှန်မှန် ချိန်လို့ရပါတယ်။' : 'A stated willingness to help and support already delivered have different value for planning. Count the latter and keep track of what confirmation would make the former reliable.',
    my ? [`အခွင့်အလမ်း တကယ် ရှေ့တိုးနေရင် သတ်မှတ်ချက် ပိုရှင်းလာတာ၊ အရင်းအမြစ် တစ်ခုရလာတာ သို့မဟုတ် တာဝန်ခံ ပေါ်လာတာကို မြင်ရနိုင်ပါတယ်။ ${rec} က အဲ့ဒီတိုးတက်မှုကို ကူညီသလား ပြန်စစ်ပါ။`,frames.outlook]
      : [`Watch for a concrete improvement: clearer terms, resources you can use, or a named person taking responsibility. Check whether ${rec} is helping to produce that change before you increase your commitment.`,frames.outlook],
    frames.review);

  const drawn = wants('tarot') && spread ? spread.map((number,index) => describeTarot(orient(getCard(number)!,orientations[index]),index,frames,lang)) : [];
  const tarot: Detail | undefined = drawn.length ? {
    title:t(systems.tarot),
    cards:drawn,
    sections:[
      ...detailLabels.slice(0,6).map((_, index) => drawn.map(card => `${card.position} · #${card.number} ${card.name}\n${card.sections[index].join(' ')}`)),
      [t(['The three distinct picker numbers identify the cards. The selected orientations are interpreted separately. Future is a conditional reflection prompt. Birth time and place do not affect this spread.',
        'မတူတဲ့ နံပါတ်သုံးခုနဲ့ ကတ်တွေကို သတ်မှတ်ပါတယ်။ အတည့်၊ ပြောင်းပြန် သတ်မှတ်ချက်ကို သီးခြားဖတ်ပါတယ်။ အနာဂတ်က ဖြစ်နိုင်ခြေကို ပြန်စဉ်းစားဖို့ ဖြစ်ပြီး မွေးချိန်နဲ့ မွေးရပ်ဒေသက ကတ်ရွေးမှုကို မပြောင်းပါ။'])],
    ],
  } : undefined;
  return {myanmar, western, chinese, tarot};
}

function profileChartForDay(date: Date, offset: number) {
  return getMahaBote(new Date(date.getTime() + offset * 86_400_000)).year;
}

const topicFrames = {
  career: [
    ['Check which application has a named contact, a reply window, or a clear next step.','အလုပ်လျှောက်လွှာတွေထဲမှာ ဆက်သွယ်ရမယ့်သူ၊ အဖြေရမယ့်ရက် ဒါမှမဟုတ် နောက်ခြေလှမ်း ရှင်းတဲ့ တစ်ခုကို စစ်ပါ။'],
    ['Progress could look like an interview date or specific feedback. A reply can still be delayed, so parallel applications keep options open.','အင်တာဗျူးရက် ဒါမှမဟုတ် တိကျတဲ့ အကြံပြုချက် ရလာတာက တိုးတက်မှု ဖြစ်နိုင်ပါတယ်။ အဖြေ နောက်ကျနိုင်သေးလို့ အခြားအလုပ်တွေ တစ်ပြိုင်နက် ဆက်လျှောက်ထားပါ။'],
    ['Set a follow-up date and decide in advance which alternative you will start if there is no reply.','ဘယ်ရက် ပြန်မေးမလဲ သတ်မှတ်ပြီး အဖြေမရရင် ဘယ်အခြားရွေးစရာ စလုပ်မလဲ ကြိုဆုံးဖြတ်ပါ။'],
  ],
  business: [
    ['Separate confirmed revenue and essential costs from possibilities that have yet to be agreed.','အတည်ပြုပြီး ဝင်ငွေနဲ့ မဖြစ်မနေစရိတ်ကို သဘောမတူရသေးတဲ့ ဖြစ်နိုင်ခြေတွေကနေ ခွဲပါ။'],
    ['An improvement would be evidence from a small test or a clearer view of cash runway. Review the numbers before spending more.','အသေးစား စမ်းသပ်မှုက သက်သေ ဒါမှမဟုတ် ငွေဘယ်နှလ ခံနိုင်မလဲ ပိုရှင်းတာက တိုးတက်မှု ဖြစ်နိုင်ပါတယ်။ ပိုမသုံးခင် ကိန်းဂဏန်းတွေ ပြန်ကြည့်ပါ။'],
    ['Decide how much time and cash a small test can use, and define what should end it.','အသေးစား စမ်းသပ်မှုအတွက် အချိန်နဲ့ ငွေ ဘယ်လောက် သုံးမလဲ၊ ဘယ်အချက် ဖြစ်ရင် ရပ်မလဲ သတ်မှတ်ပါ။'],
  ],
  love: [
    ['Separate what the other person said or did from the intentions you have inferred.','တစ်ဖက်လူ အမှန်တကယ် ပြောတာ၊ လုပ်တာနဲ့ ကိုယ်ယူဆထားတဲ့ ရည်ရွယ်ချက်ကို ခွဲပါ။'],
    ['A clear conversation could show whether both people are willing to make an effort. Look for follow-through over time.','ရှင်းလင်းတဲ့ စကားဝိုင်းက နှစ်ယောက်လုံး အားထုတ်ချင်စိတ် ရှိမရှိ ပြနိုင်ပါတယ်။ အချိန်ကြာလာတာနဲ့ ပြောထားသလို ဆက်လုပ်သလား ကြည့်ပါ။'],
    ['Raise one concrete observation and one request, then give the other person time to respond.','တကယ်သတိထားမိတာ တစ်ခုနဲ့ ကိုယ်တောင်းဆိုချင်တာ တစ်ခုကို ပြောပြီး တစ်ဖက်လူကို ဖြေဖို့ အချိန်ပေးပါ။'],
  ],
  life: [
    ['Isolate one direction you could test this week and the one question that makes it hard to choose.','ဒီတစ်ပတ် စမ်းနိုင်တဲ့ လမ်းကြောင်းတစ်ခုနဲ့ ရွေးရခက်စေတဲ့ မေးခွန်းတစ်ခုကို သီးခြားထုတ်ပါ။'],
    ['A small trial can reveal which parts of a possible direction fit your actual energy and schedule. Keep the decision reversible while you learn.','အသေးစား စမ်းသပ်မှုက လမ်းကြောင်းတစ်ခုရဲ့ ဘယ်အပိုင်း ကိုယ့်အားအင်၊ အချိန်ဇယားနဲ့ ကိုက်လဲ ပြနိုင်ပါတယ်။ သင်ယူနေချိန်မှာ ပြန်ပြင်လို့ရအောင် ထားပါ။'],
    ['Schedule thirty minutes for one trial and write down what would make you repeat it.','စမ်းသပ်မှုတစ်ခုအတွက် မိနစ်သုံးဆယ် သတ်မှတ်ပြီး ဘာကြောင့် ထပ်လုပ်မယ်ဆိုတာ ရေးထားပါ။'],
  ],
} satisfies Record<string, Local[]>;

function readingFrames(topic: Profile['topic'], lang: Lang) {
  const [current,outlook,review] = topicFrames[topic && topic !== 'general' ? topic : 'life'].map(pair => local(pair,lang));
  return {current,outlook,review};
}

export interface TarotDetail { number:number; position:string; name:string; identity:string; orientation:string; meaning:string; sections:string[][]; }
function describeTarot(card: DrawnCard, index: number, frames: ReturnType<typeof readingFrames>, lang: Lang): TarotDetail {
  const t = (pair: Local) => local(pair,lang);
  const my = lang === 'my';
  const reversed = card.orientation === 'reversed';
  const meaning = t(card.meaning);
  const balance = t(reversed ? card.uprightMeaning : card.reversedMeaning);
  const lens = card.suitIndex === null ? meaning : t(suitFields[card.suitIndex]);
  const move = t(card.majorNumber === null ? rankMoves[card.rankIndex!] : majorMoves[card.majorNumber]);
  const position = t(positions[index]);
  const positioning = [
    ['Look for an earlier decision that still shapes your reaction today.','အခု တုံ့ပြန်ပုံကို သက်ရောက်နေသေးတဲ့ အရင်ဆုံးဖြတ်ချက်တစ်ခုကို ပြန်ကြည့်ပါ။'],
    ['Look for a current behavior or constraint that makes this theme visible.','ဒီအကြောင်းအရာကို ပေါ်လွင်စေတဲ့ လက်ရှိ အပြုအမူ ဒါမှမဟုတ် ကန့်သတ်ချက်ကို ရှာပါ။'],
    ['Use this position to examine a direction you could deliberately encourage.','ကိုယ်တိုင် အားဖြည့်လို့ရတဲ့ လမ်းကြောင်းတစ်ခုကို ဒီကတ်နဲ့ ပြန်ကြည့်ပါ။'],
  ] satisfies Local[];
  return {
    number:card.number, position, name:t(card.name), meaning,
    orientation:t(orientationLabels[card.orientation]),
    identity:card.arcana === 'major' ? `${t(majorLabel)} · ${card.majorNumber}` : `${t(minorLabel)} · ${t(card.suit!)}`,
    sections:my ? [
      [`${meaning} က ဒီကတ်ရဲ့ အဓိကအကြောင်းပါ။ ${lens} နဲ့ဆိုင်တဲ့ အခြေအနေမှာ ကိုယ် ဘယ်လိုတုံ့ပြန်တတ်လဲ၊ ဘယ်အချက်ကို ပိုသတိထားလဲ ပြန်ကြည့်ပါ။`],
      [`${t(positioning[index])} ${frames.current} ဒီကတ်ရဲ့ ${meaning} နဲ့ ဆက်စပ်နေတဲ့ ပြောစကား ဒါမှမဟုတ် အပြုအမူတစ်ခုကို ရှာပါ။`],
      [reversed ? `ပြောင်းပြန်ကတ်က ပြင်နိုင်မယ့် နေရာကို မြင်စေနိုင်ပါတယ်။ ${balance} ကို ပြန်တည်ဆောက်ဖို့ အားထုတ်မှုအသေးတစ်ခု ရွေးပါ။` : `အားသာချက်က ${meaning} ကို လက်တွေ့ အသုံးချနိုင်ခြင်းပါ။ အရင်က အလုပ်ဖြစ်ခဲ့တဲ့ ဥပမာတစ်ခုကို ပြန်ကြည့်ပြီး ဘာကို ပြန်သုံးနိုင်မလဲ ရွေးပါ။`],
      [`သတိထားရမှာက ${t(card.reversedMeaning)} ပါ။ အဲဒီအချက် တကယ်ပေါ်နေတာလား၊ ကိုယ်စိုးရိမ်လို့ ထင်တာလား ဆိုတာကို အချက်အလက်တစ်ခုနဲ့ စစ်ပါ။`],
      [`နောက်တစ်ကြိမ် ပြန်ကြည့်ချိန်မှာ ${lens} နဲ့ဆိုင်တဲ့ အခြေအနေ တကယ် ပြောင်းသွားလား စစ်ပါ။ ${frames.outlook}`],
      [reversed ? `အရှိန်မတိုးခင် အတားအဆီးကို အရင်ရှင်းပါ။ ပြီးရင် ${move} ${frames.review}` : `${move} ${frames.review}`],
    ] : [
      [`The core theme is ${meaning}. In the area of ${lens}, notice what you pay attention to first and what you tend to avoid saying or checking.`],
      [`${t(positioning[index])} ${frames.current} Relate ${meaning} to one behavior or event you actually observed in that decision.`],
      [reversed ? `The reversal makes a repair visible. Look for a manageable way to recover ${balance}, using the people or resources you already have.` : `The strength is being able to practice ${meaning}. Recall one occasion when this helped and identify what you can safely repeat now.`],
      [`The challenge is ${t(card.reversedMeaning)}. Check for an observable example and consider whether an assumption is making the issue look bigger or smaller than it is.`],
      [`At your next review, look for observable change in ${lens}. ${frames.outlook}`],
      [`${reversed ? 'Address the blockage before adding momentum. ' : ''}${move[0].toUpperCase() + move.slice(1)}. Check whether the exercise brings more clarity to ${lens}. ${frames.review}`],
    ],
  };
}
