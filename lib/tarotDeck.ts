import type { Local } from './astrology.ts';

const major: [Local, Local][] = [
  [['The Fool','ခရီးသစ်စသူ'],['a fresh start and learning by doing','အသစ်စတင်ပြီး လက်တွေ့လုပ်ရင်း သင်ယူခြင်း']],
  [['The Magician','မျက်လှည့်ဆရာ'],['using the tools already within reach','လက်လှမ်းမီတဲ့ အရင်းအမြစ်တွေကို အသုံးချခြင်း']],
  [['The High Priestess','ဘုန်းတော်ကြီးမ'],['quiet observation and intuition','ငြိမ်သက်စွာ စောင့်ကြည့်ပြီး စိတ်အတွင်းက အသံကို နားထောင်ခြင်း']],
  [['The Empress','ဧကရီ'],['nurturing growth and allowing time','ကြီးထွားလာဖို့ ပြုစုပျိုးထောင်ပြီး အချိန်ပေးခြင်း']],
  [['The Emperor','ဧကရာဇ်'],['structure and clear boundaries','စနစ်တကျ စီစဉ်ပြီး စည်းဘောင် သတ်မှတ်ခြင်း']],
  [['The Hierophant','ဆရာသမား'],['learning from a reliable guide','ယုံကြည်ရတဲ့ လမ်းညွှန်ဆရာထံက သင်ယူခြင်း']],
  [['The Lovers','ချစ်သူနှစ်ဦး'],['choosing in line with shared values','နှစ်ဦးစလုံး တန်ဖိုးထားတဲ့အရာတွေနဲ့ ကိုက်ညီအောင် ရွေးချယ်ခြင်း']],
  [['The Chariot','စစ်ရထား'],['focusing your effort on one direction','အားထုတ်မှုကို လမ်းကြောင်းတစ်ခုတည်းမှာ စုစည်းခြင်း']],
  [['Strength','စိတ်ခွန်အား'],['patience and steady courage','စိတ်ရှည်မှုနဲ့ တည်ငြိမ်တဲ့ သတ္တိ']],
  [['The Hermit','ရသေ့'],['taking space for honest reflection','ကိုယ့်ကိုယ်ကို ရိုးရိုးသားသား ပြန်သုံးသပ်ဖို့ အချိန်ယူခြင်း']],
  [['Wheel of Fortune','ကံစက်ဝန်း'],['adapting to changing circumstances','ပြောင်းလဲလာတဲ့ အခြေအနေနဲ့ လိုက်လျောညီထွေ နေခြင်း']],
  [['Justice','တရားမျှတမှု'],['weighing evidence and taking responsibility','အထောက်အထားတွေကို ချိန်ဆပြီး တာဝန်ယူခြင်း']],
  [['The Hanged Man','ဇောက်ထိုးတွဲလောင်းသူ'],['pausing to see from another angle','ခဏရပ်ပြီး အခြားရှုထောင့်က ကြည့်ခြင်း']],
  [['Death','အဆုံးနှင့် အသွင်ကူးပြောင်းမှု'],['letting an old chapter end','ပြီးဆုံးသင့်တဲ့ အခန်းတစ်ခန်းကို လွှတ်ပေးခြင်း']],
  [['Temperance','မျှတမှု'],['balancing needs through small adjustments','ဖြည်းဖြည်းချင်း ညှိပြီး လိုအပ်ချက်တွေကို မျှတစေခြင်း']],
  [['The Devil','နတ်ဆိုး'],['noticing an attachment that limits choice','ရွေးချယ်နိုင်ခွင့်ကို ကန့်သတ်နေတဲ့ တွယ်တာမှုကို သတိထားမိခြင်း']],
  [['The Tower','မျှော်စင်'],['rebuilding after assumptions fall apart','အထင်နဲ့ လက်တွေ့ ကွာသွားတဲ့အခါ ပြန်တည်ဆောက်ခြင်း']],
  [['The Star','ကြယ်'],['renewed hope and a sense of direction','မျှော်လင့်ချက် ပြန်ရပြီး ဦးတည်ရာကို မြင်လာခြင်း']],
  [['The Moon','လ'],['uncertainty and checking impressions','မသေချာမှုကြားမှာ ကိုယ်ထင်နေတာကို ပြန်စစ်ခြင်း']],
  [['The Sun','နေ'],['clarity and shared joy','ရှင်းလင်းမှုနဲ့ အတူ မျှဝေနိုင်တဲ့ ပျော်ရွှင်မှု']],
  [['Judgement','ပြန်လည်သုံးသပ်မှု'],['reviewing choices and answering a call to change','ရွေးချယ်မှုတွေကို ပြန်သုံးသပ်ပြီး လိုအပ်တာ ပြောင်းလဲခြင်း']],
  [['The World','ကမ္ဘာ'],['completion and putting lessons together','ပြီးဆုံးခဲ့တာတွေထဲက သင်ခန်းစာတွေကို စုစည်းခြင်း']],
];
const ranks: Local[] = [
  ['Ace','တစ်'],['Two','နှစ်'],['Three','သုံး'],['Four','လေး'],['Five','ငါး'],['Six','ခြောက်'],
  ['Seven','ခုနစ်'],['Eight','ရှစ်'],['Nine','ကိုး'],['Ten','ဆယ်'],['Page','သတင်းသယ်သူ'],
  ['Knight','မြင်းစီးသူရဲ'],['Queen','ဘုရင်မ'],['King','ဘုရင်'],
];
const suits: {name: Local, glyph: string, meanings: Local[]}[] = [
  {name:['Wands','တုတ်တံ'], glyph:'✷', meanings:[
    ['a spark of initiative','အစပြုလိုစိတ်'],['deciding where to invest energy','အားထုတ်ရမယ့်နေရာ ရွေးချယ်ခြင်း'],
    ['looking beyond the first step','ပထမခြေလှမ်းထက် ကျော်ပြီး ကြည့်ခြင်း'],['a milestone worth sharing','အတူ ဂုဏ်ပြုသင့်တဲ့ မှတ်တိုင်'],
    ['competing priorities','တစ်ပြိုင်နက် ဦးစားပေးနေရတဲ့ ကိစ္စတွေ'],['recognition for visible effort','အားထုတ်မှုကို အသိအမှတ်ပြုခြင်း'],
    ['standing by a priority under pressure','ဖိအားကြားမှာ ကိုယ်ဦးစားပေးတာကို ရပ်တည်ခြင်း'],['fast-moving messages and decisions','သတင်းနဲ့ ဆုံးဖြတ်ချက်တွေ မြန်မြန်ဆန်ဆန် ဖြစ်လာခြင်း'],
    ['persistence with clear limits','အကန့်အသတ်ကို သိပြီး ဆက်ကြိုးစားခြင်း'],['carrying more than you can sustain','ရေရှည် မထမ်းနိုင်လောက်အောင် တာဝန်တွေ များနေခြင်း'],
    ['testing an idea out of curiosity','သိချင်စိတ်နဲ့ အကြံတစ်ခု စမ်းသပ်ခြင်း'],['bold action that may need a brake','အရှိန်နည်းနည်း လျှော့ဖို့ လိုနိုင်တဲ့ ရဲရင့်မှု'],
    ['warm confidence and independence','နွေးထွေးတဲ့ ယုံကြည်မှုနဲ့ ကိုယ်ပိုင်ရပ်တည်မှု'],['setting a direction others can follow','အခြားသူတွေ လိုက်နိုင်မယ့် ဦးတည်ချက် ချမှတ်ခြင်း'],
  ]},
  {name:['Cups','ခွက်'], glyph:'◒', meanings:[
    ['opening up to a new feeling','ခံစားချက်အသစ်ကို လက်ခံခြင်း'],['a balanced exchange between two people','နှစ်ဦးကြား မျှတစွာ ဖေးမခြင်း'],
    ['companionship and shared support','မိတ်ဆွေတွေနဲ့ အပြန်အလှန် အားပေးမှု'],['overlooking an option while disengaged','စိတ်ပျက်လက်ပျက်ဖြစ်နေပြီး ရွေးစရာတစ်ခုကို မမြင်မိခြင်း'],
    ['grieving a loss and noticing what remains','ဆုံးရှုံးမှုကို ဝမ်းနည်းရင်း ကျန်ရှိတာကို မြင်ခြင်း'],['memories and familiar comforts','အမှတ်တရနဲ့ ရင်းနှီးပြီးသား နှစ်သိမ့်မှု'],
    ['sorting attractive options from wishful thinking','ဆွဲဆောင်မှုရှိတဲ့ ရွေးစရာနဲ့ စိတ်ကူးယဉ်မှုကို ခွဲခြားခြင်း'],['leaving something that no longer fits','ကိုယ့်အတွက် အဆင်မပြေတော့တဲ့ အရာကနေ ထွက်လာခြင်း'],
    ['recognizing what really satisfies you','ကိုယ့်ကို တကယ်ကျေနပ်စေတဲ့ အရာကို သိလာခြင်း'],['belonging and shared well-being','အတူပါဝင်ခွင့်နဲ့ အားလုံး အဆင်ပြေမှု'],
    ['making room for a tentative feeling','စိတ်ထဲ ပေါ်စ ခံစားချက်ကို နေရာပေးခြင်း'],['an invitation guided by feeling','ခံစားချက်ကို အခြေခံတဲ့ ဖိတ်ခေါ်မှု'],
    ['empathy with emotional boundaries','ကိုယ်ချင်းစာရင်း ကိုယ့်စည်းကို ထိန်းခြင်း'],['staying steady while feelings run high','ခံစားချက်ပြင်းထန်နေချိန်မှာ တည်ငြိမ်မှုကို ထိန်းခြင်း'],
  ]},
  {name:['Swords','ဓား'], glyph:'◇', meanings:[
    ['clarity and a direct question','ရှင်းလင်းမှုနဲ့ တိုက်ရိုက် မေးခွန်းတစ်ခု'],['a standstill that needs information','သတင်းအချက်အလက် လိုနေတဲ့ ရှေ့မတိုးသာ နောက်မဆုတ်သာ အခြေအနေ'],
    ['hurt that needs honest acknowledgment','ရိုးသားစွာ အသိအမှတ်ပြုဖို့ လိုတဲ့ နာကျင်မှု'],['pausing to rest and regroup','ခဏနားပြီး အားပြန်စုခြင်း'],
    ['the cost of trying to win a conflict','အငြင်းပွားမှုမှာ အနိုင်ယူဖို့ ပေးဆပ်ရတဲ့ အဖိုးအခ'],['moving gradually toward calmer ground','ပိုတည်ငြိမ်တဲ့ အခြေအနေဆီ တဖြည်းဖြည်း ရွှေ့ခြင်း'],
    ['checking what is being withheld','ဖုံးကွယ်ထားတာ ရှိမရှိ ပြန်စစ်ခြင်း'],['questioning limits that feel fixed','ပြောင်းလို့မရဘူးလို့ ထင်ရတဲ့ စည်းဘောင်တွေကို ပြန်မေးခြင်း'],
    ['giving persistent worries a name','အမြဲစိုးရိမ်နေတဲ့ အကြောင်းရင်းကို ဖော်ထုတ်ခြင်း'],['accepting that a difficult chapter has ended','ခက်ခဲတဲ့ အခန်းတစ်ခု ပြီးသွားတာကို လက်ခံခြင်း'],
    ['curiosity and checking facts','သိချင်စိတ်နဲ့ အချက်အလက် စစ်ဆေးခြင်း'],['quick action with a risk of haste','မြန်မြန် လုပ်ဆောင်ရင်း အလျင်စလို ဖြစ်နိုင်ခြင်း'],
    ['clear language and firm boundaries','ပြတ်သားတဲ့ စကားနဲ့ ခိုင်မာတဲ့ စည်းဘောင်'],['fair, evidence-led judgment','သက်သေအထောက်အထားအပေါ် မူတည်တဲ့ မျှတသော ဆုံးဖြတ်ချက်'],
  ]},
  {name:['Pentacles','ကြယ်ဒင်္ဂါး'], glyph:'⟡', meanings:[
    ['a concrete opportunity worth testing','စမ်းသပ်ကြည့်သင့်တဲ့ လက်တွေ့အခွင့်အလမ်း'],['balancing limited time or money','အကန့်အသတ်ရှိတဲ့ အချိန် သို့မဟုတ် ငွေကို ချိန်ညှိခြင်း'],
    ['cooperation and skilled work','ပူးပေါင်းဆောင်ရွက်မှုနဲ့ ကျွမ်းကျင်စွာ လုပ်ကိုင်မှု'],['protecting resources without gripping too tightly','အရင်းအမြစ်တွေကို ထိန်းသိမ်းရင်း လွန်ကဲစွာ တွယ်မထားခြင်း'],
    ['material strain and asking for help','ငွေကြေးကျပ်တည်းမှုနဲ့ အကူအညီတောင်းခြင်း'],['fair terms for giving and receiving','ပေးကမ်းမှုနဲ့ လက်ခံမှုအတွက် မျှတတဲ့ သတ်မှတ်ချက်တွေ'],
    ['reviewing whether effort is paying off','အားထုတ်မှုက ရလဒ်ထွက်နေသလား ပြန်ကြည့်ခြင်း'],['building skill by repeated practice','ထပ်တလဲလဲ လေ့ကျင့်ပြီး ကျွမ်းကျင်မှု တည်ဆောက်ခြင်း'],
    ['enjoying earned independence','ကိုယ်ကြိုးစားရလာတဲ့ လွတ်လပ်မှုကို ခံစားခြင်း'],['long-term security and shared resources','ရေရှည် တည်ငြိမ်မှုနဲ့ မျှဝေထားတဲ့ အရင်းအမြစ်တွေ'],
    ['learning a useful practical skill','အသုံးဝင်တဲ့ လက်တွေ့ကျွမ်းကျင်မှုတစ်ခု သင်ယူခြင်း'],['showing up steadily over time','အချိန်ကြာကြာ ပုံမှန်အားထုတ်ခြင်း'],
    ['practical care and good stewardship','လက်တွေ့ကျတဲ့ ဂရုစိုက်မှုနဲ့ ကောင်းမွန်တဲ့ စီမံမှု'],['managing resources responsibly','အရင်းအမြစ်တွေကို တာဝန်ရှိရှိ စီမံခြင်း'],
  ]},
];

