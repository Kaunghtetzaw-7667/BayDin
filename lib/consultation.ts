import { detectSystem } from './details.ts';
import { local } from './astrology.ts';
import type { Lang } from './astrology.ts';

export function consultationOpening(lang: Lang, name = '') {
  const greeting = name && (lang === 'my' ? `${name} ရေ၊ ` : `${name}, `);
  return greeting + local([
    'I have the birth details you shared. Let’s start with what’s happening now. What’s on your mind, and what decision feels hardest to make?',
    'ဖြည့်ထားတဲ့ မွေးဖွားမှု အချက်အလက်တွေ ရပါပြီ။ အခုဖြစ်နေတာကနေ စပြောရအောင်။ ဘာက စိတ်ပူစေတာလဲ၊ ဘယ်ဆုံးဖြတ်ချက်က အခက်ဆုံးဖြစ်နေလဲ။',
  ],lang);
}

const smallTalk = /^(?:hi|hello|hey|thanks(?: so much| again)?|thank you|ok(?:ay)?|yes|no|sure|please|go ahead|ready|start(?: reading)?|let'?s (?:start|go)|မင်္ဂလာပါ|ဟုတ်|ဟုတ်ကဲ့|ဟုတ်ပါတယ်|အင်း|အိုကေ|ရပါတယ်|ကျေးဇူး(?:တင်ပါတယ်)?|စမယ်|စပါ|ဖတ်ပေးပါ)[\s.!?၊။]*$/iu;
const readingOnly = /^(?:(?:please|can you|could you|show me|read|give me|i want|tell me about|my|the)\s+)*(?:western(?: zodiac| astrology)?|chinese(?: zodiac| astrology)?|myanmar(?: mahabote| astrology)?|maha\s*bote|grand synthesis|tarot(?: spread)?)(?:\s+(?:reading|first|please|for me|now))*[.!? ]*$|^(?:မြန်မာ\s*)?(?:မဟာဘုတ်|အနောက်တိုင်းရာသီခွင်|တရုတ်\s*ရာသီခွင်|တားရော့(?:ကတ်)?|ပေါင်းစည်းသုံးသပ်ချက်)(?:\s*(?:ပဲ|ကို|အရင်|ဖတ်ပေးပါ|ကြည့်ပေးပါ|ဖတ်ပါ|ပြောပါ))*[။ ]*$/iu;

const genericRequest = /^(?:(?:can you|could you|would you|please|i (?:only )?want(?: to see)?|i(?:'d| would) like|show me|give me|do|start|read|tell me about)\s+)*(?:(?:a|my|the|some)\s+)*(?:(?:tarot|astrology|horoscope|zodiac|mahabote)\s+(?:card|spread|reading|result)|reading|tarot|horoscope|fortune|prediction)(?:\s+(?:please|now|first|for me))*[\s.!?]*$|^(?:ဗေဒင်|ဖတ်ချက်|ကတ်|တားရော့)(?:\s*(?:ပဲ|ကို|အရင်|လေး|ဖတ်|ဖတ်ပေး|ဖတ်ပေးပါ|ကြည့်|ကြည့်ပေး|ကြည့်ပေးပါ|ပြောပေးပါ|သိချင်တယ်|ဟောပေးပါ|ဟောပေး))[။\s]*$/iu;

export function hasSituation(text: string) {
  const value = text.trim();
  if (!value || smallTalk.test(value) || readingOnly.test(value) || genericRequest.test(value)) return false;
  const latinWords = value.match(/[\p{Script=Latin}\p{N}]+/gu)?.length ?? 0;
  const myanmarLetters = value.match(/[\u1000-\u1021]/g)?.length ?? 0;
  if (detectSystem(value) && latinWords < 4 && myanmarLetters < 12) return false;
  return latinWords >= 3 || myanmarLetters >= 5;
}

