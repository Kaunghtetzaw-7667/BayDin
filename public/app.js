import { asciiDigits, local, weekdays, parseBirthdate } from '/lib/astrology.js';
import { consultationOverviewHeadings, validBirthMyanmarYear, verifiedBirthMetadata } from '/lib/mahabote.js';
import { getProfile, consultationTopics, readingStyles, validKeyDate } from '/lib/reading.js';
import { focusNames, validFocus } from '/lib/details.js';
import { consultationCards, deck, getCard, getConsultationDraw, orient, orientationLabels, uprightSpread } from '/lib/tarotDeck.js';
import { mergeFacts, differences, mentorTakeaway, shortText } from '/lib/product.js';
import { createEntry, updateSnapshot, addCheckIn, readEntry, listEntries, writeEntry, validStopDate } from '/lib/history.js';

const copy = {
  home:['Home','ပင်မစာမျက်နှာ'],
  newSession:['New Session','ဆွေးနွေးမှုအသစ်'],
  category:['Topic','ဆွေးနွေးမယ့်အကြောင်းအရာ'],
  readingStyle:['Reading style','ဖတ်ချက်ပုံစံ'],
  keyDate:['Key date','အရေးပါတဲ့ရက်'],
  badKeyDate:['Enter a valid key date.','အရေးပါတဲ့ရက်ကို မှန်ကန်စွာ ဖြည့်ပါ။'],
  birthMyanmarYear:['Myanmar birth year (if known)','မြန်မာမွေးသက္ကရာဇ် (သိမှ ဖြည့်ပါ)'],
  badMyanmarYear:['Enter a birth date and a Myanmar birth year within one year of the calculated year.','မွေးရက်ကို ဖြည့်ပြီး တွက်ထားတဲ့ မြန်မာသက္ကရာဇ်နဲ့ တစ်နှစ်အတွင်း ကွာတဲ့ မြန်မာမွေးသက္ကရာဇ်ကို ထည့်ပါ။'],
  dateOptional:['You can start without dates. A birth date adds a birth chart.','ရက်စွဲတွေ မဖြည့်ဘဲ စလို့ရပါတယ်။ မွေးသက္ကရာဇ်ထည့်ရင် မွေးဇာတာပါ တွက်ပေးပါတယ်။'],
  intakePrivacy:['Your intake and messages are sent to the configured AI provider. Leave out details you prefer to keep private.','ဖြည့်ထားတဲ့ အချက်အလက်နဲ့ ဆွေးနွေးစာတွေကို ချိတ်ဆက်ထားတဲ့ AI ဝန်ဆောင်မှုဆီ ပို့ပါတယ်။ သီးသန့်ထားချင်တဲ့ အချက်တွေ ချန်ထားနိုင်ပါတယ်။'],
  intakeNote:['What’s on your mind?','လောလောဆယ် စိတ်ထဲမှာ ဘာရှိနေလဲ။'],
  noteHint:['A sentence or two about the situation is enough.','လက်ရှိ အခြေအနေကို စာကြောင်းတစ်ကြောင်း၊ နှစ်ကြောင်းလောက် ရေးနိုင်ပါတယ်။'],
  blindDraw:['Tarot deck','တားရော့ကတ် ရွေးရန်'],
  chooseBlind:['Choose a face-down card. Only the cards you pick are revealed.','မှောက်ထားတဲ့ ကတ်ကို ရွေးပါ။ ရွေးလိုက်တဲ့ ကတ်ကိုပဲ လှန်ပြပါမယ်။'],
  drawOne:['One card','တစ်ချပ်'],
  drawThree:['Three cards','သုံးချပ်'],
  shuffleDeck:['Shuffle deck','ကတ်မွှေရန်'],
  singleCard:['Focus card','အဓိကကတ်'],
  drawIncomplete:['Finish the draw or clear your selection.','ကတ်ရွေးတာ အပြီးသတ်ပါ၊ ဒါမှမဟုတ် ရွေးထားတာ ဖျက်ပါ။'],
  freshSession:['A new consultation will start with these details.','ဆွေးနွေးမှုအသစ်အဖြစ် စတင်ပါမည်။'],
  addTarot:['Add Tarot Reading','တားရော့ထပ်ဆွဲရန်'],
  deckMethod:['Face-down deck','ကတ်မှောက်ရွေးရန်'],
  numberMethod:['Pick 3 numbers','နံပါတ် ၃ ခု ရွေးရန်'],
  numberHint:['Enter three different whole numbers from 1 to 78. Each number maps to a fixed card. Number picks are upright.','၁ မှ ၇၈ အတွင်း မတူတဲ့ ကိန်းပြည့် ၃ ခု ထည့်ပါ။ နံပါတ်တစ်ခုစီမှာ သတ်မှတ်ထားတဲ့ ကတ်တစ်ချပ်စီ ရှိပါတယ်။ ကတ်တွေကို အတည့်အနေအထားနဲ့ ဖတ်ပေးပါမယ်။'],
  badNumbers:['Enter three different whole numbers from 1 to 78.','၁ မှ ၇၈ အတွင်း မတူတဲ့ ကိန်းပြည့် ၃ ခု ထည့်ပါ။'],
  randomNumbers:['Random numbers','ကျပန်းနံပါတ် ရွေးရန်'],
  readTarot:['Read these cards','ဒီကတ်တွေကို ဖတ်ရန်'],
  replacedTarot:['Reading these cards replaces the active draw for this consultation.','ဒီကတ်တွေကို ဖတ်ရင် လက်ရှိဆွေးနွေးမှုမှာ ရွေးထားတဲ့ ကတ်ဟောင်းတွေအစား ဒီကတ်တွေကို သုံးပါမယ်။'],
  optionalDraw:['Three-card Tarot draw','တားရော့ကတ် သုံးချပ် ရွေးရန်'],
  clearDraw:['Clear cards','ရွေးထားတာ ဖျက်ရန်'],
  editIntake:['Edit intake','ဖြည့်ထားတာ ပြင်ရန်'],
  editMessage:['Edit message','စာပြင်ရန်'],
  connecting:['Connecting to the live mentor…','တိုက်ရိုက် ဆွေးနွေးခန်းကို ချိတ်ဆက်နေပါတယ်…'],
  keyRequired:['API Key Required for Live Consultation','တိုက်ရိုက် ဆွေးနွေးရန် API Key လိုအပ်ပါတယ်'],
  keyHelp:['Set GEMINI_API_KEY in the server’s .env file and restart Astro Mirror.','ဆာဗာရဲ့ .env ဖိုင်ထဲမှာ GEMINI_API_KEY ထည့်ပြီး Astro Mirror ကို ပြန်ဖွင့်ပါ။'],
  retry:['Retry connection','ပြန်ချိတ်ဆက်ရန်'],
  keyRejected:['The AI provider rejected the API key. Check the server’s key and restart.','AI ဝန်ဆောင်မှုက API Key ကို လက်မခံပါ။ ဆာဗာမှာ Key ကို စစ်ပြီး ပြန်ဖွင့်ပါ။'],
  modelUnavailable:['The Gemini model is unavailable. Check the server’s GEMINI_MODEL setting and restart.','သတ်မှတ်ထားတဲ့ Gemini မော်ဒယ်ကို သုံးလို့မရပါ။ ဆာဗာရဲ့ GEMINI_MODEL ကို စစ်ပြီး ပြန်ဖွင့်ပါ။'],
  responseBlocked:['Gemini could not return a reply to this message. You can edit the message and send it again.','Gemini က ဒီစာကို အကြောင်းမပြန်နိုင်ပါ။ စာကို ပြင်ပြီး ပြန်ပို့နိုင်ပါတယ်။'],
  rateLimited:['The AI provider reached its usage limit. Check your account limits or try again later.','AI ဝန်ဆောင်မှု အသုံးပြုနိုင်တဲ့ ပမာဏ ပြည့်နေပါတယ်။ အကောင့်က ကန့်သတ်ချက်ကို စစ်ပါ၊ နောက်မှ ပြန်စမ်းနိုင်ပါတယ်။'],
  liveFailed:['The live reply could not be completed. Retry to request it again.','တိုက်ရိုက် အကြောင်းပြန်စာ မပြီးဆုံးပါ။ ထပ်တောင်းဖို့ ပြန်ချိတ်ဆက်နိုင်ပါတယ်။'],
  consultTitle:['Consultation','ဆွေးနွေးတိုင်ပင်ရန်'],
  enterChat:['Start consultation','ဆွေးနွေးတိုင်ပင်ရန်'],
  consultIntro:['Choose how you’d like to reflect. Share a date or note if it helps.','ဆွေးနွေးမယ့် အကြောင်းအရာနဲ့ ဖတ်ချက်ပုံစံကို ရွေးပါ။ ရက်စွဲနဲ့ မှတ်ချက်ကို ဖြည့်ချင်မှ ဖြည့်ပါ။'],
  systemGate:['Tell the mentor what is going on before choosing a reading.','ဖတ်ချက်မရွေးခင် ကိုယ့်အခြေအနေကို အရင်ပြောပြပါ။'],
  systemReady:['Choose the reading you want to discuss.','ဆွေးနွေးချင်တဲ့ ဖတ်ချက်ကို ကိုယ်တိုင်ရွေးပါ။'],
  roomLabel:['Mentor consultation','ဆွေးနွေးတိုင်ပင်ခန်း'],
  roomPrivacy:['Chat stays on this page. If live AI is enabled, the conversation is sent to your configured provider.','ဆွေးနွေးချက်ကို ဒီစာမျက်နှာမှာပဲ ထားပါတယ်။ AI ချိတ်ထားရင် ဆွေးနွေးချက်ကို ချိတ်ထားတဲ့ ဝန်ဆောင်မှုဆီ ပို့ပါတယ်။'],
  bottom:['Bottom Line','အဓိကအချက်'],
  reality:['Reality Check','လက်တွေ့ ပြန်သုံးသပ်ရန်'],
  yourWords:['From what you shared','သင်ပြောပြထားတာထဲမှ'],
  strengths:['Strengths','အားသာချက်'],
  traps:['Traps','သတိထားရန်'],
  action:['Next Action','နောက်တစ်လှမ်း'],
  fullBreakdown:['Full breakdown','ဖတ်ချက် အသေးစိတ်'],
  drawForGrand:['Choose three cards for Grand Synthesis','ပေါင်းစည်းချက်အတွက် ကတ်သုံးချပ် ရွေးပါ'],
  drawForTarot:['Choose three cards for your Tarot reading','တားရော့ဖတ်ချက်အတွက် ကတ်သုံးချပ် ရွေးပါ'],
  closePicker:['Close picker','ကတ်ရွေးတာ ပိတ်ရန်'],
  newConsult:['New consultation','ဆွေးနွေးမှုအသစ်'],
  readingFailed:['The reading could not be loaded. You can select it again.','ဖတ်ချက်ကို မရသေးပါ။ အဲဒီဖတ်ချက်ကို ပြန်ရွေးနိုင်ပါတယ်။'],
  savedContext:['Previously saved notes','အရင်က သိမ်းထားတဲ့ မှတ်ချက်များ'],
  ritual:['ASTROLOGY · TAROT · MENTOR','ဗေဒင် · တားရော့ · လမ်းညွှန်'],
  headline:['A moment to','ကိုယ့်ကိုယ်ကို'],
  headlineAccent:['look within.','ပြန်ကြည့်ဖို့ အချိန်။'],
  intro:['Start with your birth date, draw three cards, and talk through the decision on your mind.','မွေးနေ့ကနေ စပြီး တားရော့ကတ် သုံးချပ် ရွေးပါ။ စိတ်ထဲမှာရှိတဲ့ ဆုံးဖြတ်ချက်ကို အတူ ပြန်ကြည့်ရအောင်။'],
  stepBirth:['Birth details','မွေးဖွားမှု'],
  stepCards:['Tarot draw','ကတ်ရွေးရန်'],
  stepMentor:['Reading & mentor','ဖတ်ချက်နှင့် လမ်းညွှန်'],
  startTitle:['Start with your birth details','မွေးဖွားမှု အချက်အလက်'],
  startIntro:['Enter your birth date. Add other details if you wish.','မွေးနေ့ကို ဖြည့်ပါ။ ကျန်တဲ့ အချက်အလက်တွေကို ဖြည့်ချင်ရင် ထည့်နိုင်ပါတယ်။'],
  birth:['Date of birth','မွေးသက္ကရာဇ်'],
  birthDetails:['Extra birth details','ထပ်ဖြည့်နိုင်တဲ့ အချက်အလက်များ'],
  birthTime:['Local time of birth','မွေးရာဒေသစံတော်ချိန်ဖြင့် မွေးချိန်'],
  birthplace:['Birthplace','မွေးရပ်ဒေသ'],
  city:['City, country','မြို့၊ နိုင်ငံ'],
  name:['Full name or nickname','နာမည်အပြည့်အစုံ သို့မဟုတ် အိမ်ခေါ်နာမည်'],
  nameHint:['Used to address you in the opening message.','အဖွင့်နှုတ်ဆက်စာမှာ သင့်ကို နာမည်နဲ့ ခေါ်ဖို့ သုံးပါတယ်။'],
  nameReflection:['If this name carries a family meaning or a quality you value, write down what it brings to mind.','ဒီနာမည်မှာ မိသားစုနဲ့ဆိုင်တဲ့ အဓိပ္ပါယ် ဒါမှမဟုတ် ကိုယ်တန်ဖိုးထားတဲ့ အရည်အချင်းတစ်ခု ပါရင် သတိရလာတာကို ချရေးကြည့်ပါ။'],
  badTime:['Use 24-hour HH:MM format, for example 14:30.','၂၄ နာရီပုံစံ HH:MM နဲ့ ဖြည့်ပါ။ ဥပမာ 14:30။'],
  badExtras:['Check the optional text fields and remove line breaks.','ထပ်ဖြည့်ထားတဲ့ စာကွက်တွေကို စစ်ပြီး စာကြောင်းခွဲထားတာတွေ ဖယ်ပါ။'],
  systems:['Reading systems','ဖတ်ချက် အမျိုးအစားများ'],
  integrated:['Three-part overview','အပိုင်းသုံးပိုင်းဖြင့် အနှစ်ချုပ်'],
  discuss:['Go to mentor chat','လမ်းညွှန်နဲ့ ဆွေးနွေးရန်'],
  systemMentor:['Mentor focus','လမ်းညွှန် ဆွေးနွေးမယ့် စနစ်'],
  discussHint:['Open a system to focus the mentor, or name a system in your message.','စနစ်တစ်ခုကို ရွေးဖွင့်ပါ၊ ဒါမှမဟုတ် ဆွေးနွေးချင်တဲ့ စနစ်နာမည်ကို စာထဲမှာ ထည့်မေးပါ။'],
  weekday:['Myanmar birth weekday','မြန်မာ မွေးနေ့နံ'],
  optional:['optional','မဖြည့်လည်းရ'],
  auto:['Calculate from birth date','မွေးနေ့မှ တွက်ရန်'],

  focus:['What is on your mind?','ဘာအကြောင်း ပြန်စဉ်းစားချင်လဲ။'],
  chooseTopic:['Choose a topic to continue.','ဆက်သွားဖို့ အကြောင်းအရာတစ်ခု ရွေးပါ။'],
  browseDeck:['Browse the 78-card deck','တားရော့ကတ် ၇၈ ချပ်ထဲက ရွေးရန်'],
  hiddenCard:['Card','ကတ်နံပါတ်'],
  revealedSpread:['Your three cards','သင်ရွေးထားတဲ့ ကတ်သုံးချပ်'],
  artCredit:['Original Rider–Waite–Smith artwork by Pamela Colman Smith, 1909.','၁၉၀၉ ခုနှစ် Rider–Waite–Smith မူရင်းကတ်ပုံများကို Pamela Colman Smith ရေးဆွဲခဲ့ပါတယ်။'],
  pickerPosition:['Card position','ကတ်နေရာ'],
  orientation:['Orientation','ကတ်အနေအထား'],
  coreMeaning:['Core Meaning','ကတ်ရဲ့ အဓိက အဓိပ္ပါယ်'],
  grandTalk:['Discuss Grand Synthesis','ပေါင်းစည်းချက်ကို ဆွေးနွေးရန်'],
  crossConvergence:['Cross-system Convergence','စနစ်တွေကြား ထပ်တူကျနေတဲ့ အချက်များ'],
  crossTension:['Cross-system Tension','ဆန့်ကျင်/ကွဲလွဲနေတဲ့ အချက်များ'],
  verdict:['Final Verdict','နောက်ဆုံး သုံးသပ်ချက်'],
  continue:['Continue to tarot','ကတ်ဆက်ရွေးရန်'],
  birthFormats:['DD/MM/YYYY or YYYY-MM-DD. Slash dates are day first.','DD/MM/YYYY သို့မဟုတ် YYYY-MM-DD။ / ခံရေးရင် ရက်ကို အရင်ရေးပါ။'],
  verifiedWeekday:['Birth weekday','မွေးနေ့နံ'],
  badBirth:['Enter a valid birth date from 1901 through today in DD/MM/YYYY or YYYY-MM-DD format.','၁၉၀၁ ခုနှစ်မှ ယနေ့အထိ မွေးနေ့ကို DD/MM/YYYY သို့မဟုတ် YYYY-MM-DD ပုံစံနဲ့ မှန်ကန်စွာ ဖြည့်ပါ။'],

  cardsTitle:['Draw three cards','တားရော့ကတ် သုံးချပ်ရွေးပါ'],
  cardsIntro:['Enter a number from 1 to 78 for each position. Use each number only once.','နေရာတစ်ခုစီအတွက် ၁ မှ ၇၈ အထိ နံပါတ် တစ်ခုစီထည့်ပါ။ နံပါတ် မထပ်ပါစေနဲ့။'],
  past:['Past','အတိတ်'], present:['Present','လက်ရှိ'], future:['Future','အနာဂတ်'],
  back:['Back','နောက်သို့'], draw:['Draw for me','အလိုအလျောက် ရွေးရန်'],
  reveal:['Reveal my reading','ဖတ်ချက် ကြည့်ရန်'],
  badCards:['Choose three different whole numbers from 1 to 78.','၁ မှ ၇၈ အထိ မတူတဲ့ ကိန်းပြည့် သုံးခုရွေးပါ။'],
  reading:['Your reading','သင့်အတွက် ဖတ်ချက်'],
  western:['Western zodiac','အနောက်တိုင်းရာသီခွင်'],
  chinese:['Chinese zodiac','တရုတ်ရာသီခွင်'],
  myanmar:['Myanmar weekday','မြန်မာ မွေးနေ့နံ'],
  mahaBoteHouse:['MahaBote house','မဟာဘုတ်အိမ်'],
  myanmarYear:['Myanmar Era year','မြန်မာသက္ကရာဇ်'],
  weekdayCode:['Weekday code','နေ့နံဂဏန်း'],
  remainder:['Remainder','အကြွင်း'],
  houseMethod:['How your house was calculated','မဟာဘုတ်အိမ် တွက်ပုံ'],
  houseLookup:['Remainder-to-house key','အကြွင်းအလိုက် မဟာဘုတ်အိမ်'],
  lunarYear:['Lunar year','လပြက္ခဒိန်နှစ်'],
  split:['Wednesday is split into a morning Mercury period and a later Rahu period. With no period selected, both are shown.','ဗုဒ္ဓဟူးနေ့မှာ နံနက်ပိုင်း ဗုဒ္ဓဟူးဂြိုဟ်နဲ့ နောက်ပိုင်း ရာဟု ခွဲထားပါတယ်။ အချိန်ပိုင်း မရွေးထားတဲ့အတွက် နှစ်ခုစလုံး ဖော်ပြထားပါတယ်။'],
  green:['Green Light','အားပေးချက်'], headwind:['Headwind','သတိထားစရာ'], guardrail:['Guardrail','ကြိုပြင်ဆင်ချက်'],
  mentor:['Mentor chat','အတူ ဆွေးနွေးရန်'],
  history:['Past Readings','ယခင် ဖတ်ချက်များ'],
  historyEmpty:['Saved readings will appear here.','သိမ်းထားတဲ့ ဖတ်ချက်တွေကို ဒီမှာ တွေ့ရပါမယ်။'],
  historyPrivacy:['History stays in this browser. It saves your birth date, cards, and short recap. Full chat, name, birth time and birthplace are omitted.','ဖတ်ချက်မှတ်တမ်းကို ဒီဘရောက်ဇာထဲမှာ သိမ်းပါတယ်။ မွေးရက်၊ ရွေးထားတဲ့ ကတ်နဲ့ အနှစ်ချုပ်ကို သိမ်းပြီး ဆွေးနွေးမှုအပြည့်အစုံ၊ နာမည်၊ မွေးချိန်နဲ့ မွေးရပ်ဒေသကို မသိမ်းပါ။'],
  openReading:['View archive','မှတ်တမ်းကြည့်ရန်'],
  backToHistory:['Back to past readings','ယခင်ဖတ်ချက်များသို့'],
  archiveOnly:['Read-only archive','ကြည့်ရှုရန် သိမ်းထားသော မှတ်တမ်း'],
  savedCards:['Tarot cards','ရွေးထားတဲ့ တားရော့ကတ်တွေ'],
  close:['Close','ပိတ်ရန်'],
  storageError:['This change could not be saved in this browser.','ဒီပြောင်းလဲမှုကို ဘရောက်ဇာထဲမှာ မသိမ်းနိုင်ပါ။'],
  convergence:['Convergence','တူညီတဲ့ အလေးပေးချက်'],
  tension:['Tension','ကွဲပြားတဲ့ အလေးပေးချက်'],
  recap:['My Own Words','ကိုယ်ပြောခဲ့တဲ့ အချက်တွေ'],
  emptyFacts:['Practical facts you mention in chat will appear here.','ဆွေးနွေးမှုထဲမှာ ကိုယ်ပြောပြတဲ့ လက်တွေ့ အချက်တွေကို ဒီမှာ ဖော်ပြပါမယ်။'],
  stopDate:['My Stop Date','ကိုယ်သတ်မှတ်ထားတဲ့ ရပ်မယ့်ရက်'],
  stopHint:['Pick a date to reassess whether to keep waiting or change course.','ဆက်စောင့်မလား၊ လမ်းကြောင်းပြောင်းမလား ပြန်ဆုံးဖြတ်မယ့်ရက်ကို ရွေးပါ။'],
  savedDate:['Saved.','သိမ်းပြီးပါပြီ။'],
  noDate:['No date set','ရက် မသတ်မှတ်ရသေးပါ'],
  takeaway:['Mentor takeaway','လမ်းညွှန်ထံက မှတ်သားချက်'],
  checkIn:['Check-In Update','အခြေအနေ ပြန်သုံးသပ်ချက်'],
  checkPrompt:['What has changed since the last saved snapshot?','နောက်ဆုံး သိမ်းထားတဲ့အချိန်နဲ့ ယှဉ်ရင် ဘာပြောင်းလဲသွားလဲ။'],
  savedFacts:['Previously noted','အရင်က မှတ်ထားတာ'],
  saveCheck:['Save update','ပြောင်းလဲမှု သိမ်းရန်'],
  cancel:['Cancel','မလုပ်တော့ပါ'],
  timeline:['Check-in timeline','အခြေအနေ ပြန်သုံးသပ်ခဲ့တဲ့ မှတ်တမ်း'],
  then:['Then','အရင်က'],
  now:['Now','အခု'],
  newFact:['New detail','အခုမှ ထပ်သိရတဲ့ အချက်'],
  noFactChange:['The update did not revise a recognized fact. Your note is saved.','သိမ်းထားတဲ့ လက်တွေ့အချက်တွေထဲက ပြင်ထားတာ မတွေ့ပါ။ ခုရေးထားတဲ့ မှတ်ချက်ကို သိမ်းထားပါတယ်။'],
  copyCard:['Copy summary card','အနှစ်ချုပ် ကူးရန်'],
  downloadCard:['Download summary card','အနှစ်ချုပ် ဖိုင်ယူရန်'],
  copied:['Summary card copied.','အနှစ်ချုပ် ကူးယူပြီးပါပြီ။'],
  copyError:['Clipboard was unavailable. You can download the summary card.','စာကူးယူလို့ မရပါ။ အနှစ်ချုပ်ကို ဖိုင်အဖြစ် ရယူနိုင်ပါတယ်။'],
  downloaded:['Summary card download started.','အနှစ်ချုပ်ဖိုင် ရယူနေပါတယ်။'],
  talk:['What decision or worry would you like to think through?','ဘယ်ဆုံးဖြတ်ချက် ဒါမှမဟုတ် ဘယ်စိုးရိမ်မှုကို အတူ ပြန်ကြည့်ချင်လဲ။'],
  me:['You','သင်'],
  write:['Write a message…','မေးချင်တာ ရေးပါ…'],
  send:['Send','ပို့ရန်'],
  readIntake:['Reading your birth details and message…','မွေးဖွားမှုအချက်အလက်နဲ့ စာကို ဖတ်ရှုနေပါတယ်…'],
  readUndated:['Reading your consultation details…','ဆွေးနွေးဖို့ ဖြည့်ထားတဲ့ အချက်တွေကို ဖတ်ရှုနေပါတယ်…'],
  reflectUndated:['Reflecting on your topic and reading style…','ရွေးထားတဲ့ အကြောင်းအရာနဲ့ ဖတ်ချက်ပုံစံအရ သုံးသပ်နေပါတယ်…'],
  navigation:['Main navigation','အဓိက လမ်းညွှန်'],
  reflectChart:['Reflecting on the chart and your situation…','ဇာတာအချက်အလက်နဲ့ လက်ရှိအခြေအနေကို တွဲပြီး သုံးသပ်နေပါတယ်…'],
  typing:['Preparing a reply…','အကြောင်းပြန်ဖို့ ပြင်ဆင်နေပါတယ်…'],
  offline:['The reply could not reach you. Your message is ready to send again.','အကြောင်းပြန်စာ မရောက်ပါ။ သင့်စာကို ပြန်ပို့နိုင်ပါတယ်။'],
  local:['Local mentor','စက်တွင်း လမ်းညွှန်'],
  ai:['AI mentor','AI လမ်းညွှန်'],
  support:['Support','အကူအညီ'],
  restart:['Start a new reading','ဖတ်ချက် အသစ်စရန်'],
  privacy:['If live AI is enabled, your messages and calculated reading context may be sent to the AI provider. Keep identifying and financial details out of chat.','AI ချိတ်ထားရင် သင့်စာတွေနဲ့ တွက်ချက်ထားတဲ့ ဖတ်ချက်အချက်အလက်တွေကို AI ဝန်ဆောင်မှုဆီ ပို့နိုင်ပါတယ်။ ကိုယ်ရေးအချက်အလက်နဲ့ ဘဏ်အချက်အလက်တွေ မရေးပါနဲ့။'],
  notice:['For reflection and entertainment. MahaBote uses the civil birth date. Exact planetary transits require birth time, birthplace and the relevant calendar rules.','ကိုယ့်ကိုယ်ကို ပြန်သုံးသပ်ဖို့နဲ့ ဖျော်ဖြေရေးအတွက် သုံးပါ။ မဟာဘုတ်အိမ်ကို မွေးရက်နဲ့ တွက်ပါတယ်။ ဂြိုဟ်သွားဂြိုဟ်လာ အတိအကျတွက်ဖို့ မွေးချိန်၊ မွေးရပ်ဒေသနဲ့ သက်ဆိုင်ရာ ပြက္ခဒိန်စည်းမျဉ်းတွေ လိုပါတယ်။'],
};