export type Orientation = 'upright' | 'reversed';
export type Orientations = readonly [Orientation, Orientation, Orientation];
export const uprightSpread: Orientations = ['upright','upright','upright'];
export const orientationLabels = {upright:['Upright','အတည့်'],reversed:['Reversed','ပြောင်းပြန်']} as const;
export const majorLabel = ['Major Arcana','မေဂျာအာကာနာ'] as const;
export const minorLabel = ['Minor Arcana','မိုင်နာအာကာနာ'] as const;

const reversals: Local[] = [
  ['hesitation or an unnecessary leap','တွန့်ဆုတ်နေခြင်း သို့မဟုတ် မလိုဘဲ စွန့်စားမိခြင်း'],
  ['unused skills or unclear influence','အသုံးမချရသေးတဲ့ ကျွမ်းကျင်မှု သို့မဟုတ် မရှင်းလင်းတဲ့ ဩဇာ'],
  ['doubting your instincts or keeping too much unspoken','ကိုယ့်အတွင်းစိတ်ကို မယုံခြင်း သို့မဟုတ် ပြောသင့်တာကို သိမ်းထားခြင်း'],
  ['overgiving while neglecting your needs','ကိုယ့်လိုအပ်ချက် လျစ်လျူရှုပြီး အလွန်အမင်း ပေးဆပ်ခြင်း'],
  ['rigidity or stepping away from responsibility','တင်းကျပ်လွန်းခြင်း သို့မဟုတ် တာဝန်ကို ရှောင်ခြင်း'],
  ['questioning rules you inherited','လက်ဆင့်ကမ်းရလာတဲ့ စည်းမျဉ်းတွေကို ပြန်မေးခြင်း'],
  ['a conflict between choices and values','ရွေးချယ်မှုနဲ့ တန်ဖိုးထားမှု မကိုက်ညီခြင်း'],
  ['scattered effort or forcing momentum','အားထုတ်မှု ပြန့်ကျဲခြင်း သို့မဟုတ် အတင်းအကျပ် ရှေ့တိုးခြင်း'],
  ['self-doubt or trying to win through force','ကိုယ့်ကိုယ်ကို သံသယဝင်ခြင်း သို့မဟုတ် အတင်းအကျပ် အနိုင်ယူခြင်း'],
  ['isolation or avoiding a useful conversation','အထီးကျန်နေခြင်း သို့မဟုတ် အသုံးဝင်မယ့် စကားဝိုင်းကို ရှောင်ခြင်း'],
  ['resistance to change or a repeating pattern','အပြောင်းအလဲကို လက်မခံခြင်း သို့မဟုတ် ပုံစံဟောင်း ထပ်ဖြစ်ခြင်း'],
  ['uneven standards or unfinished accountability','စံနှုန်း မညီမျှခြင်း သို့မဟုတ် တာဝန်ယူမှု မပြည့်စုံခြင်း'],
  ['waiting without learning anything new','အသစ်ဘာမှ မသိလာဘဲ စောင့်နေခြင်း'],
  ['holding on after a chapter has ended','အခန်းတစ်ခန်း ပြီးသွားပေမဲ့ ဆက်တွယ်ထားခြင်း'],
  ['overcorrection or competing needs out of balance','လွန်ကဲစွာ ပြင်ဆင်ခြင်း သို့မဟုတ် လိုအပ်ချက်တွေ မမျှတခြင်း'],
  ['seeing where an old attachment is loosening','အရင်က တွယ်တာမှု ဘယ်နေရာမှာ လျော့လာလဲ မြင်ခြင်း'],
  ['avoiding a necessary repair or change','လိုအပ်တဲ့ ပြင်ဆင်မှု သို့မဟုတ် အပြောင်းအလဲကို ရှောင်ခြင်း'],
  ['discouragement that needs a realistic sign of progress','တိုးတက်မှု သက်သေအစစ်အမှန် လိုနေတဲ့ စိတ်ပျက်မှု'],
  ['separating emerging facts from lingering fear','ပေါ်လာတဲ့ အချက်အလက်ကို ကျန်နေတဲ့ အကြောက်နဲ့ ခွဲခြားခြင်း'],
  ['muted confidence or optimism moving ahead of facts','ယုံကြည်မှု လျော့ခြင်း သို့မဟုတ် အချက်အလက်ထက် အကောင်းမြင်စိတ် ရှေ့ရောက်ခြင်း'],
  ['avoiding a decision through harsh self-judgment','ကိုယ့်ကိုယ်ကို ပြင်းပြင်းထန်ထန် အပြစ်တင်ရင်း ဆုံးဖြတ်ချက် ရှောင်ခြင်း'],
  ['loose ends or a milestone that still needs closure','ကျန်နေတဲ့ အလုပ်တွေ သို့မဟုတ် မပြီးပြတ်သေးတဲ့ မှတ်တိုင်'],
  ['a project that lacks energy or a clear start','အားအင် သို့မဟုတ် အစပျိုးပုံ မရှင်းသေးတဲ့ စီမံချက်'],
  ['putting off a choice because the familiar feels safer','ရင်းနှီးတာ စိတ်ချရတယ်ထင်လို့ ရွေးချယ်မှု ရွှေ့ဆိုင်းခြင်း'],
  ['plans delayed by a dependency you cannot control','ကိုယ်မထိန်းနိုင်တဲ့ အကြောင်းတစ်ခုကြောင့် အစီအစဉ် နောက်ကျခြင်း'],
  ['unstable arrangements around a shared milestone','အတူတူ ရောက်ခဲ့တဲ့ မှတ်တိုင်အတွက် အစီအစဉ် မတည်ငြိမ်ခြင်း'],
  ['avoiding a disagreement that still matters','အရေးပါတဲ့ သဘောမတူမှုကို ရှောင်နေခြင်း'],
  ['measuring your progress by other people’s approval','ကိုယ့်တိုးတက်မှုကို သူများအသိအမှတ်ပြုမှုနဲ့ တိုင်းခြင်း'],
  ['defending too many positions at once','နေရာ အများကြီးကို တစ်ပြိုင်နက် ကာကွယ်နေခြင်း'],
  ['mixed messages or a slowdown after a rush','စာတွေ မရှင်းလင်းခြင်း သို့မဟုတ် အရှိန်မြန်ပြီးမှ ရပ်တန့်ခြင်း'],
  ['pushing through fatigue after the original goal changed','မူလရည်မှန်းချက် ပြောင်းသွားတာတောင် ပင်ပန်းခံပြီး ဆက်လုပ်ခြင်း'],
  ['putting down work that was never yours alone','ကိုယ်တစ်ယောက်တည်း ထမ်းရမယ့်အလုပ် မဟုတ်တာကို ချထားခြင်း'],
  ['enthusiasm that has not become a useful experiment','စိတ်တက်ကြွပေမဲ့ အသုံးဝင်တဲ့ စမ်းသပ်မှု မဖြစ်လာသေးခြင်း'],
  ['impatience or frequent changes of direction','စိတ်မရှည်ခြင်း သို့မဟုတ် လမ်းကြောင်း ခဏခဏ ပြောင်းခြင်း'],
  ['comparison eroding confidence and generosity','သူများနဲ့ ယှဉ်ခြင်းက ယုံကြည်မှုနဲ့ ရက်ရောမှုကို လျော့စေခြင်း'],
  ['ambition running ahead of the team’s capacity','အဖွဲ့ လုပ်နိုင်စွမ်းထက် ရည်မှန်းချက် ပိုမြန်နေခြင်း'],
  ['feelings held inside or care that needs a boundary','ထုတ်မပြောဘဲ သိမ်းထားတဲ့ ခံစားချက် သို့မဟုတ် စည်းထားဖို့ လိုတဲ့ ဂရုစိုက်မှု'],
  ['unequal effort or a difficult conversation between two people','နှစ်ဦးကြား အားထုတ်မှု မညီခြင်း သို့မဟုတ် ဆွေးနွေးရခက်ခြင်း'],
  ['group pressure or a need for quieter connection','အဖွဲ့ဖိအား သို့မဟုတ် တိတ်ဆိတ်ပြီး နီးစပ်စွာ ဆက်သွယ်ဖို့ လိုခြင်း'],
  ['considering an option you previously ignored','အရင်က လျစ်လျူရှုခဲ့တဲ့ ရွေးစရာကို ပြန်ကြည့်ခြင်း'],
  ['finding room to recover without rushing grief','ဝမ်းနည်းမှုကို အလျင်မလိုဘဲ အားပြန်ယူဖို့ နေရာရှာခြင်း'],
  ['letting nostalgia obscure what has changed','အတိတ်ကို လွမ်းလို့ လက်ရှိ ပြောင်းသွားတာ မမြင်မိခြင်း'],
  ['reducing attractive options to a shortlist you can test','ဆွဲဆောင်မှုရှိတဲ့ ရွေးစရာတွေကို လက်တွေ့ စမ်းနိုင်သလောက် လျှော့ချခြင်း'],
  ['doubting whether to leave an arrangement you have outgrown','ကိုယ်နဲ့ မကိုက်တော့တဲ့ အခြေအနေကနေ ထွက်သင့်မသင့် တွန့်ဆုတ်ခြင်း'],
  ['external success that does not answer an inner need','အပြင်ပန်း အောင်မြင်ပေမဲ့ အတွင်းစိတ်လိုအပ်ချက် မပြည့်ခြင်း'],
  ['pressure to look happy despite unresolved needs','မဖြေရှင်းရသေးတဲ့ လိုအပ်ချက်တွေ ရှိပေမဲ့ ပျော်နေသယောင် ပြဖို့ ဖိအား'],
  ['holding back a vulnerable message or reacting to an imagined one','ရင်ဖွင့်စာကို မပို့ဘဲ ထားခြင်း သို့မဟုတ် မထွက်လာသေးတဲ့ စကားကို တုံ့ပြန်ခြင်း'],
  ['an attractive promise that needs follow-through','ဆွဲဆောင်မှုရှိပေမဲ့ လက်တွေ့ ဆက်လုပ်ဖို့ လိုတဲ့ ကတိ'],
  ['caregiving that crowds out your own needs','တခြားသူကို ဂရုစိုက်ရင်း ကိုယ်လိုအပ်တာအတွက် အချိန် မကျန်ခြင်း'],
  ['feelings steering a decision before you can name them','ခံစားချက်ကို မသိသေးခင် အဲဒါက ဆုံးဖြတ်ချက်ကို ဦးဆောင်ခြင်း'],
  ['unclear wording or deciding on incomplete information','စကားမရှင်းခြင်း သို့မဟုတ် အချက်အလက် မစုံဘဲ ဆုံးဖြတ်ခြင်း'],
  ['a choice that cannot be postponed indefinitely','အမြဲတမ်း ရွှေ့ဆိုင်းထားလို့ မရတဲ့ ရွေးချယ်မှု'],
  ['healing old hurt or a conversation that still needs repair','နာကျင်မှုဟောင်း ပြေလျော့ခြင်း သို့မဟုတ် ပြန်ပြောဖို့ လိုနေတဲ့ စကားဝိုင်း'],
  ['restlessness that makes recovery difficult','မငြိမ်မသက် ဖြစ်လို့ အားပြန်ယူရခက်ခြင်း'],
  ['choosing repair after a costly disagreement','အဖိုးအခ ပေးခဲ့ရတဲ့ သဘောကွဲမှုအပြီး ပြန်ပြင်ဖို့ ရွေးခြင်း'],
  ['unfinished matters slowing a transition','မပြီးသေးတဲ့ ကိစ္စတွေကြောင့် အကူးအပြောင်း နှေးခြင်း'],
  ['bringing hidden terms or omissions into the open','ဖုံးကွယ်ထားတဲ့ သတ်မှတ်ချက် သို့မဟုတ် ကျန်ခဲ့တာကို ဖော်ထုတ်ခြင်း'],
  ['recognizing a practical way out of a limiting assumption','ကန့်သတ်ထားတဲ့ ယူဆချက်ကနေ လက်တွေ့ ထွက်ပေါက်ကို သိလာခြင်း'],
  ['sharing a persistent worry so it can be checked','အမြဲစိုးရိမ်တဲ့ အချက်ကို စစ်လို့ရအောင် မျှဝေခြင်း'],
  ['early recovery while the cost of an ending is still felt','အဆုံးသတ်ရဲ့ အဖိုးအခ ခံစားနေရတုန်း အားပြန်ယူစပြုခြင်း'],
  ['gathering claims faster than you verify them','အဆိုတွေကို စစ်နိုင်တာထက် မြန်မြန် စုမိခြင်း'],
  ['acting on urgency before getting the facts','အချက်အလက် မရခင် အရေးတကြီး လုပ်မိခြင်း'],
  ['directness turning into defensiveness or harshness','ပြတ်သားမှုက ကာကွယ်ပြောဆိုမှု သို့မဟုတ် ကြမ်းတမ်းမှု ဖြစ်လာခြင်း'],
  ['authority being used without fair standards','မျှတတဲ့ စံမရှိဘဲ လုပ်ပိုင်ခွင့် သုံးခြင်း'],
  ['an untested offer or a practical opportunity with unclear terms','မစမ်းရသေးတဲ့ ကမ်းလှမ်းချက် သို့မဟုတ် သတ်မှတ်ချက် မရှင်းတဲ့ အခွင့်အလမ်း'],
  ['more commitments than your time or cash can carry','ကိုယ့်အချိန်နဲ့ ငွေ တတ်နိုင်တာထက် ကတိတွေ များနေခြင်း'],
  ['unclear roles or uneven effort in shared work','ပူးပေါင်းအလုပ်မှာ တာဝန်မရှင်းခြင်း သို့မဟုတ် အားထုတ်မှု မညီခြင်း'],
  ['overprotecting resources or releasing them without a plan','အရင်းအမြစ်ကို တင်းတင်း ဖမ်းထားခြင်း သို့မဟုတ် အစီအစဉ်မရှိဘဲ သုံးမိခြင်း'],
  ['finding accessible help after a period of strain','ကျပ်တည်းခဲ့ပြီးနောက် လက်လှမ်းမီတဲ့ အကူအညီ ရှာတွေ့ခြင်း'],
  ['help offered with unequal or unclear conditions','မမျှတတဲ့ သို့မဟုတ် မရှင်းလင်းတဲ့ သတ်မှတ်ချက်နဲ့ ပေးတဲ့ အကူအညီ'],
  ['effort that may no longer justify its running cost','ဆက်ကုန်ကျစရိတ်နဲ့ မတန်တော့နိုင်တဲ့ အားထုတ်မှု'],
  ['busy repetition without practice that improves the result','ရလဒ် တိုးတက်စေမယ့် လေ့ကျင့်မှုမပါဘဲ အလုပ်များပြီး ထပ်လုပ်နေခြင်း'],
  ['independence that comes at an unexamined cost','မစစ်ဆေးရသေးတဲ့ အဖိုးအခနဲ့ ရလာတဲ့ ကိုယ့်ခြေကိုယ်ရပ်တည်မှု'],
  ['friction around shared money or long-term responsibilities','ပူးတွဲငွေ သို့မဟုတ် ရေရှည်တာဝန်တွေကြား အဆင်မပြေမှု'],
  ['a practical skill you keep planning to learn without starting','စသင်မယ်လို့ စီစဉ်ရင်း မစဖြစ်သေးတဲ့ လက်တွေ့ကျွမ်းကျင်မှု'],
  ['a routine that has become stagnant or unreliable','ရပ်တန့်သွားတဲ့ သို့မဟုတ် စိတ်မချရတော့တဲ့ အလေ့အကျင့်'],
  ['practical care that leaves your own resources depleted','ကိုယ့်အရင်းအမြစ် လျော့သွားလောက်အောင် သူများကို ဂရုစိုက်ခြင်း'],
  ['control or status taking priority over sound stewardship','ကောင်းမွန်တဲ့ စီမံမှုထက် ထိန်းချုပ်မှု သို့မဟုတ် အဆင့်အတန်းကို အလေးပေးခြင်း'],
];

