import { local } from '../astrology.ts';
import type { Lang, Local } from '../astrology.ts';
import { hasSituation } from '../consultation.ts';
import { detailLabels, focusNames, makeDetails, validFocus } from '../details.ts';
import { getProfile, getSpread, makeReading } from '../reading.ts';
import type { Topic } from '../reading.ts';
import { getOrientations } from '../tarotDeck.ts';
import { grandSynthesis, shortText, summaryCard } from '../product.ts';
import { requestLiveMentor, supportReply } from './chat.ts';
import type { Turn } from './chat.ts';

type Cue = {
  pattern:RegExp; topic:Topic; acknowledgment:Local; check:Local; action:Local; question:Local;
};

const cues: Cue[] = [
  {
    pattern:/\b(?:waiting|delayed?|heard back|reply|response|pending|interview)\b|စောင့်|နောက်ကျ|အကြောင်းမပြန်|အင်တာဗျူး/iu, topic:'general',
    acknowledgment:['Waiting on someone else leaves part of the decision out of your hands.','တစ်ဖက်က အဖြေပေးမှ သိရမယ့်အပိုင်းရှိတော့ စောင့်နေရတာ ပင်ပန်းနိုင်ပါတယ်။'],
    check:['Separate the reply you are waiting for from the step you can take before it arrives.','စောင့်နေတဲ့ အဖြေနဲ့ အဖြေမလာခင် ကိုယ်လုပ်နိုင်တာကို ခွဲကြည့်ပါ။'],
    action:['Choose a follow-up date. Put one alternative on the calendar for that same day.','ပြန်မေးမယ့်ရက် သတ်မှတ်ပြီး အဲဒီနေ့မှာ စလို့ရမယ့် အခြားရွေးချယ်မှုတစ်ခုကိုပါ ပြက္ခဒိန်ထဲ ရေးထားပါ။'],
    question:['If the reply is still missing by your follow-up date, what will you do first?','ပြန်မေးမယ့်ရက်မှာ အဖြေမရသေးရင် ဘာကို အရင်စလုပ်မလဲ။'],
  },
  {
    pattern:/\b(?:money|cash|rent|debt|savings|cost|budget|payment|runway)\b|ငွေ|ပိုက်ဆံ|အိမ်လခ|အကြွေး|ကုန်ကျစရိတ်/iu, topic:'business',
    acknowledgment:['Money pressure can make a short deadline feel like the only thing that matters.','ငွေကြေးဖိအားရှိရင် နီးနေတဲ့ နောက်ဆုံးရက်ကိုပဲ အာရုံရောက်သွားတတ်ပါတယ်။'],
    check:['Write down the amount already available and the next essential expense. Keep expected money separate until it arrives.','လက်ထဲရှိပြီးသားငွေနဲ့ နောက်ထပ် မဖြစ်မနေ ပေးရမယ့် စရိတ်ကို ရေးပါ။ ဝင်လာမယ်လို့ မျှော်ထားတဲ့ငွေကို သီးခြားမှတ်ပါ။'],
    action:['Identify one essential expense and its actual due date before making a new commitment.','ကတိအသစ် မပေးခင် အရေးကြီးတဲ့ စရိတ်တစ်ခုနဲ့ အဲဒါပေးရမယ့်ရက်ကို သေချာရေးပါ။'],
    question:['Which essential payment is due first, and what date is it due?','မဖြစ်မနေ ပေးရမယ့် စရိတ်တွေထဲမှာ ဘယ်စရိတ်ကို ဘယ်ရက် အရင်ပေးရမလဲ။'],
  },
  {
    pattern:/\b(?:partner|relationship|girlfriend|boyfriend|marriage|breakup|spouse|argument|husband|wife)\b|ချစ်သူ|အချစ်|အိမ်ထောင်|ရန်ဖြစ်|စကားများ|ဆက်ဆံရေး/iu,topic:'love',
    acknowledgment:['It can be hard to read where you stand when the other person’s next move is uncertain.','တစ်ဖက်လူ ဘာဆက်လုပ်မလဲ မသေချာရင် ကိုယ့်အနေအထားကို နားလည်ဖို့ ခက်နိုင်ပါတယ်။'],
    check:['Separate what the other person actually said or did from what you suspect it means.','တစ်ဖက်က တကယ်ပြောခဲ့တာ၊ လုပ်ခဲ့တာနဲ့ အဲဒါကို ကိုယ်အဓိပ္ပါယ်ကောက်ထားပုံကို ခွဲပါ။'],
    action:['Write one observation and one direct question you can ask without assigning blame.','တကယ်သတိထားမိတဲ့ အချက်တစ်ခုနဲ့ အပြစ်မတင်ဘဲ တိုက်ရိုက်မေးနိုင်တဲ့ မေးခွန်းတစ်ခုကို ရေးထားပါ။'],
    question:['What could you ask them directly that would remove the biggest guess you’re making?','ကိုယ်အဓိက ခန့်မှန်းနေရတဲ့ အချက်ကို ရှင်းဖို့ တစ်ဖက်လူကို ဘာတိုက်ရိုက် မေးနိုင်မလဲ။'],
  },
  {
    pattern:/\b(?:job|work|workplace|boss|hiring|career|resign|application|employer|promotion|offer)\b|အလုပ်|လျှောက်|ရာထူး|နုတ်ထွက်/iu, topic:'career',
    acknowledgment:['A work decision gets easier to handle when you know which part is actually in your control.','အလုပ်ကိစ္စမှာ ဘယ်အပိုင်းကို ကိုယ်ထိန်းနိုင်လဲ သိရင် ဆုံးဖြတ်ရ ပိုလွယ်လာပါတယ်။'],
    check:['Use a concrete event at work or in the application process to test your interpretation.','အလုပ်မှာ သို့မဟုတ် အလုပ်လျှောက်တဲ့အခါ တကယ်ဖြစ်ခဲ့တဲ့ အဖြစ်အပျက်တစ်ခုနဲ့ ကိုယ်ယူဆထားတာကို စစ်ပါ။'],
    action:['Write down one person you can contact and one question that would make the decision easier.','ဆက်သွယ်လို့ရမယ့် လူတစ်ယောက်နဲ့ ဆုံးဖြတ်ချက် ပိုရှင်းစေမယ့် မေးခွန်းတစ်ခုကို ရေးပါ။'],
    question:['What concrete change at work would tell you it is worth staying on this path?','ဒီအလုပ်လမ်းကြောင်းကို ဆက်သွားရကျိုးနပ်တယ်လို့ သိနိုင်ဖို့ လက်တွေ့မှာ ဘာပြောင်းလဲရမလဲ။'],
  },
];