const app = document.querySelector('#app');
const historyDialog = document.querySelector('#history-drawer');
const tarotDialog = document.querySelector('#tarot-drawer');

const positions = ['past','present','future'];
const state = {
  sessionId:crypto.randomUUID(), freshNotice:false, tarotMethod:null, tarotDraft:null,
  lang:'my', birthdate:'', weekday:'', picks:[], birthTime:'', birthplace:'', name:'', extras:false,
  orientations:[...uprightSpread], drawLimit:3, deckOrder:shuffledDeck(), pickedSlots:[],
  topic:'general', readingStyle:'traditional', keyDate:'', birthMyanmarYear:'', note:'', drawOpen:false, systemsOpen:false, artworkOpen:false,
  profile:null, spread:null, turns:[], draft:'', pending:false, streaming:'', readingStage:'readIntake', opened:false,
  formError:'', liveError:'', support:'', controller:null, lastRequest:null, activeFocus:null, share:'',
  entry:null, checkIn:false, notesOpen:false, checkNote:'', checkStop:'', storageError:false,
};
try { if (localStorage.getItem('astro-mirror-language') === 'en') state.lang = 'en'; } catch {}
const t = key => local(copy[key], state.lang);
const tr = pair => local(pair, state.lang);
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function setupChips(name, choices) {
  return `<fieldset class="setup-choice"><legend>${t(name === 'topic' ? 'category' : name)}</legend>
    <div class="setup-chips">${Object.entries(choices).map(([value,label]) => `
      <label class="setup-chip"><input type="radio" name="${name}" value="${value}" ${state[name] === value ? 'checked' : ''}>
      <span>${tr(label)}</span></label>`).join('')}</div>
  </fieldset>`;
}

