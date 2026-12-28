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

export function getMahaBote(birthdate: Date) {
  // The app stores the entered civil date as a UTC date label, not as a birth instant.
  const julianDay = Math.floor(birthdate.getTime() / DAY_MS) + UNIX_EPOCH_JDN;
  const year = Math.floor((julianDay - 0.5 - MYANMAR_EPOCH) / MYANMAR_SOLAR_YEAR);
  const weekdayCode = (birthdate.getUTCDay() + 1) % 7;
  const difference = year - weekdayCode;
  const quotient = Math.floor(difference / 7);
  const remainder = difference - quotient * 7;

  return {year, weekdayCode, weekday:weekdayNames[weekdayCode], remainder, difference, quotient, house:houses[remainder]};
}

export function verifiedBirthMetadata(date: Date) {
  const result = getMahaBote(date);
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