function parseConversation(value: unknown): Turn[] | null {
  if (!Array.isArray(value) || value.length > 50) return null;
  const turns: Turn[] = [];
  for (const item of value) {
    if ((item?.role !== 'user' && item?.role !== 'assistant') || typeof item.content !== 'string' ||
        !item.content.trim() || item.content.length > (item.role === 'user' ? 1600 : 5000)) return null;
    turns.push({role:item.role,content:item.content.trim()});
  }
  return turns;
}

const neutral = {
  acknowledgment:['Let’s start with the situation you described and the decision it leaves you with.','ပြောထားတဲ့ အဖြစ်အပျက်နဲ့ အဲဒါကြောင့် ချရမယ့် ဆုံးဖြတ်ချက်ကနေ စကြည့်ပါ။'],
  check:['Treat what you observed, what you expect, and what you still need to find out as three separate things.','ကိုယ်တကယ်တွေ့ခဲ့တာ၊ မျှော်ထားတာနဲ့ မသိသေးတာကို သီးခြား သုံးပိုင်း ခွဲကြည့်ပါ။'],
  action:['Write down the one piece of information that would most change your decision, and a way to check it.','ကိုယ့်ဆုံးဖြတ်ချက်ကို အပြောင်းလဲဆုံး ဖြစ်စေနိုင်တဲ့ အချက်တစ်ခုနဲ့ အဲဒါကို စစ်ဆေးနိုင်မယ့်နည်းကို ရေးပါ။'],
  question:['Which part of what you described has the most influence on the choice you need to make now?','ပြောထားတဲ့အထဲက ဘယ်အချက်က အခုချရမယ့် ဆုံးဖြတ်ချက်ကို အများဆုံး သက်ရောက်နေလဲ။'],
} satisfies Record<string, Local>;

