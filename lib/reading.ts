import { asciiDigits, getAstrology, local, parseBirthdate, weekdays } from './astrology.ts';
import type { Lang, Local } from './astrology.ts';
import { getCard, orient, uprightSpread } from './tarotDeck.ts';
import type { Orientations } from './tarotDeck.ts';
import { getMahaBote, validBirthMyanmarYear } from './mahabote.ts';

export const topics = {
  wellbeing: {
    label:['Wellbeing','ကျန်းမာရေး / စိတ်ငြိမ်မှု'], icon:'♡',
    risk:['Stress can make a short-term feeling seem permanent.','ဖိအားများတဲ့အခါ ခဏတာ ခံစားချက်ကို အမြဲတမ်းဖြစ်နေမယ်လို့ ထင်မိနိုင်ပါတယ်။'],
    step:['Set aside a few minutes to identify one thing that would ease your day.','ဒီနေ့ကို နည်းနည်းသက်သာစေမယ့် အရာတစ်ခု စဉ်းစားဖို့ မိနစ်အနည်းငယ် ဖယ်ထားပါ။'],
    question:['What would make today feel a little more manageable?','ဒီနေ့ကို နည်းနည်းပိုပြီး ကိုင်တွယ်ရလွယ်စေမယ့် အရာက ဘာလဲ။'],
  },
  career: {
    label:['Career / Work','အလုပ်အကိုင်'], icon:'▣',
    risk:['Waiting on one employer without a reply date can narrow your options.','အကြောင်းပြန်မယ့်ရက် မသိဘဲ အလုပ်ရှင်တစ်ဦးတည်းကို စောင့်နေရင် ရွေးချယ်စရာ နည်းသွားနိုင်ပါတယ်။'],
    step:['Set a follow-up date for the opportunity you are waiting on, and put it on your calendar today.','စောင့်နေတဲ့ အလုပ်အခွင့်အလမ်းကို ဘယ်ရက် ပြန်မေးမလဲ သတ်မှတ်ပြီး ဒီနေ့ ပြက္ခဒိန်ထဲ ထည့်ထားပါ။'],
    question:['What would you do this week if that reply never came?','အဲဒီအကြောင်းပြန်စာ မလာခဲ့ရင် ဒီတစ်ပတ်မှာ ဘာလုပ်နိုင်မလဲ။'],
  },
  business: {
    label:['Business Risk','စီးပွားရေး စွန့်စားမှု'], icon:'↗',
    risk:['Past spending can make it harder to walk away, even when the cash available is shrinking.','ပြီးခဲ့တဲ့ အသုံးစရိတ်တွေကြောင့် ဆက်ခံနိုင်မယ့် ငွေ နည်းလာတာတောင် ရပ်လိုက်ဖို့ ခက်နိုင်ပါတယ်။'],
    step:['Write down your current cash balance and essential monthly expenses to see how many months you can cover.','လက်ကျန်ငွေနဲ့ လစဉ် မဖြစ်မနေ ကုန်မယ့် စရိတ်ကို ရေးပြီး လက်ရှိငွေနဲ့ ဘယ်နှလ ခံနိုင်မလဲ တွက်ပါ။'],
    question:['What evidence would make you pause before putting more money in?','ငွေထပ်မထည့်ခင် ခဏရပ်ဖို့ ဘယ်လို အထောက်အထားမျိုး လိုမလဲ။'],
  },
  love: {
    label:['Love & Relationships','အချစ်နှင့် ဆက်ဆံရေး'], icon:'♡',
    risk:['Urgency can make you treat a guess about someone else’s feelings as a fact.','အလျင်စလိုဖြစ်တဲ့အခါ တစ်ဖက်လူရဲ့ ခံစားချက်ကို ကိုယ်ထင်သလို အမှန်ယူမိနိုင်ပါတယ်။'],
    step:['Write one sentence about what you actually observed and one honest question you could ask the other person.','ကိုယ်တကယ် မြင်ခဲ့တာကို တစ်ကြောင်းရေးပြီး တစ်ဖက်လူကို ရိုးရိုးသားသား မေးနိုင်မယ့် မေးခွန်းတစ်ခု စဉ်းစားပါ။'],
    question:['What could you ask directly instead of having to guess?','ကိုယ့်ဘာသာ ခန့်မှန်းနေမယ့်အစား ဘာကို တိုက်ရိုက် မေးနိုင်မလဲ။'],
  },
  life: {
    label:['Life Direction','ဘဝဦးတည်ရာ'], icon:'✧',
    risk:['Waiting to feel completely certain can keep you from getting the experience that would clarify the choice.','လုံးဝ သေချာသွားတဲ့အထိ စောင့်နေရင် ဆုံးဖြတ်ရလွယ်စေမယ့် လက်တွေ့အတွေ့အကြုံ မရနိုင်ပါဘူး။'],
    step:['Pick one direction and schedule a 30-minute experiment you can try this week.','စိတ်ဝင်စားတဲ့ လမ်းကြောင်းတစ်ခု ရွေးပြီး ဒီတစ်ပတ် မိနစ် ၃၀ လက်တွေ့ စမ်းမယ့်အချိန် သတ်မှတ်ပါ။'],
    question:['What small experiment would teach you something you cannot learn by thinking alone?','စဉ်းစားနေရုံနဲ့ မသိနိုင်တာကို သိလာဖို့ ဘာလေးတစ်ခု လက်တွေ့ စမ်းကြည့်နိုင်မလဲ။'],
  },
} satisfies Record<string, { label: Local; icon: string; risk: Local; step: Local; question: Local }>;