function birthWeekdayLabel(value) {
  const date = parseBirthdate(value);
  return date ? t('verifiedWeekday') + ' · ' + tr(verifiedBirthMetadata(date).weekday) : '';
}

function startScreen() {
  return `<section class="panel">
    <header class="panel-head"><span class="panel-icon" aria-hidden="true">☉</span><div>
      <h2 id="step-title" tabindex="-1">${t('startTitle')}</h2>
    </div></header>
    ${state.freshNotice ? `<p class="muted session-notice" role="status">${t('freshSession')}</p>` : ''}
    <form id="birth-form" novalidate>
      ${setupChips('topic',consultationTopics)}
      ${setupChips('readingStyle',readingStyles)}
      <p class="muted setup-date-note">${t('dateOptional')}</p>
      <div class="fields">
        <div class="birth-date-field">
          <label for="birthdate">${t('birth')} <small class="optional">· ${t('optional')}</small></label>
          <input id="birthdate" name="birthdate" maxlength="10" placeholder="DD/MM/YYYY" value="${escape(state.birthdate)}" autocomplete="off" aria-describedby="birth-formats birth-weekday">
          <small class="muted" id="birth-formats">${t('birthFormats')}</small>
          <output class="weekday-badge" id="birth-weekday" for="birthdate" aria-live="polite">${escape(birthWeekdayLabel(state.birthdate))}</output>
        </div>
        <label>${t('keyDate')} <small class="optional">· ${t('optional')}</small><input type="date" id="keyDate" name="keyDate" value="${escape(state.keyDate)}"></label>
      </div>
      <details class="birth-extras" ${state.extras ? 'open' : ''}>
        <summary>${t('birthDetails')} <span class="optional">· ${t('optional')}</span></summary>
        <div class="fields">
        <label>${t('birthTime')}<input id="birthTime" name="birthTime" inputmode="numeric" maxlength="5" placeholder="HH:MM" value="${escape(state.birthTime)}" autocomplete="off"></label>
        <label>${t('birthMyanmarYear')}<input id="birthMyanmarYear" name="birthMyanmarYear" inputmode="numeric" maxlength="4" value="${escape(state.birthMyanmarYear)}" autocomplete="off"></label>
        <label>${t('weekday')}
          <select id="weekday" name="weekday"><option value="">${t('auto')}</option>${weekdays.map((day, i) => `<option value="${i}" ${state.weekday === String(i) ? 'selected' : ''}>${tr(day[1])}</option>`).join('')}</select>
        </label>
        <label>${t('birthplace')}<input id="birthplace" name="birthplace" maxlength="100" placeholder="${t('city')}" value="${escape(state.birthplace)}" autocomplete="off"></label>
        <label>${t('name')}<input id="name" name="name" maxlength="80" value="${escape(state.name)}" autocomplete="off" aria-describedby="name-hint"><small class="muted" id="name-hint">${t('nameHint')}</small></label>
        </div>
      </details>

      <div class="fields intake-context">
        <label class="intake-note">${t('intakeNote')} <small class="optional">· ${t('optional')}</small>
          <textarea id="note" name="note" rows="3" maxlength="1600" placeholder="${escape(t('noteHint'))}">${escape(state.note)}</textarea>
        </label>
      </div>
      ${drawScreen()}
      <p class="form-error" role="alert" ${state.formError ? '' : 'hidden'}>${state.formError ? t(state.formError) : ''}</p>
      <div class="actions"><button class="primary" type="submit">${t('enterChat')} <span aria-hidden="true">→</span></button></div>
      <p class="muted intake-privacy">${t('intakePrivacy')}</p>
    </form>
  </section>`;
}

