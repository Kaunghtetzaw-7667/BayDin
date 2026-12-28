export type Lang = 'my' | 'en';
export type Local = readonly [string, string];
export const local = (pair: Local, lang: Lang) => pair[lang === 'my' ? 1 : 0];
export const asciiDigits = (text: string) => text.replace(/[၀-၉]/g, digit => String(digit.charCodeAt(0) - 0x1040));

export const elements = {
  fire: ['Fire', 'မီး'], earth: ['Earth', 'မြေ'], air: ['Air', 'လေ'], water: ['Water', 'ရေ'],
  earthWater: ['Earth / Water', 'မြေ / ရေ'], fireAir: ['Fire / Air', 'မီး / လေ'],
  earthEther: ['Earth / Ether', 'မြေ / အာကာသ'],
} as const;
const planets = {
  mars: ['Mars', 'အင်္ဂါဂြိုဟ်'], venus: ['Venus', 'သောကြာဂြိုဟ်'],
  mercury: ['Mercury', 'ဗုဒ္ဓဟူးဂြိုဟ်'], moon: ['Moon', 'လ'], sun: ['Sun', 'နေ'],
  jupiter: ['Jupiter', 'ကြာသပတေးဂြိုဟ်'], saturn: ['Saturn', 'စနေဂြိုဟ်'],
  rahu: ['Rahu', 'ရာဟု'],
} as const;

const signs = [
  [120, '♒', ['Aquarius', 'ကုမ်ရာသီ'], 'saturn', 'air'],
  [219, '♓', ['Pisces', 'မိန်ရာသီ'], 'jupiter', 'water'],
  [321, '♈', ['Aries', 'မိဿရာသီ'], 'mars', 'fire'],
  [420, '♉', ['Taurus', 'ပြိဿရာသီ'], 'venus', 'earth'],
  [521, '♊', ['Gemini', 'မေထုန်ရာသီ'], 'mercury', 'air'],
  [621, '♋', ['Cancer', 'ကရကဋ်ရာသီ'], 'moon', 'water'],
  [723, '♌', ['Leo', 'သိဟ်ရာသီ'], 'sun', 'fire'],
  [823, '♍', ['Virgo', 'ကန်ရာသီ'], 'mercury', 'earth'],
  [923, '♎', ['Libra', 'တူရာသီ'], 'venus', 'air'],
  [1023, '♏', ['Scorpio', 'ဗြိစ္ဆာရာသီ'], 'mars', 'water'],
  [1122, '♐', ['Sagittarius', 'ဓနုရာသီ'], 'jupiter', 'fire'],
  [1222, '♑', ['Capricorn', 'မကာရရာသီ'], 'saturn', 'earth'],
] as const;

const modalities = [
  ['Fixed','တည်မြဲ'],['Mutable','လိုက်လျောညီထွေ'],['Cardinal','အစပြု'],
] as const;
const chineseElements = [
  ['Wood','သစ်'],['Fire','မီး'],['Earth','မြေ'],['Metal','သတ္တု'],['Water','ရေ'],
] as const;
const polarities = [['Yang','ယန်'],['Yin','ယင်']] as const;

const animals = [
  ['Rat', 'ကြွက်'], ['Ox', 'နွား'], ['Tiger', 'ကျား'], ['Rabbit', 'ယုန်'],
  ['Dragon', 'နဂါး'], ['Snake', 'မြွေ'], ['Horse', 'မြင်း'], ['Goat', 'ဆိတ်'],
  ['Monkey', 'မျောက်'], ['Rooster', 'ကြက်'], ['Dog', 'ခွေး'], ['Pig', 'ဝက်'],
] as const;

export const weekdays = [
  [0, ['Sunday', 'တနင်္ဂနွေ'], 'sun', 'fire', ['Garuda', 'ဂဠုန်']],
  [1, ['Monday', 'တနင်္လာ'], 'moon', 'earthWater', ['Tiger', 'ကျား']],
  [2, ['Tuesday', 'အင်္ဂါ'], 'mars', 'fireAir', ['Lion', 'ခြင်္သေ့']],
  [3, ['Wednesday morning', 'ဗုဒ္ဓဟူးနေ့ နံနက်ပိုင်း'], 'mercury', 'water', ['Tusked elephant', 'အစွယ်ရှိဆင်']],
  [4, ['Thursday', 'ကြာသပတေး'], 'jupiter', 'earthEther', ['Rat', 'ကြွက်']],
  [5, ['Friday', 'သောကြာ'], 'venus', 'water', ['Guinea pig', 'ပူး']],
  [6, ['Saturday', 'စနေ'], 'saturn', 'earth', ['Naga', 'နဂါး']],
  [3, ['Wednesday afternoon (Rahu)', 'ဗုဒ္ဓဟူးနေ့ မွန်းလွဲပိုင်း (ရာဟု)'], 'rahu', 'air', ['Tuskless elephant', 'အစွယ်မဲ့ဆင်']],
] as const;
export const MIN_YEAR = 1901;
const lunar = new Intl.DateTimeFormat('en-u-ca-chinese-nu-latn', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: 'numeric', day: 'numeric',
});

export function parseBirthdate(text: string, now = new Date()) {
  const input = asciiDigits(text.trim());
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
  const dayFirst = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(input);
  if (!iso && !dayFirst) return null;
  const [,yearText,monthText,dayText] = iso ?? ['',dayFirst![3],dayFirst![2],dayFirst![1]];
  const [year, month, day] = [Number(yearText), Number(monthText), Number(dayText)];
  const date = new Date(Date.UTC(year, month - 1, day));
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (year < MIN_YEAR || date.getTime() > today || date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date;
}

export function getAstrology(date: Date, manualWeekday: number | null = null) {
  const key = (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
  const signIndex = signs.findLastIndex(([start]) => key >= start);
  const index = signIndex < 0 ? signs.length - 1 : signIndex;
  const [, glyph, sign, ruler, element] = signs[index];
  const year = Number(lunar.formatToParts(date).find(part => String(part.type) === 'relatedYear')?.value);
  if (!Number.isInteger(year)) throw new Error('The Chinese calendar requires a modern ICU runtime.');
  const animal = animals[((year - 4) % 12 + 12) % 12];
  const stem = ((year - 4) % 10 + 10) % 10;
  const day = date.getUTCDay();
  const mismatch = manualWeekday !== null && weekdays[manualWeekday]?.[0] !== day;
  const splitUnknown = day === 3 && (manualWeekday === null || mismatch);
  const [, weekday, planet, weekdayElement, symbol] = weekdays[manualWeekday !== null && !mismatch ? manualWeekday : day];
  return {
    western: { glyph, sign, ruler: planets[ruler], element, elementName: elements[element], modality:modalities[index % 3] },
    chinese: { year, animal, element:chineseElements[Math.floor(stem / 2)], polarity:polarities[stem % 2] },
    myanmar: {
      weekday: splitUnknown ? ['Wednesday', 'ဗုဒ္ဓဟူး'] as const : weekday,
      planet: splitUnknown ? ['Mercury / Rahu', 'ဗုဒ္ဓဟူးဂြိုဟ် / ရာဟု'] as const : planets[planet],
      element: splitUnknown ? ['Water / Air', 'ရေ / လေ'] as const : elements[weekdayElement],
      symbol: splitUnknown ? ['Elephant', 'ဆင်'] as const : symbol,
      splitUnknown, mismatch,
    },
  };
}