export async function consult(payload: unknown) {
  if (!payload || typeof payload !== 'object') return null;
  const data = payload as Record<string, unknown>;
  const {lang, intent} = data;
  const profile = getProfile(data.profile);
  const turns = parseConversation(data.turns);
  if ((lang !== 'my' && lang !== 'en') || !profile || !turns || (intent !== 'consult' && intent !== 'reading')) return null;

  const safety = supportReply(turns,lang);
  if (safety) return safety;
  const t = (value: Local) => local(value,lang);
  const latest = turns.filter(turn => turn.role === 'user' && hasSituation(turn.content));
  const situation = latest.at(-1)?.content;
  const cue = latest.slice(-4).reverse().map(turn => cues.find(item => item.pattern.test(turn.content))).find(Boolean);
  const guidance = cue ?? neutral;
  const cite = situation ? shortText(situation,260) : '';

  if (intent === 'consult') {
    if (turns.at(-1)?.role !== 'user') return null;
    if (!situation) return {mode:'local',text:t([
      'Tell me a little about what happened and what you’re trying to decide. One concrete detail is enough to start.',
      'ဘာဖြစ်ခဲ့လဲ၊ ဘာဆုံးဖြတ်ဖို့ စဉ်းစားနေလဲ နည်းနည်းပြောပြပါ။ စဖို့ လက်တွေ့အချက် တစ်ခုဆို လုံလောက်ပါတယ်။',
    ])};
    const context = 'This is an ordinary consultation turn before or between explicit readings. Stay with the real-world situation. Do not deliver any astrology or Tarot reading, infer chart features, or suggest any card was drawn. In two short paragraphs, acknowledge the situation in the user’s words and ask one specific question tied to the current decision.';
    const live = await requestLiveMentor(turns,lang,context);
    if (live) return {mode:'ai',text:live};
    const opening = cue ? t(cue.acknowledgment) : `${t(['What I’m hearing:','ပြောထားတဲ့အချက်က'])} “${cite}”`;
    const followUp = latest.length > 1 ? t(guidance.check) + '\n\n' : '';
    return {mode:'local', text:opening + '\n\n' + followUp + t(guidance.question)};
  }

  if (!validFocus(data.focus) || !situation) return null;
  const focus = data.focus;
  const spread = getSpread(data.spread);
  const orientations = getOrientations(data.orientations);
  if (!orientations || ((focus === 'grand' || focus === 'tarot') && !spread)) return null;
  const inferredTopic = cues.slice(1).find(item => item.pattern.test(situation))?.topic;
  const contextProfile = {...profile,topic:inferredTopic ?? cue?.topic ?? profile.topic};
  const labels = detailLabels.map(t);
  const reality = {quote:cite, text:t(guidance.check)};
  const followUp = cue ? t(cue.question) : (lang === 'my'
    ? `«${shortText(situation,100)}» ဆိုတဲ့အချက်အတွက် ကိုယ်ချရမယ့် ဆုံးဖြတ်ချက်တစ်ခုက ဘာလဲ။`
    : `For what you described as “${shortText(situation,100)}”, what’s the one decision you need to make next?`);
  if (focus === 'grand' && spread) {
    const reading = makeReading(contextProfile,spread,lang,orientations);
    const grand = grandSynthesis(reading,lang);
    return {mode:'local', text:followUp, reading:{
      focus,title:t(focusNames.grand),bottom:grand.conclusion,reality,
      strength:grand.verdict[0],trap:grand.verdict[1],action:t(guidance.action),followUp,
      sections:[
        {label:t(['Cross-system convergence','စနစ်တွေကြား ထပ်တူကျတဲ့အချက်']),paragraphs:[grand.convergence]},
        {label:t(['Cross-system tension','စနစ်တွေကြား ကွဲလွဲတဲ့အချက်']),paragraphs:[grand.tension]},
        {label:t(['Guardrail','ကြိုပြင်ဆင်ချက်']),paragraphs:[grand.verdict[2]]},
      ],
      share:summaryCard(reading,lang),
    }};
  }
  if (focus === 'grand') return null;

  const detail = makeDetails(contextProfile,spread,lang,orientations,focus)[focus];
  if (!detail) return null;
  const present = focus === 'tarot' ? 1 : 0;
  const paragraph = (index:number) => detail.sections[index][present] ?? detail.sections[index][0];
  const art = detail.cards?.map((card,index) => ({number:card.number,name:card.name,meaning:card.meaning,
    identity:card.identity,position:card.position,orientation:orientations[index],sections:card.sections}));
  return {mode:'local', text:followUp, reading:{
    focus,title:detail.title,bottom:detail.cards ? `${detail.cards[1].name} · ${detail.cards[1].meaning}` : detail.sections[1][0],
    reality,strength:paragraph(2),trap:paragraph(3),action:t(guidance.action),followUp,
    sections:detail.sections.map((paragraphs,index) => ({label:labels[index],paragraphs})),
    ...(art && {art,labels}),
  }};
}