const cardBackPath = '/cards/back.jpg';
const cardFrontPath = number => '/cards/' + String(number).padStart(2,'0') + '.jpg';

function frontArtwork(number, name, orientation) {
  const alt = `${name} · ${tr(orientationLabels[orientation])}`;
  return `<img class="card-face-art" src="${cardFrontPath(number)}" alt="${escape(alt)}" data-orientation="${orientation}">`;
}

function shuffledDeck() {
  const ids = deck.map(card => card.number);
  for (let index = ids.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [ids[index],ids[other]] = [ids[other],ids[index]];
  }
  return ids;
}

function resetDraw(draw, limit = draw.drawLimit) {
  Object.assign(draw,{picks:[], pickedSlots:[], deckOrder:shuffledDeck(),
    orientations:[...uprightSpread], drawLimit:limit, formError:''});
}

function drawnGallery(ids, orientations, limit) {
  return `<div class="spread-grid drawn-gallery">${ids.map((number,index) => {
    const card = orient(getCard(number),orientations[index]);
    return `<figure>${frontArtwork(number,tr(card.name),card.orientation)}
      <figcaption class="spread-caption">
        <small>${t(limit === 1 ? 'singleCard' : positions[index])} · ${tr(orientationLabels[card.orientation])}</small>
        <strong>${escape(tr(card.name))}</strong>
        <span lang="${state.lang === 'my' ? 'en' : 'my'}">${escape(local(card.name,state.lang === 'my' ? 'en' : 'my'))}</span>
        <p>${escape(tr(card.meaning))}</p>
      </figcaption></figure>`;
  }).join('')}</div>`;
}

function deckPicker(draw) {
  const completed = draw.picks.length === draw.drawLimit;
  return `<div class="intake-deck">
      <p class="muted">${t('chooseBlind')}</p>
      <div class="actions draw-actions">
        <button class="quiet" type="button" data-draw-limit="1" aria-pressed="${draw.drawLimit === 1}">${t('drawOne')}</button>
        <button class="quiet" type="button" data-draw-limit="3" aria-pressed="${draw.drawLimit === 3}">${t('drawThree')}</button>
        <button class="quiet" type="button" id="shuffle-deck">${t('shuffleDeck')}</button>
        <button class="quiet" type="button" id="clear-draw" ${draw.picks.length ? '' : 'disabled'}>${t('clearDraw')}</button>
      </div>
      ${draw.picks.length ? drawnGallery(draw.picks,draw.orientations,draw.drawLimit) : ''}
      ${completed ? '' : `<div class="deck-grid blind-deck">${draw.deckOrder.map((_,slot) =>
        `<button type="button" class="quiet deck-card" data-blind-slot="${slot}"
          aria-label="${t('hiddenCard')} ${slot + 1}" ${draw.pickedSlots.includes(slot) ? 'disabled' : ''}></button>`).join('')}</div>`}
    </div>`;
}

function drawScreen() {
  return `<details class="birth-extras intake-draw" ${state.drawOpen ? 'open' : ''}>
    <summary>${t('blindDraw')} <span class="optional">· ${t('optional')}</span>${state.picks.length ? ` · ${state.picks.length}/${state.drawLimit}` : ''}</summary>
    ${deckPicker(state)}
  </details>`;
}

function handleDeckAction(button, draw, container, redraw) {
  if (button.dataset.drawLimit || button.id === 'shuffle-deck' || button.id === 'clear-draw') {
    const selector = button.dataset.drawLimit ? `[data-draw-limit="${button.dataset.drawLimit}"]` : '#shuffle-deck';
    resetDraw(draw,Number(button.dataset.drawLimit) || draw.drawLimit);
    redraw();
    container.querySelector(selector)?.focus({preventScroll:true});
    return;
  }
  if (button.dataset.blindSlot === undefined) return;
  const slot = Number(button.dataset.blindSlot);
  if (!draw.deckOrder[slot] || draw.pickedSlots.includes(slot) || draw.picks.length >= draw.drawLimit) return;
  const scrollTop = button.closest('.blind-deck').scrollTop;
  draw.orientations[draw.picks.length] = Math.random() < .5 ? 'upright' : 'reversed';
  draw.pickedSlots.push(slot);
  draw.picks.push(draw.deckOrder[slot]);
  draw.formError = '';
  redraw();
  const grid = container.querySelector('.blind-deck');
  if (grid) grid.scrollTop = scrollTop;
  (container.querySelector(`[data-blind-slot="${slot+1}"]:not(:disabled)`) ??
    container.querySelector('#read-tarot') ?? container.querySelector('#shuffle-deck'))?.focus({preventScroll:true});
}

function numberDraw(draft) {
  const values = draft.numbers.map(value => asciiDigits(value.trim()));
  return values.every(value => /^\d{1,2}$/.test(value)) ? getConsultationDraw(values.map(Number)) : null;
}