export const generalTopic = {
  label:['General reflection','အထွေထွေ ပြန်သုံးသပ်မှု'],
  risk:['Uncertainty can make an assumption feel more solid than it is.','မသေချာတဲ့အခါ ကိုယ်ထင်ထားတာကို သေချာတဲ့အချက်လို ယူမိနိုင်ပါတယ်။'],
  step:['Write down one fact, one assumption, and one thing you can check today.','သိထားတဲ့ အချက်တစ်ခု၊ ယူဆထားတာတစ်ခုနဲ့ ဒီနေ့ စစ်နိုင်တာတစ်ခုကို ရေးပါ။'],
  question:['Which part of this situation could you check for yourself today?','ဒီအခြေအနေထဲက ဘယ်အချက်ကို ဒီနေ့ ကိုယ်တိုင် စစ်ကြည့်နိုင်မလဲ။'],
} satisfies { label: Local; risk: Local; step: Local; question: Local };

export const readingStyles = {
  traditional:['Traditional · MahaBote','မဟာဘုတ် / ရိုးရာဗေဒင်'],
  astrology:['Astrology','ဂြိုဟ်စီးကြောင်း'],
  symbolic:['Tarot / Symbolic','Tarot / သင်္ကေတ'],
  psychology:['Psychology-Guided','စိတ်ပညာပေါင်းစပ်'],
} satisfies Record<string,Local>;

type ReadingStyle = keyof typeof readingStyles;
const validReadingStyle = (value: unknown): value is ReadingStyle =>
  typeof value === 'string' && Object.hasOwn(readingStyles,value);

export function validKeyDate(value: unknown): value is string {
  if (value === '') return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value;
}

export const consultationTopics = {
  general:generalTopic.label,
  career:['Career','အလုပ်အကိုင်'],
  business:['Finance','ငွေကြေး'],
  love:['Relationships','ဆက်ဆံရေး'],
  life:['Decisions','လမ်းဆုံလမ်းခွ'],
  wellbeing:topics.wellbeing.label,
} satisfies Record<string,Local>;

export type Topic = keyof typeof topics | 'general';
export interface Profile {
  birthdate: string;
  birthMyanmarYear?: number;
  weekday?: number | null;
  topic?: Topic;
  readingStyle?: ReadingStyle;
  birthTime?: string;
  birthplace?: string;
  name?: string;
}
export type Spread = readonly [number, number, number];
export const validTopic = (value: unknown): value is Topic =>
  typeof value === 'string' && (value === 'general' || Object.hasOwn(topics, value));

export function getProfile(value: unknown, {allowUndated = false} = {}): Profile | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  const {birthdate, birthMyanmarYear, weekday = null} = data;
  const topic = data.topic || 'general';
  const readingStyle = data.readingStyle;
  if (readingStyle !== undefined && !validReadingStyle(readingStyle)) return null;
  if (typeof birthdate !== 'string' || !validTopic(topic)) return null;
  const date = parseBirthdate(birthdate);
  if (!date && !(allowUndated && birthdate === '')) return null;
  if (birthMyanmarYear !== undefined && !validBirthMyanmarYear(birthMyanmarYear,date)) return null;
  if (weekday !== null && (typeof weekday !== 'number' || !Number.isInteger(weekday) || weekday < 0 || weekday >= weekdays.length)) return null;
  const birthTime = optionalText(data.birthTime, 12);
  const birthplace = optionalText(data.birthplace, 100);
  const name = optionalText(data.name, 80);
  if (birthTime === null || birthplace === null || name === null) return null;
  const time = asciiDigits(birthTime);
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  return {birthdate, weekday, topic, birthTime:time, birthplace, name,
    ...(birthMyanmarYear === undefined ? {} : {birthMyanmarYear}), ...(readingStyle === undefined ? {} : {readingStyle})};
}