export interface Card {
  number: number; majorNumber: number | null; name: Local; meaning: Local; reversedMeaning: Local;
  arcana: 'major' | 'minor'; suit: Local | null; suitIndex: number | null; rankIndex: number | null; glyph: string;
}

export const deck: Card[] = [
  ...major.map(([name, meaning], index): Card => ({ number:index + 1, majorNumber:index, name, meaning, reversedMeaning:reversals[index], arcana:'major', suit:null, suitIndex:null, rankIndex:null, glyph:'✧' })),
  ...suits.flatMap((suit, position) => ranks.map((rank, index): Card => ({
    number: 23 + position * 14 + index, name: [rank[0] + ' of ' + suit.name[0], suit.name[1] + ' ' + rank[1]],
    majorNumber:null, meaning:suit.meanings[index], reversedMeaning:reversals[22 + position * 14 + index],
    arcana:'minor', suit:suit.name, suitIndex:position, rankIndex:index, glyph:suit.glyph,
  }))),
];

export function getCard(number: number) {
  return Number.isInteger(number) ? deck[number - 1] : undefined;
}

export function getOrientations(value: unknown): Orientations | null {
  if (value === undefined) return uprightSpread;
  if (!Array.isArray(value) || value.length !== 3 || !value.every(item => item === 'upright' || item === 'reversed')) return null;
  return [value[0],value[1],value[2]];
}

export function orient(card: Card, orientation: Orientation) {
  return {...card, orientation, meaning:orientation === 'reversed' ? card.reversedMeaning : card.meaning, uprightMeaning:card.meaning};
}

export type DrawnCard = ReturnType<typeof orient>;


export type TarotDraw = readonly [number] | readonly [number, number, number];

export function getConsultationDraw(value: unknown): TarotDraw | null {
  if (!Array.isArray(value) || ![1,3].includes(value.length) ||
      new Set(value).size !== value.length || !value.every(id => typeof id === 'number' && getCard(id))) return null;
  return value.length === 1 ? [value[0]] : [value[0],value[1],value[2]];
}

export function consultationCards(draw: TarotDraw, orientations: Orientations) {
  return draw.map((id,index) => {
    const card = orient(getCard(id)!,orientations[index]);
    return {id, name:card.name, meaning:card.meaning, orientation:card.orientation};
  });
}