function updateNumberPreview() {
  const draw = numberDraw(state.tarotDraft);
  tarotDialog.querySelector('#number-preview').innerHTML = draw ? drawnGallery(draw,uprightSpread,3) : '';
}

function renderTarotDialog() {
  const draft = state.tarotDraft;
  tarotDialog.innerHTML = `<div class="history-head"><h2 id="tarot-title">${t('addTarot')}</h2>
    <button type="button" id="close-tarot" class="quiet">${t('close')}</button></div>
    <div class="actions tarot-methods" role="group" aria-label="${t('addTarot')}">
      <button type="button" class="quiet" data-tarot-method="deck" aria-pressed="${draft.method === 'deck'}">${t('deckMethod')}</button>
      <button type="button" class="quiet" data-tarot-method="numbers" aria-pressed="${draft.method === 'numbers'}">${t('numberMethod')}</button>
    </div>
    ${state.spread ? `<p class="muted">${t('replacedTarot')}</p>` : ''}
    <form id="tarot-form" novalidate>
      ${draft.method === 'deck' ? deckPicker(draft) : `
        <p class="muted" id="tarot-number-hint">${t('numberHint')}</p>
        <div class="tarot-number-fields">${positions.map((position,index) => `<label>${t(position)}
          <input name="tarot-number" data-number-index="${index}" inputmode="numeric" maxlength="2" autocomplete="off"
            aria-describedby="tarot-number-hint" value="${escape(draft.numbers[index])}"></label>`).join('')}</div>
        <div class="actions"><button type="button" class="quiet" id="random-numbers">${t('randomNumbers')}</button>
          <button type="button" class="quiet" id="clear-numbers">${t('clearDraw')}</button></div>
        <div id="number-preview"></div>`}
      <p class="form-error" role="alert" hidden></p>
      <button id="read-tarot" type="submit" class="primary">${t('readTarot')}</button>
    </form>`;
  if (draft.method === 'numbers') updateNumberPreview();
}

function openTarot() {
  if (!state.opened || state.pending || state.liveError || state.support || tarotDialog.open) return;
  state.tarotDraft = {sessionId:state.sessionId,method:'deck',numbers:['','','']};
  resetDraw(state.tarotDraft,3);
  renderTarotDialog();
  tarotDialog.showModal();
  tarotDialog.querySelector('[data-tarot-method="deck"]').focus();
}

tarotDialog.addEventListener('close', () => {
  if (!tarotDialog.open) state.tarotDraft = null;
});
tarotDialog.addEventListener('click', event => {
  if (closeFromBackdrop(tarotDialog,event) || !state.tarotDraft) return;
  const button = event.target.closest('button');
  if (!button) return;
  const draft = state.tarotDraft;
  if (button.id === 'close-tarot') return tarotDialog.close();
  if (button.dataset.tarotMethod) {
    draft.method = button.dataset.tarotMethod;
    renderTarotDialog();
    tarotDialog.querySelector(`[data-tarot-method="${draft.method}"]`).focus();
  } else if (button.id === 'random-numbers' || button.id === 'clear-numbers') {
    draft.numbers = button.id === 'random-numbers' ? shuffledDeck().slice(0,3).map(String) : ['','',''];
    renderTarotDialog();
    tarotDialog.querySelector(`#${button.id}`).focus();
  } else if (draft.method === 'deck') handleDeckAction(button,draft,tarotDialog,renderTarotDialog);
});
tarotDialog.addEventListener('input', event => {
  const index = event.target.dataset.numberIndex;
  if (index === undefined || !state.tarotDraft) return;
  state.tarotDraft.numbers[Number(index)] = event.target.value;
  tarotDialog.querySelector('.form-error').hidden = true;
  updateNumberPreview();
});
tarotDialog.addEventListener('submit', event => {
  event.preventDefault();
  const draft = state.tarotDraft;
  if (!draft || draft.sessionId !== state.sessionId || !state.opened || state.pending || state.support) return;
  const numbers = draft.method === 'numbers';
  const draw = numbers ? numberDraw(draft) : draft.picks.length === draft.drawLimit && getConsultationDraw(draft.picks);
  if (!draw) {
    const error = tarotDialog.querySelector('.form-error');
    error.textContent = t(numbers ? 'badNumbers' : 'drawIncomplete');
    error.hidden = false;
    tarotDialog.querySelector(numbers ? '[data-number-index]' : '#shuffle-deck').focus();
    return;
  }
  state.spread = draw;
  state.orientations = [...(numbers ? uprightSpread : draft.orientations)];
  state.tarotMethod = draft.method;
  state.share = '';
  storeEntry({...state.entry,spread:draw,orientations:state.orientations});
  tarotDialog.close();
  void requestTurn({intent:'tarot',focus:'tarot'});
});

function dateLabel(value, time = false) {
  const date = new Date(value.length === 10 ? value + 'T12:00:00' : value);
  return new Intl.DateTimeFormat(state.lang, time ? {dateStyle:'medium', timeStyle:'short'} : {dateStyle:'medium'}).format(date);
}

function storeEntry(entry) {
  if (entry.id !== state.sessionId) return;
  state.entry = entry;
  try {
    state.entry = writeEntry(localStorage, entry);
    state.storageError = false;
  } catch {
    state.storageError = true;
  }
}

function factList(facts) {
  return facts.length
    ? `<ul class="recap-facts">${facts.map(fact => `<li>${escape(fact.text)}</li>`).join('')}</ul>`
    : `<p class="muted">${t('emptyFacts')}</p>`;
}

function timeline(snapshots) {
  if (snapshots.length < 2) return '';
  const dateOrEmpty = value => value ? dateLabel(value) : t('noDate');
  return `<details class="check-timeline" open>
    <summary>${t('timeline')}</summary>
    <ol>${snapshots.slice(1).reverse().map((after, index) => {
      const before = snapshots[snapshots.length - 2 - index];
      const changed = differences(before.facts, after.facts);
      const dateChanged = before.stopDate !== after.stopDate;
      return `<li><time datetime="${escape(after.date)}">${dateLabel(after.date,true)}</time>
        <p>${escape(after.note)}</p>
        ${changed.map(item => `<dl class="check-difference"><div><dt>${t('then')}</dt><dd>${escape(item.before || t('newFact'))}</dd></div><div><dt>${t('now')}</dt><dd>${escape(item.after)}</dd></div></dl>`).join('')}
        ${dateChanged ? `<dl class="check-difference"><div><dt>${t('stopDate')} · ${t('then')}</dt><dd>${dateOrEmpty(before.stopDate)}</dd></div><div><dt>${t('stopDate')} · ${t('now')}</dt><dd>${dateOrEmpty(after.stopDate)}</dd></div></dl>` : ''}
        ${!changed.length && !dateChanged ? `<p class="muted">${t('noFactChange')}</p>` : ''}
      </li>`;
    }).join('')}</ol>
  </details>`;
}

function takeawayMarkup(takeaway) {
  return takeaway ? `<strong>${t('takeaway')}</strong> ${escape(takeaway)}` : '';
}

function recapScreen() {
  const current = state.entry.snapshots.at(-1);
  const takeaway = state.entry.snapshots.findLast(snapshot => snapshot.takeaway)?.takeaway;
  return `<section class="decision-recap" aria-labelledby="recap-title">
    <div class="recap-heading"><h3 id="recap-title">${t('recap')}</h3>
      <button class="quiet" type="button" id="start-check" ${state.checkIn ? 'hidden' : ''}>${t('checkIn')}</button>
    </div>
    ${factList(current.facts)}
    <label class="stop-label">${t('stopDate')}<input type="date" id="stop-date" value="${escape(state.checkIn ? state.checkStop : current.stopDate)}" aria-describedby="stop-hint"></label>
    <p class="muted" id="stop-hint">${t('stopHint')}</p>
    <p class="recap-takeaway" id="recap-takeaway" ${takeaway ? '' : 'hidden'}>${takeawayMarkup(takeaway)}</p>
    <p id="history-status" class="muted" role="status">${state.storageError ? t('storageError') : ''}</p>
    ${state.checkIn ? `<form id="check-form">
      <div class="check-before"><h4>${t('savedFacts')}</h4>${factList(current.facts)}</div>
      <label>${t('checkPrompt')}<textarea id="check-note" name="note" required maxlength="360" rows="3">${escape(state.checkNote)}</textarea></label>
      <div class="check-actions"><button class="quiet" id="cancel-check" type="button">${t('cancel')}</button><button class="primary" type="submit">${t('saveCheck')}</button></div>
    </form>` : ''}
    ${timeline(state.entry.snapshots)}
  </section>`;
}

function showHistory() {
  let entries = [];
  let unavailable = false;
  try { entries = listEntries(localStorage); } catch { unavailable = true; }
  historyDialog.innerHTML = `<div class="history-head"><h2 id="history-title">${t('history')}</h2><button class="quiet" type="button" id="close-history" autofocus>${t('close')}</button></div>
    <p class="muted">${t('historyPrivacy')}</p>
    ${unavailable ? `<p role="status">${t('storageError')}</p>` : entries.length
      ? `<ol class="history-list">${entries.map(entry => {
        const first = entry.snapshots[0];
        const latest = entry.snapshots.at(-1);
        const topic = consultationTopics[entry.profile.topic ?? 'general'];
        const takeaway = entry.snapshots.findLast(snapshot => snapshot.takeaway)?.takeaway;
        return `<li><div class="history-entry-head"><div><h3>${tr(topic)}</h3><time datetime="${escape(first.date)}">${dateLabel(first.date,true)}</time></div>
          <button class="quiet" type="button" data-reading-id="${escape(entry.id)}">${t('openReading')}</button></div>
          ${entry.spread ? `<p class="history-cards">${t('savedCards')} · ${entry.spread.join(' · ')}</p>` : ''}
          ${latest.facts.length ? factList(latest.facts) : ''}
          ${takeaway ? `<p class="recap-takeaway"><strong>${t('takeaway')}</strong> ${escape(takeaway)}</p>` : ''}
        </li>`;
      }).join('')}</ol>` : `<p class="muted history-empty">${t('historyEmpty')}</p>`}`;
  if (!historyDialog.open) historyDialog.showModal();
}

