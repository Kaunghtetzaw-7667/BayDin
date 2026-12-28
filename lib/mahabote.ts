import { local } from './astrology.ts';
import type { Lang } from './astrology.ts';

const houses = [
  ['Binga', 'ဘင်္ဂ'],
  ['Atun', 'အထွန်း'],
  ['Yaza', 'ရာဇ'],
  ['Adipati', 'အဓိပတိ'],
  ['Marana', 'မရဏ'],
  ['Thike', 'သိုက်'],
  ['Puti', 'ပုတိ'],
] as const;

const weekdayNames = [
  ['Saturday', 'စနေ'],
  ['Sunday', 'တနင်္ဂနွေ'],
  ['Monday', 'တနင်္လာ'],
  ['Tuesday', 'အင်္ဂါ'],
  ['Wednesday', 'ဗုဒ္ဓဟူး'],
  ['Thursday', 'ကြာသပတေး'],
  ['Friday', 'သောကြာ'],
] as const;

const DAY_MS = 86_400_000;
const UNIX_EPOCH_JDN = 2_440_588;
// Myanmar Era solar-year constants and civil-date convention documented by Yan Naing Aye.
const MYANMAR_SOLAR_YEAR = 1_577_917_828 / 4_320_000;
const MYANMAR_EPOCH = 1_954_168.050623;

function julianDay(date: Date) {
  return Math.floor(date.getTime() / DAY_MS) + UNIX_EPOCH_JDN;
}

function myanmarYear(day: number) {
  return Math.floor((day - 0.5 - MYANMAR_EPOCH) / MYANMAR_SOLAR_YEAR);
}

export function validBirthMyanmarYear(value: unknown, date: Date | null): value is number {
  return date !== null && typeof value === 'number' && Number.isInteger(value) &&
    Math.abs(value - myanmarYear(julianDay(date))) <= 1;
}

export function getMahaBote(birthdate: Date, birthMyanmarYear?: number) {
  // The app stores the entered civil date as a UTC date label, not as a birth instant.
  const year = birthMyanmarYear ?? myanmarYear(julianDay(birthdate));
  const weekdayCode = (birthdate.getUTCDay() + 1) % 7;
  const difference = year - weekdayCode;
  const quotient = Math.floor(difference / 7);
  const remainder = difference - quotient * 7;

  return {year, weekdayCode, weekday:weekdayNames[weekdayCode], remainder, difference, quotient, house:houses[remainder]};
}

export function verifiedBirthMetadata(date: Date, birthMyanmarYear?: number) {
  const result = getMahaBote(date,birthMyanmarYear);
  return {
    isoDate:date.toISOString().slice(0,10),
    gregorianWeekdayIndex:date.getUTCDay(),
    weekday:result.weekday,
    mahaBote:{
      myanmarYear:result.year, weekdayCode:result.weekdayCode, remainder:result.remainder,
      placement:result.house, isAdhipati:result.remainder === 3,
    },
  };
}

export const consultationOverviewHeadings = {
  my: ['မဟာဘုတ် (၇ တိုင်နှင့် လက်ရှိအသက်)','တားရော့ကတ် သီးသန့်ဟောချက်','ပေါင်းစပ် အနှစ်ချုပ်'],
  en: ['MahaBote (seven pillars and current age)','Tarot reading','Combined synthesis'],
} as const;