function optionalText(value: unknown, limit: number) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string' || value.length > limit || /[\u0000-\u001f\u007f]/.test(value)) return null;
  return value.trim();
}

export function birthWeekday(profile: Profile, date = parseBirthdate(profile.birthdate)!) {
  const day = date.getUTCDay();
  const hour = profile.birthTime ? Number(asciiDigits(profile.birthTime).slice(0,2)) : null;
  const weekdayFromTime = day === 3 && hour !== null ? (hour < 12 ? 3 : 7) : null;
  const weekday = profile.weekday ?? weekdayFromTime;
  const mismatch = weekday !== null && weekdays[weekday]?.[0] !== day;
  return {weekday, weekdayFromTime, stored:mismatch ? (day === 3 ? null : day) : weekday ?? (day === 3 ? null : day)};
}

export function profileChart(profile: Profile) {
  const date = parseBirthdate(profile.birthdate)!;
  const {weekday, weekdayFromTime} = birthWeekday(profile,date);
  const chart = getAstrology(date, weekday);
  return {
    ...chart, date,
    myanmar: {
      mahaBote:getMahaBote(date,profile.birthMyanmarYear),
      ...chart.myanmar,
      weekdayIndex: chart.myanmar.mismatch ? date.getUTCDay() : weekday ?? date.getUTCDay(),
      conflictingSplit: weekdayFromTime !== null && profile.weekday != null && profile.weekday !== weekdayFromTime,
    },
  };
}

export function getSpread(value: unknown): Spread | null {
  if (!Array.isArray(value) || value.length !== 3 || new Set(value).size !== 3 ||
      !value.every(number => typeof number === 'number' && getCard(number))) return null;
  return [value[0], value[1], value[2]];
}

const strengths = {
  fire:['initiative','အစပြုလိုစိတ်'],
  earth:['patience with practical details','လက်တွေ့ အသေးစိတ်ကို စိတ်ရှည်စွာ ကိုင်တွယ်နိုင်မှု'],
  air:['looking at the situation from a different angle','အခြေအနေကို ရှုထောင့်ပြောင်းပြီး ကြည့်နိုင်မှု'],
  water:['noticing emotional undercurrents','စကားလုံးတွေနောက်ကွယ်က ခံစားချက်ကို သတိပြုနိုင်မှု'],
} satisfies Record<string, Local>;

export function readingTopic(profile: Profile) {
  return profile.topic && profile.topic !== 'general' ? topics[profile.topic] : generalTopic;
}

export function makeReading(profile: Profile, spread: Spread, lang: Lang, orientations: Orientations = uprightSpread) {
  const chart = profileChart(profile);
  const cards = spread.map((number,index) => orient(getCard(number)!,orientations[index]));
  const [past, present, future] = cards;
  const t = (pair: Local) => local(pair, lang);
  const strength = t(strengths[chart.western.element]);
  const topic = readingTopic(profile);

  return {
    chart, cards, topic,
    sections: lang === 'en' ? [
      `Read ${t(chart.western.sign)} as a prompt to draw on ${strength}. The present card, ${t(present.name)}, brings the theme of ${t(present.meaning)} into focus.`,
      `The past card, ${t(past.name)}, raises the theme of ${t(past.meaning)}. Check whether an old habit is shaping how you see this choice. ${t(topic.risk)}`,
      `Use ${t(future.name)} and its theme of ${t(future.meaning)} to reflect on how you take the next step. ${t(topic.step)}`,
    ] : [
      `${t(chart.western.sign)} ကို ${strength} အသုံးချနိုင်ဖို့ သတိပေးချက်တစ်ခုလို ကြည့်ပါ။ လက်ရှိကတ် «${t(present.name)}» က ${t(present.meaning)} ကို အလေးထားပြီး စဉ်းစားဖို့ ဖိတ်ခေါ်ပါတယ်။`,
      `အတိတ်ကတ် «${t(past.name)}» မှာ ${t(past.meaning)} ဆိုတဲ့ အကြောင်းအရာ ပါပါတယ်။ အကျင့်ဟောင်းတစ်ခုက ဒီဆုံးဖြတ်ချက်ကို ဘယ်လို မြင်စေသလဲ သတိထားကြည့်ပါ။ ${t(topic.risk)}`,
      `«${t(future.name)}» မှာပါတဲ့ ${t(future.meaning)} ကို နောက်ခြေလှမ်းအတွက် ပြန်စဉ်းစားစရာအဖြစ် သုံးပါ။ ${t(topic.step)}`,
    ],
  };
}