function closeFromBackdrop(dialog,event) {
  if (event.target !== dialog) return false;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  return true;
}

historyDialog.addEventListener('click', event => {
  if (closeFromBackdrop(historyDialog,event)) return;
  const button = event.target.closest('button');
  if (button?.id === 'close-history') return historyDialog.close();
  if (button?.id === 'back-history') {
    showHistory();
    return historyDialog.querySelector('[data-reading-id]')?.focus();
  }
  if (!button?.dataset.readingId) return;
  let entry;
  try { entry = readEntry(localStorage,button.dataset.readingId); } catch {}
  if (!entry) return showHistory();
  const latest = entry.snapshots.at(-1);
  const takeaway = entry.snapshots.findLast(snapshot => snapshot.takeaway)?.takeaway;
  historyDialog.innerHTML = `<div class="history-head"><h2 id="history-title">${t('archiveOnly')}</h2><button class="quiet" type="button" id="close-history">${t('close')}</button></div>
    <button class="quiet" type="button" id="back-history">${t('backToHistory')}</button>
    <h3>${tr(consultationTopics[entry.profile.topic ?? 'general'])}</h3>
    <p>${dateLabel(entry.snapshots[0].date,true)}</p>
    ${entry.spread ? drawnGallery(entry.spread,entry.orientations,entry.spread.length) : ''}
    ${factList(latest.facts)}
    <p><strong>${t('stopDate')}</strong> ${latest.stopDate ? dateLabel(latest.stopDate) : t('noDate')}</p>
    ${takeawayMarkup(takeaway)}${timeline(entry.snapshots)}`;
  historyDialog.querySelector('#back-history')?.focus();
});

function paintWheel() {
  const canvas = document.querySelector('#wheel');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const [w, h] = [500, 320];
  ctx.scale(2, 2);
  const [x, y] = [273, 159];
  const tau = Math.PI * 2;
  const gold = getComputedStyle(canvas).getPropertyValue('--accent-gold').trim();
  const shade = alpha => gold + alpha.toString(16).padStart(2,'0');
  const gradient = ctx.createRadialGradient(x,y,6,x,y,174);
  gradient.addColorStop(0,shade(38)); gradient.addColorStop(.62,shade(17)); gradient.addColorStop(1,shade(0));
  ctx.fillStyle = gradient; ctx.fillRect(0,0,w,h);
  function line(x1,y1,x2,y2) { ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); }
  function circle(cx,cy,r) { ctx.beginPath(); ctx.arc(cx,cy,r,0,tau); ctx.stroke(); }
  ctx.lineWidth = .65;
  ctx.strokeStyle = shade(93);
  [76,106,113,132,144].forEach(radius => circle(x,y,radius));
  ctx.save();
  ctx.setLineDash([1,5]); ctx.strokeStyle = shade(153); circle(x,y,151); ctx.restore();
  for (let i = 0; i < 72; i++) {
    const angle = i * tau / 72;
    const at = radius => [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius];
    ctx.strokeStyle = i % 6 === 0 ? shade(114) : shade(63);
    line(...at(i % 6 === 0 ? 113 : 128), ...at(132));
    if (i % 6 === 0) line(...at(76), ...at(106));
  }
  ctx.strokeStyle = shade(57);
  line(x - 165,y,x + 165,y); line(x,y - 154,x,y + 154);
  ctx.fillStyle = gold;
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [...'♈♉♊♋♌♍♎♏♐♑♒♓'].forEach((sign,i) => {
    const angle = (i + .5) * tau / 12 - Math.PI / 2;
    ctx.fillText(sign, x + Math.cos(angle) * 92, y + Math.sin(angle) * 92);
  });
  ctx.strokeStyle = shade(140);
  circle(x,y,50);
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.arc(x-1,y,28,-Math.PI/2,Math.PI/2,true);
  ctx.bezierCurveTo(x-26,y+13,x-26,y-13,x-1,y-28);
  ctx.fill();
  ctx.strokeStyle = shade(160);
  ctx.beginPath(); ctx.arc(x-1,y,28,-Math.PI/2,Math.PI/2); ctx.stroke();
  function star(cx,cy,r,alpha) {
    ctx.fillStyle = shade(Math.round(alpha * 255)); ctx.beginPath();
    for (let i=0;i<8;i++) {
      const angle = i*Math.PI/4 - Math.PI/2;
      const length = i%2 ? r*.19 : r;
      const point = [cx+Math.cos(angle)*length,cy+Math.sin(angle)*length];
      if (i===0) ctx.moveTo(...point); else ctx.lineTo(...point);
    }
    ctx.closePath(); ctx.fill();
  }
  [[x+17,y-7,5,.9],[x+13,y+13,3,.8],[x+23,y+7,2,.7],[91,83,9,.8],[446,103,11,.88],[115,237,6,.65],
    [426,254,6,.74],[71,189,4,.45],[470,199,4,.49],[152,52,4,.62],[385,39,4,.57],[362,289,4,.49],
    [174,280,3,.58],[109,139,2,.48],[422,57,2,.58],[461,141,2,.42],[69,112,2,.6],[139,268,2,.51]]
    .forEach(args => star(...args));
}

// Consultation workspace.
function enterConsultation(profile, intake) {
  state.controller?.abort();
  const {spread,orientations} = intake;
  const sessionId = crypto.randomUUID();
  Object.assign(state,{
    sessionId, tarotMethod:spread ? 'deck' : null, tarotDraft:null, freshNotice:false,
    profile, spread, orientations:[...orientations], picks:spread ? [...spread] : [],
    birthdate:profile.birthdate, weekday:profile.weekday == null ? '' : String(profile.weekday),
    birthMyanmarYear:profile.birthMyanmarYear == null ? '' : String(profile.birthMyanmarYear),
    birthTime:profile.birthTime ?? '', birthplace:profile.birthplace ?? '', name:profile.name ?? '',
    topic:profile.topic ?? 'general', readingStyle:profile.readingStyle ?? 'traditional', keyDate:intake.keyDate ?? '', note:intake.note ?? '', drawOpen:Boolean(spread), drawLimit:spread?.length ?? 3, deckOrder:shuffledDeck(), pickedSlots:[],
    entry:createEntry(profile,spread,sessionId,new Date(),orientations),
    turns:[], draft:'', formError:'', pending:false, streaming:'', opened:false, liveError:'', support:'', lastRequest:null,
    activeFocus:null, share:'', storageError:false, systemsOpen:false, artworkOpen:false,
    checkIn:false, notesOpen:false, checkNote:'', checkStop:'',
  });
  void requestTurn({intent:'opening'});
  document.querySelector('#room-title')?.focus({preventScroll:true});
}

function roomTools(ready) {
  return `<details class="systems-drawer" ${state.systemsOpen ? 'open' : ''}>
    <summary>${t('systems')}</summary>
    <div class="drawer-content">
      <nav class="room-systems" aria-label="${t('systems')}">${Object.entries(focusNames).map(([id,label]) =>
        `<button type="button" class="system-button" data-system="${id}" ${ready ? '' : 'disabled'} aria-pressed="${state.activeFocus === id}">${tr(label)}</button>`).join('')}</nav>
      ${state.spread ? `<details class="room-art" ${state.artworkOpen ? 'open' : ''}>
        <summary>${t('revealedSpread')}</summary>
        ${drawnGallery(state.spread,state.orientations,state.spread.length)}<p class="muted">${t('artCredit')}</p>
      </details>` : ''}
      ${state.share ? `<div class="actions">
        <button class="quiet" type="button" data-share="copy">${t('copyCard')}</button>
        <button class="quiet" type="button" data-share="download">${t('downloadCard')}</button>
      </div><p id="live-share-status" role="status"></p>` : ''}
    </div>
  </details>`;
}

const readingHeadings = new Set([
  ...consultationOverviewHeadings.my, ...consultationOverviewHeadings.en,
  'ဗေဒင်အရ မြင်ရတဲ့ အချက်','စိတ်ပညာရှုထောင့်','လုပ်သင့်တာ','စိုးရိမ်ရတဲ့ အချက်','ရှောင်ရမယ့် အရာ',
  'Astrological reading','Psychological perspective','What to do now','What to watch for','What to avoid',
]);