/* Myanmar lunar conversions adapted from mmcal, https://github.com/yan9a/mmcal.
MIT License — Copyright (c) 2018 Yan Naing Aye

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const MYANMAR_LUNAR_MONTH = 1_577_917_828 / 53_433_336;

function watat(year: number) {
  // Astro Mirror accepts birth years from 1901, so only the modern eras are needed.
  const modern = year >= 1312;
  const excessMonths = modern ? 8 : 4;
  const drift = MYANMAR_SOLAR_YEAR / 12 - MYANMAR_LUNAR_MONTH;
  let excess = (MYANMAR_SOLAR_YEAR * (year + 3739)) % MYANMAR_LUNAR_MONTH;
  if (excess < drift * (12 - excessMonths)) excess += MYANMAR_LUNAR_MONTH;
  const offset = modern ? (year === 1377 ? 0.5 : -0.5) : (year === 1261 ? -2 : -1);
  const fullMoon = Math.round(MYANMAR_SOLAR_YEAR * year + MYANMAR_EPOCH - excess + 4.5 * MYANMAR_LUNAR_MONTH + offset);
  const exception = [1263,1264,1344,1345].includes(year);
  return {fullMoon, leap:(excess >= MYANMAR_LUNAR_MONTH - drift * excessMonths) !== exception};
}

function lunarYear(year: number) {
  const current = watat(year);
  let gap = 1;
  let prior = watat(year - gap);
  while (!prior.leap && gap < 3) prior = watat(year - ++gap);
  const big = current.leap && (current.fullMoon - prior.fullMoon) % 354 === 31 ? 1 : 0;
  return {start:prior.fullMoon + 354 * gap - 102, common:current.leap ? 0 : 1, big};
}

export function myanmarLunarDate(date: Date) {
  const jdn = julianDay(date);
  const year = myanmarYear(jdn);
  const {start,common,big} = lunarYear(year);
  const length = 354 + (1 - common) * 30 + big;
  const cycleOffset = Math.floor((jdn - start) / length);
  const dayOfCycle = jdn - start + 1 - cycleOffset * length;
  const afterIntercalaryMonths = Math.floor((dayOfCycle + 423) / 512);
  const index = Math.floor((dayOfCycle - big * afterIntercalaryMonths + common * afterIntercalaryMonths * 30 + 29.26) / 29.544);
  const e = Math.floor((index + 12) / 16);
  const f = Math.floor((index + 11) / 16);
  return {year, cycleYear:year + cycleOffset, month:index + f * 3 - e * 4,
    day:dayOfCycle - Math.floor(29.544 * index - 29.26) - big * e + common * f * 30};
}

function lunarAnniversary(year: number, month: number, day: number) {
  const {start,common,big} = lunarYear(year);
  // Use ordinary Waso for a First Waso birthday in a year with no extra Waso.
  const targetMonth = month === 0 && common ? 4 : month;
  const monthLength = 30 - targetMonth % 2 + (targetMonth === 3 ? big : 0);
  const index = targetMonth + 4 - Math.floor((targetMonth + 15) / 16) * 4 + Math.floor((targetMonth + 12) / 16);
  return start + Math.min(day,monthLength) - 1 + Math.floor(29.544 * index - 29.26) -
    common * Math.floor((index + 11) / 16) * 30 + big * Math.floor((index + 12) / 16);
}

export function getMahaBoteTiming(birthdate: Date, asOf: Date, birthMyanmarYear?: number) {
  const birth = getMahaBote(birthdate,birthMyanmarYear);
  const birthLunar = myanmarLunarDate(birthdate);
  const currentLunar = myanmarLunarDate(asOf);
  const asOfDay = julianDay(asOf);
  const anniversary = lunarAnniversary(currentLunar.cycleYear,birthLunar.month,birthLunar.day);
  const lunarAnniversaryPassed = asOfDay >= anniversary;
  const completedMyanmarLunarYears = currentLunar.cycleYear - birthLunar.cycleYear - Number(!lunarAnniversaryPassed);
  // Date.UTC uses March 1 for a February 29 anniversary in non-leap years.
  const gregorianAnniversary = Date.UTC(asOf.getUTCFullYear(),birthdate.getUTCMonth(),birthdate.getUTCDate());
  const completedGregorianYears = asOf.getUTCFullYear() - birthdate.getUTCFullYear() - Number(asOf.getTime() < gregorianAnniversary);
  const pillar = (birth.remainder + completedMyanmarLunarYears) % houses.length;
  return {
    method:'baydin-birth-house-plus-completed-myanmar-lunar-years',
    asOf:asOf.toISOString().slice(0,10), birthLunar, currentMyanmarYear:currentLunar.year,
    birthMyanmarYearOverride:birthMyanmarYear ?? null,
    completedGregorianYears, completedMyanmarLunarYears, lunarAnniversaryPassed,
    lunarAnniversary:new Date((anniversary - UNIX_EPOCH_JDN) * DAY_MS).toISOString().slice(0,10),
    birth, age:{remainder:pillar,placement:houses[pillar]},
    pillars:houses.map((placement,remainder) => ({remainder,placement,isBirth:birth.remainder === remainder,isCurrent:pillar === remainder})),
  };
}

export function myanmarToday(now = new Date()) {
  // Use Myanmar civil midnight for age changes and keep the date itself in UTC.
  const parts = new Intl.DateTimeFormat('en',{
    timeZone:'Asia/Yangon', year:'numeric', month:'numeric', day:'numeric',
  }).formatToParts(now);
  const value = (type: string) => Number(parts.find(part => part.type === type)?.value);
  return new Date(Date.UTC(value('year'),value('month') - 1,value('day')));
}

export function mahaBoteExplanation(result: ReturnType<typeof getMahaBote>, lang: Lang) {
  const {year, weekday, weekdayCode, remainder, difference, quotient, house} = result;
  const text = (number: number) => lang === 'my'
    ? String(number).replace(/[0-9]/g, digit => String.fromCharCode(0x1040 + Number(digit)))
    : String(number);
  const format = (key: ReturnType<typeof getMahaBote>['house']) => local(key, lang);
  const days = weekdayNames.map((day, code) => `${local(day, lang)} ${text(code)}`).join(' · ');

  return {
    year:text(year), weekday:local(weekday, lang), code:text(weekdayCode),
    remainder:text(remainder), house:format(house),
    steps:lang === 'my' ? [
      `မွေးရက်ကို မြန်မာပြက္ခဒိန်သို့ ပြောင်းတွက်ရာ မြန်မာသက္ကရာဇ် ${text(year)} ရပါတယ်။ မြန်မာနှစ်ကို သင်္ကြန်အပြီး နှစ်ဆန်းတစ်ရက်နေ့မှာ ပြောင်းတွက်ပါတယ်။`,
      `မွေးနေ့က ${local(weekday, lang)} ဖြစ်လို့ နေ့နံဂဏန်း ${text(weekdayCode)} ကို သုံးပါတယ်။ ဒီနည်းမှာ ${days} လို့ သတ်မှတ်ပါတယ်။`,
      `မြန်မာသက္ကရာဇ်ထဲက နေ့နံဂဏန်းကို နုတ်ပါတယ်။ ${text(year)} − ${text(weekdayCode)} = ${text(difference)}။ ${text(difference)} ကို ၇ နဲ့စားရင် ${text(quotient)} ရပြီး အကြွင်း ${text(remainder)} က ${format(house)} အိမ် ဖြစ်ပါတယ်။`,
    ] : [
      `The birth date converts to Myanmar Era year ${text(year)}. The year changes on Myanmar New Year’s Day, after Thingyan.`,
      `The birth weekday is ${local(weekday, lang)}, so its code is ${text(weekdayCode)}. The weekday codes are ${days}.`,
      `Subtract the weekday code from the Myanmar year: ${text(year)} − ${text(weekdayCode)} = ${text(difference)}. Dividing ${text(difference)} by 7 gives ${text(quotient)} with remainder ${text(remainder)}, which maps to the ${format(house)} house.`,
    ],
    lookup:houses.map((name, index) => `${text(index)} ${format(name)}`).join(' · '),
    note:lang === 'my'
      ? 'မဟာဘုတ်အိမ်တွက်ဖို့ မွေးချိန်နဲ့ မွေးရပ်ဒေသ မလိုပါ။ ဗုဒ္ဓဟူးနံနက်နဲ့ ရာဟု နှစ်မျိုးစလုံးကို မဟာဘုတ်တွက်ရာမှာ ဗုဒ္ဓဟူး (၄) အဖြစ် သုံးပါတယ်။'
      : 'Birth time and place are optional. Wednesday morning and afternoon (Rahu) both use Wednesday’s code of 4 for the house.',
  };
}