function mentorSections(content) {
  const blocks = [];
  let heading = '';
  let lines = [];
  function flush() {
    if (!heading && !lines.some(line => line.trim())) return;
    const body = lines.join('\n').trim();
    blocks.push(`<section class="mentor-section">${heading ? `<h3>${escape(heading)}</h3>` : ''}${body ? `<p>${escape(body)}</p>` : ''}</section>`);
  }
  for (const line of content.split('\n')) {
    const label = line.trim().replace(/^#{1,6}\s+|\*\*/g,'').replace(/[:：]$/,'').trim();
    if (readingHeadings.has(label)) {
      flush();
      heading = label;
      lines = [];
    } else {
      lines.push(line);
    }
  }
  flush();
  return blocks.join('');
}

function readingBody(content,mode) {
  return mode === 'overview' ? mentorSections(content) : '<p>' + escape(content) + '</p>';
}

function canSendMessage() {
  return !state.pending && !state.support && Boolean(state.opened || state.liveError);
}

function consultationRoom() {
  const ready = state.opened && !state.pending && !state.liveError && !state.support;
  const canSend = canSendMessage();
  const errors = {API_KEY_REQUIRED:'keyRequired',API_KEY_REJECTED:'keyRejected',PROVIDER_LIMIT:'rateLimited',MODEL_UNAVAILABLE:'modelUnavailable',RESPONSE_BLOCKED:'responseBlocked'};
  const error = state.liveError ? errors[state.liveError] ?? 'liveFailed' : '';
  return `<main class="consult-room" aria-labelledby="room-title">
    <header class="room-header">
      <div class="room-title"><h1 id="room-title" tabindex="-1">${t('roomLabel')}</h1>
        <div class="room-controls"><button class="quiet" type="button" id="edit-intake">${t('editIntake')}</button>
        <button class="quiet add-tarot" type="button" id="add-tarot" aria-haspopup="dialog" ${ready ? '' : 'disabled'}>${t('addTarot')}</button>
        ${roomTools(ready)}</div>
      </div>
    </header>
    <section class="room-thread" id="messages" role="log" aria-label="${t('roomLabel')}" aria-live="polite" tabindex="0">
      <div class="thread-inner">
        ${state.turns.map(turn => `<div class="message ${turn.role}"><span>${turn.role === 'user' ? t('me') : 'Astro Mirror'}</span>${turn.role === 'assistant' && turn.mode === 'overview' ? mentorSections(turn.content) : `<p>${escape(turn.content)}</p>`}</div>`).join('')}
        ${state.pending ? `<p id="live-progress" class="pending reading-progress" role="status" ${state.streaming ? 'hidden' : ''}>${t(state.readingStage)}</p>
          <div id="live-bubble" class="message assistant" ${state.streaming ? '' : 'hidden'}><span>Astro Mirror</span><div id="live-text">${readingBody(state.streaming,state.replyMode)}</div></div>` : ''}
      </div>
    </section>
    <footer class="consult-composer">
      ${error ? `<section class="live-notice" role="alert"><strong>${t(error)}</strong>
        ${error === 'keyRequired' ? `<p>${state.lang === 'my' ? 'API Key Required for Live Consultation · ' : ''}${t('keyHelp')}</p>` : ''}
        <button id="retry-live" class="quiet" type="button">${t(state.liveError === 'RESPONSE_BLOCKED' && state.lastRequest?.intent === 'turn' ? 'editMessage' : 'retry')}</button></section>` : ''}
      ${state.support ? `<aside class="live-notice" role="alert"><strong>${t('support')}</strong><p>${escape(state.support)}</p></aside>` : ''}
      <details class="consult-notes" ${state.notesOpen ? 'open' : ''}><summary>${t('recap')}</summary>${recapScreen()}</details>
      <form id="chat-form">
        <div class="composer"><textarea name="message" id="message" rows="2" maxlength="1600" placeholder="${t('write')}" aria-label="${t('write')}" ${state.support ? 'disabled' : 'required'}>${escape(state.draft)}</textarea>
          <button class="primary" type="submit" ${canSend ? '' : 'disabled'}>${t('send')}</button></div>
      </form>
      <p class="muted room-disclaimer">${t('notice')}</p>
      <details class="consult-privacy"><summary>${state.lang === 'my' ? 'ကိုယ်ရေးအချက်အလက်' : 'Privacy'}</summary><p class="muted">${t('intakePrivacy')}</p></details>
    </footer>
  </main>`;
}

function exitConsultation(edit = false) {
  const birthdate = edit ? state.profile?.birthdate ?? '' : '';
  const freshNotice = Boolean(state.profile);
  state.controller?.abort();
  if (historyDialog.open) historyDialog.close();
  if (tarotDialog.open) tarotDialog.close();
  Object.assign(state,{
    sessionId:crypto.randomUUID(), tarotMethod:null, tarotDraft:null, freshNotice,
    profile:null, spread:null, entry:null, turns:[], activeFocus:null, share:'',
    controller:null, pending:false, opened:false, streaming:'', liveError:'', support:'',
    formError:'', lastRequest:null, checkIn:false, notesOpen:false, systemsOpen:false, artworkOpen:false,
    checkNote:'', checkStop:'', storageError:false, replyMode:null, readingStage:'readIntake',
    birthdate, keyDate:'', birthMyanmarYear:'', weekday:'', birthTime:'', birthplace:'', name:'',
    topic:'general', readingStyle:'traditional', note:'', draft:'',
    picks:[], orientations:[...uprightSpread], drawLimit:3, deckOrder:shuffledDeck(), pickedSlots:[], drawOpen:false, extras:false,
  });
  render();
  document.querySelector('#step-title')?.focus();
}

function render({bottom = false} = {}) {
  const previous = document.querySelector('#messages');
  const scroll = previous?.scrollTop ?? 0;
  document.documentElement.lang = state.lang;
  document.body.classList.toggle('in-consultation',Boolean(state.profile));
  app.innerHTML = `<header class="site-header"><div class="nav">
      <a class="brand" href="/" data-home aria-label="Astro Mirror · ${t('home')}"><span class="brand-mark" aria-hidden="true">✦</span><span>Astro Mirror</span></a>
      <nav class="nav-actions" aria-label="${t('navigation')}">
        <a class="quiet nav-home" href="/" data-home><span aria-hidden="true">←</span> ${t('home')}</a>
        <button class="quiet" type="button" id="new-session">${t('newSession')}</button>
        <button class="quiet history-open" type="button" id="open-history" aria-haspopup="dialog">${t('history')}</button>
      </nav>
        <div class="language" role="group" aria-label="${state.lang === 'my' ? 'ဘာသာစကား' : 'Language'}">
          <button type="button" lang="my" data-lang="my" aria-pressed="${state.lang === 'my'}">မြန်မာ</button>
          <button type="button" lang="en" data-lang="en" aria-pressed="${state.lang === 'en'}">EN</button>
        </div>
    </div></header>
    ${state.profile ? consultationRoom() : `<main class="layout intake-layout">
      <section class="hero">
        <div class="hero-copy"><p class="eyebrow">${t('ritual')}</p><h1>${t('consultTitle')}</h1><p class="intro">${t('consultIntro')}</p></div>
        <div class="sky" aria-hidden="true"><canvas id="wheel" width="1000" height="640"></canvas></div>
      </section>
      ${startScreen()}
      <footer><span aria-hidden="true">ⓘ</span><p>${t('notice')}</p></footer>
    </main>`}`;
  if (!state.profile) paintWheel();
  else {
    const thread = document.querySelector('#messages');
    thread.scrollTop = bottom ? thread.scrollHeight : scroll;
  }
}

function showError(key, selector) {
  state.formError = key;
  const field = document.querySelector(selector);
  const error = field?.closest('form')?.querySelector('.form-error');
  if (error) {
    error.hidden = false;
    error.textContent = t(key);
  }
  if (field?.closest('details')) field.closest('details').open = true;
  field?.focus();
}

function liveFailure(code) {
  return Object.assign(new Error('Live consultation unavailable'),{code});
}

async function* liveEvents(response) {
  if (!response.ok) throw liveFailure((await response.json().catch(() => ({}))).code);
  if (!response.body || !response.headers.get('content-type')?.includes('application/x-ndjson')) throw liveFailure();
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  try {
    while (true) {
      const {value,done} = await reader.read();
      if (done) break;
      buffer += value;
      let next;
      while ((next = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0,next);
        buffer = buffer.slice(next+1);
        if (line.trim()) yield JSON.parse(line);
      }
    }
    if (buffer.trim()) throw liveFailure();
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

function appendDelta(text) {
  state.streaming += text;
  const thread = document.querySelector('#messages');
  const nearBottom = thread.scrollHeight - thread.clientHeight - thread.scrollTop < 110;
  document.querySelector('#live-bubble').hidden = false;
  document.querySelector('#live-progress').hidden = true;
  document.querySelector('#live-text').innerHTML = readingBody(state.streaming,state.replyMode);
  if (nearBottom) thread.scrollTop = thread.scrollHeight;
}

function chooseSystem(focus) {
  if (!validFocus(focus) || !state.opened || state.pending || state.liveError || state.support) return;
  state.systemsOpen = false;
  void requestTurn({intent:'system',focus});
}

async function requestTurn(input) {
  const sessionId = state.sessionId;
  const controller = new AbortController();
  state.controller = controller;
  state.pending = true;
  const mode = input.intent === 'tarot' || state.turns.some(turn => turn.role === 'assistant') ? 'followup' : 'overview';
  state.replyMode = mode;
  state.streaming = '';
  state.readingStage = state.profile.birthdate ? 'readIntake' : 'readUndated';
  state.lastRequest = input;
  state.liveError = '';
  render({bottom:true});
  const revealAt = performance.now() + 2450;
  const stageTimer = setTimeout(() => {
    if (sessionId !== state.sessionId || !state.pending || state.streaming) return;
    state.readingStage = state.profile.birthdate ? 'reflectChart' : 'reflectUndated';
    const label = document.querySelector('#live-progress');
    if (label) label.textContent = t(state.readingStage);
  },950);
  try {
    const response = await fetch('/api/chat',{
      method:'POST', headers:{'Content-Type':'application/json'}, signal:AbortSignal.any([controller.signal,AbortSignal.timeout(105000)]),
      body:JSON.stringify({sessionId,mode,intent:input.intent,focus:input.focus,previousFocus:state.activeFocus,lang:state.lang,
        profile:state.profile,keyDate:state.keyDate,note:state.note,spread:state.spread,orientations:state.orientations,
        tarot:state.spread ? {method:state.tarotMethod,numbers:state.tarotMethod === 'numbers' ? state.spread : null,
          cards:consultationCards(state.spread,state.orientations)} : null,
        turns:state.turns.filter(turn => turn.sessionId === sessionId).slice(-30).map(({sessionId,role,content}) => ({sessionId,role,content}))}),
    });
    let result;
    for await (const event of liveEvents(response)) {
      if (sessionId !== state.sessionId) return;
      if (event.type === 'error') throw liveFailure(event.code);
      if (event.type === 'delta') {
        const remaining = revealAt - performance.now();
        if (remaining > 0) await new Promise(resolve => setTimeout(resolve,remaining));
        if (sessionId !== state.sessionId || controller.signal.aborted) return;
        appendDelta(event.text);
      }
      if (event.type === 'done' || event.type === 'support') result = event;
    }
    if (sessionId !== state.sessionId) return;
    if (result?.type === 'support') {
      state.support = result.text;
      return;
    }
    if (result?.type !== 'done' || !state.streaming.trim()) throw liveFailure();
    const text = state.streaming.trim();
    state.turns.push({sessionId,role:'assistant',content:text,mode});
    state.opened = true;
    state.activeFocus = result.focus ?? state.activeFocus;
    if (result.share) state.share = result.share;
    const content = input.intent === 'opening' ? state.note : input.content;
    const facts = state.entry.snapshots.at(-1).facts;
    storeEntry(updateSnapshot(state.entry,{
      facts:content ? mergeFacts(facts,content) : facts,
      ...(input.intent === 'opening' ? {} : {takeaway:mentorTakeaway({mode:'ai',text},state.lang)}),
    }));
  } catch (error) {
    if (sessionId !== state.sessionId) return;
    state.liveError = error.code || 'STREAM_FAILED';
  } finally {
    clearTimeout(stageTimer);
    if (sessionId === state.sessionId) {
      const thread = document.querySelector('#messages');
      const bottom = thread.scrollHeight - thread.clientHeight - thread.scrollTop < 110;
      const focused = document.activeElement;
      state.pending = false;
      state.streaming = '';
      state.controller = null;
      render({bottom});
      if (state.liveError) document.querySelector('#retry-live')?.focus({preventScroll:true});
      else if (!state.support && (focused === document.body || focused?.id === 'room-title' || focused?.id === 'message')) {
        document.querySelector('#message')?.focus({preventScroll:true});
      }
    }
  }
}

async function exportCard(button) {
  const card = state.share;
  if (!card) return;
  const status = document.querySelector('#live-share-status');
  if (button.dataset.share === 'download') {
    const url = URL.createObjectURL(new Blob([card + '\n'],{type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Astro-Mirror-Summary.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
    if (status) status.textContent = t('downloaded');
    return;
  }
  try {
    await navigator.clipboard.writeText(card);
    if (status) status.textContent = t('copied');
  } catch {
    if (status) status.textContent = t('copyError');
  }
}

app.addEventListener('click', event => {
  const home = event.target.closest('[data-home]');
  if (home && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    return exitConsultation();
  }
  const button = event.target.closest('button');
  if (!button) return;
  if (button.id === 'new-session' || button.id === 'edit-intake') return exitConsultation(button.id === 'edit-intake');
  if (button.id === 'add-tarot') return openTarot();
  if (button.id === 'open-history') return showHistory();
  if (button.dataset.share) return void exportCard(button);
  if (button.dataset.system) return chooseSystem(button.dataset.system);
  if (button.dataset.lang) {
    state.lang = button.dataset.lang;
    try { localStorage.setItem('astro-mirror-language',state.lang); } catch {}
    render();
    document.querySelector('[data-lang="' + state.lang + '"]')?.focus();
    return;
  }
  if (button.id === 'retry-live' && state.lastRequest && !state.pending) {
    if (state.liveError === 'RESPONSE_BLOCKED' && state.lastRequest.intent === 'turn') {
      state.draft = state.turns.pop().content;
      state.liveError = '';
      render({bottom:true});
      document.querySelector('#message')?.focus();
      return;
    }
    return void requestTurn(state.lastRequest);
  }
  if (button.id === 'start-check' || button.id === 'cancel-check') {
    state.checkIn = button.id === 'start-check';
    state.checkNote = '';
    state.checkStop = state.entry.snapshots.at(-1).stopDate;
    render();
    document.querySelector(state.checkIn ? '#check-note' : '#start-check')?.focus();
  }
  if (button.closest('.intake-deck')) handleDeckAction(button,state,app,() => {
    state.drawOpen = true;
    state.formError = '';
    render();
  });
});

app.addEventListener('input', event => {
  const input = event.target;
  if (input.id === 'birthdate') {
    state.birthdate = input.value;
    document.querySelector('#birth-weekday').textContent = birthWeekdayLabel(input.value);
  }
  if (input.id === 'birthTime') {
    const typed = asciiDigits(input.value);
    if (/^\d{3,4}$/.test(typed)) input.value = typed.slice(0,2) + ':' + typed.slice(2);
    state.birthTime = input.value;
  }
  if (['weekday','birthplace','name','keyDate','birthMyanmarYear','note'].includes(input.id)) state[input.id] = input.value;
  if (input.id === 'message') state.draft = input.value;
  if (input.id === 'check-note') state.checkNote = input.value;
});

app.addEventListener('change', event => {
  const input = event.target;
  if (['topic','readingStyle'].includes(input.name)) state[input.name] = input.value;
  if (input.id !== 'stop-date' || !validStopDate(input.value)) return;
  if (state.checkIn) {
    state.checkStop = input.value;
    return;
  }
  storeEntry(updateSnapshot(state.entry,{stopDate:input.value}));
  document.querySelector('#history-status').textContent = t(state.storageError ? 'storageError' : 'savedDate');
});

app.addEventListener('toggle', event => {
  if (!event.target.isConnected) return;
  if (event.target.classList.contains('birth-extras')) state.extras = event.target.open;
  if (event.target.classList.contains('consult-notes')) state.notesOpen = event.target.open;
  if (event.target.classList.contains('intake-draw')) state.drawOpen = event.target.open;
  if (event.target.classList.contains('systems-drawer')) {
    state.systemsOpen = event.target.open;
  }
  if (event.target.classList.contains('room-art')) {
    state.artworkOpen = event.target.open;
  }
},true);

app.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    const focusedDrawer = event.target.closest('details[open]');
    const drawer = focusedDrawer ?? app.querySelector('.systems-drawer[open], .consult-notes[open]');
    if (drawer) {
      event.preventDefault();
      drawer.open = false;
      drawer.querySelector('summary')?.focus();
    }
    return;
  }
  if (event.target.id === 'message' && event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    event.target.form.requestSubmit();
  }
});

app.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.target);
  if (event.target.id === 'birth-form') {
    const enteredBirthdate = String(data.get('birthdate')).trim();
    const date = enteredBirthdate ? parseBirthdate(enteredBirthdate) : null;
    const birthdate = date ? verifiedBirthMetadata(date).isoDate : '';
    const keyDate = String(data.get('keyDate') ?? '');
    if (!validKeyDate(keyDate)) return showError('badKeyDate','#keyDate');
    if (enteredBirthdate && !date) return showError('badBirth','#birthdate');
    const enteredYear = asciiDigits(String(data.get('birthMyanmarYear') ?? '').trim());
    const birthMyanmarYear = enteredYear ? Number(enteredYear) : undefined;
    if (enteredYear && (!/^\d{4}$/.test(enteredYear) || !validBirthMyanmarYear(birthMyanmarYear,date))) {
      return showError('badMyanmarYear','#birthMyanmarYear');
    }
    const rawWeekday = String(data.get('weekday'));
    const birthTime = String(data.get('birthTime'));
    if (!getProfile({birthdate,birthTime},{allowUndated:true})) return showError('badTime','#birthTime');
    const profile = getProfile({birthdate,birthMyanmarYear,birthTime,weekday:rawWeekday === '' ? null : Number(rawWeekday),
      birthplace:String(data.get('birthplace')),name:String(data.get('name')),topic:data.get('topic') ?? state.topic,readingStyle:data.get('readingStyle')},{allowUndated:true});
    if (!profile) return showError('badExtras','#birthplace');
    const spread = getConsultationDraw(state.picks);
    if (state.picks.length && (!spread || state.picks.length !== state.drawLimit)) {
      return showError('drawIncomplete','#shuffle-deck');
    }
    return enterConsultation(profile,{spread,orientations:[...state.orientations],keyDate,note:state.note.trim()});
  }
  if (event.target.id === 'check-form') {
    const note = shortText(String(data.get('note') ?? ''),360);
    if (!note) return;
    const current = state.entry.snapshots.at(-1);
    storeEntry(addCheckIn(state.entry,{note,stopDate:state.checkStop,facts:mergeFacts(current.facts,note)}));
    state.checkIn = false;
    state.checkNote = '';
    render();
    document.querySelector('.check-timeline summary')?.focus();
    return;
  }
  if (event.target.id === 'chat-form' && canSendMessage()) {
    const content = String(data.get('message') ?? '').trim();
    if (!content) return;
    state.turns.push({sessionId:state.sessionId,role:'user',content});
    state.draft = '';
    void requestTurn({intent:'turn',content});
  }
});

render();

