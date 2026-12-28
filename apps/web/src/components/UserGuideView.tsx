import {
  Award,
  BarChart3,
  Calendar,
  CheckSquare,
  Clock,
  FileText,
  Flame,
  Layers,
  LayoutDashboard,
  PenTool,
  Settings,
  Timer,
} from 'lucide-react';
import { useLanguageStore } from '../lib/i18n';
import { useStudyStore, type NavSection } from '../store/useStudyStore';

interface GuideItem {
  id: NavSection;
  icon: typeof LayoutDashboard;
  enTitle: string;
  myTitle: string;
  enDesc: string;
  myDesc: string;
  enTips: string[];
  myTips: string[];
}

const GUIDE_ITEMS: GuideItem[] = [
  {
    id: 'dashboard',
    icon: LayoutDashboard,
    enTitle: 'Dashboard',
    myTitle: 'ပင်မစာမျက်နှာ',
    enDesc: 'Your daily overview of study time, pending tasks, notes, and upcoming exam deadlines.',
    myDesc: 'ယနေ့ လေ့လာချိန်၊ ကျန်ရှိသော လုပ်ဆောင်ရန်များ၊ မှတ်စုများနှင့် လာမည့် စာမေးပွဲရက်များကို တစ်နေရာတည်းတွင် ကြည့်ရှုနိုင်ပါသည်။',
    enTips: ['Use Quick Actions to jump straight to Focus, Tasks, Notes, or Flashcards.', 'Click any deadline to open that exact date in the Calendar.'],
    myTips: ['Quick Actions ခလုတ်များဖြင့် Focus၊ Tasks၊ Notes၊ Flashcards သို့ အမြန်သွားနိုင်ပါသည်။', 'နောက်ဆုံးရက်တစ်ခုကို နှိပ်ပါက Calendar ထဲရှိ ထိုနေ့ကို တိုက်ရိုက် ဖွင့်ပေးပါသည်။'],
  },
  {
    id: 'tasks',
    icon: CheckSquare,
    enTitle: 'Tasks',
    myTitle: 'လုပ်ဆောင်ရန်များ',
    enDesc: 'Manage assignments, study goals, and routines with 13 categories, priorities, due dates, recurrence, and subtasks.',
    myDesc: 'အမျိုးအစား ၁၃ မျိုး၊ ဦးစားပေးအဆင့်၊ နောက်ဆုံးရက်၊ ထပ်ခါတလဲလဲ လုပ်ဆောင်မှုနှင့် Subtasks များဖြင့် အိမ်စာနှင့် လုပ်ဆောင်ရန်များကို စီမံနိုင်ပါသည်။',
    enTips: ['Switch between All Tasks, Board (drag & drop), Overdue, and Completed.', 'Click the play icon on any task to start a Pomodoro session for it.'],
    myTips: ['All Tasks၊ Board (ဆွဲရွှေ့နိုင်သည်)၊ Overdue နှင့် Completed အမြင်များကို ပြောင်းကြည့်နိုင်ပါသည်။', 'Play ခလုတ်ကို နှိပ်ပြီး ထို Task အတွက် Pomodoro ကို တိုက်ရိုက် စတင်နိုင်ပါသည်။'],
  },
  {
    id: 'notes',
    icon: FileText,
    enTitle: 'Notes',
    myTitle: 'မှတ်စုများ',
    enDesc: 'Write, bookmark, export to Excel, and optionally link lecture notes directly to a task.',
    myDesc: 'သင်ခန်းစာ မှတ်စုများ ရေးသားခြင်း၊ Bookmark မှတ်ခြင်း၊ Excel ထုတ်ယူခြင်းနှင့် Task နှင့် ချိတ်ဆက်ခြင်းတို့ လုပ်ဆောင်နိုင်ပါသည်။',
    enTips: ['Select a task in "Link to task" before saving to connect your note.', 'Click the task badge on a note card to jump to Tasks.'],
    myTips: ['မှတ်စုမသိမ်းမီ "Link to task" တွင် Task တစ်ခု ရွေးချယ်ပြီး ချိတ်ဆက်နိုင်ပါသည်။', 'Note ကတ်ပေါ်ရှိ Task badge ကို နှိပ်ပါက Tasks သို့ ပြန်သွားပေးပါသည်။'],
  },
  {
    id: 'draw',
    icon: PenTool,
    enTitle: 'Draw Canvas',
    myTitle: 'ပုံဆွဲခွက်',
    enDesc: 'Sketch quick diagrams, mind maps, or math derivations right inside StudyOS.',
    myDesc: 'ပုံကြမ်းများ၊ သင်္ချာပုစ္ဆာများနှင့် Mind Map များကို StudyOS အတွင်းမှာပင် လွယ်ကူစွာ ဆွဲနိုင်ပါသည်။',
    enTips: ['Great for visual learning and quick brainstorming.'],
    myTips: ['အမြင်အာရုံဖြင့် လေ့လာခြင်းနှင့် အမြန် မှတ်စုထုတ်ရန် အလွန်အသုံးဝင်ပါသည်။'],
  },
  {
    id: 'pomodoro',
    icon: Timer,
    enTitle: 'Pomodoro',
    myTitle: 'ပိုမိုဒိုရို',
    enDesc: 'Focus in timed sprints with short and long breaks, sound chimes, desktop alerts, and a floating pop-up timer.',
    myDesc: 'အာရုံစိုက်ချိန်နှင့် အနားယူချိန်များဖြင့် လေ့လာနိုင်ပြီး အချိန်ပြည့်ပါက အသံနှင့် Notification ပေးပါသည်။',
    enTips: ['Customize durations in Settings → Study Preferences.', 'Switch tabs anytime—the floating circle pop-up keeps your countdown visible.'],
    myTips: ['Settings → Study Preferences တွင် မိနစ်များကို စိတ်ကြိုက် ပြောင်းလဲနိုင်ပါသည်။', 'အခြား Tab သို့ ပြောင်းသွားလည်း ညာဘက်အပေါ်တွင် Floating Timer ပေါ်နေပါမည်။'],
  },
  {
    id: 'stopwatch',
    icon: Clock,
    enTitle: 'Stopwatch',
    myTitle: 'အချိန်မှတ်နာရီ',
    enDesc: 'Track open-ended study sessions with lap recording.',
    myDesc: 'အချိန်ကန့်သတ်မထားဘဲ လေ့လာချိန်ကို Lap များနှင့်တကွ မှတ်တမ်းတင်နိုင်ပါသည်။',
    enTips: ['Use Lap to mark each completed problem or chapter.'],
    myTips: ['ပုစ္ဆာတစ်ပုဒ် သို့မဟုတ် အခန်းတစ်ခန်း ပြီးတိုင်း Lap နှိပ်၍ မှတ်သားနိုင်ပါသည်။'],
  },
  {
    id: 'timer',
    icon: Flame,
    enTitle: 'Timer',
    myTitle: 'အချိန်သတ်မှတ်နာရီ',
    enDesc: 'Simple countdown timer with quick presets, completion sound, and a floating emerald pop-up.',
    myDesc: 'ရိုးရှင်းသော Countdown Timer ဖြစ်ပြီး အချိန်ပြည့်ပါက အသံမြည်ကာ Floating Timer ဖြင့်လည်း ပြသပေးပါသည်။',
    enTips: ['Pick a preset (5m–60m) and press Start Timer.'],
    myTips: ['၅ မိနစ်မှ ၆၀ မိနစ်အတွင်း ရွေးချယ်ပြီး Start Timer ကို နှိပ်ပါ။'],
  },
  {
    id: 'calendar',
    icon: Calendar,
    enTitle: 'Calendar',
    myTitle: 'ပြက္ခဒိန်',
    enDesc: 'Month grid overview for exams, assignments, events, and study dates.',
    myDesc: 'စာမေးပွဲများ၊ အိမ်စာနောက်ဆုံးရက်များနှင့် ပွဲများကို လအလိုက် ကြည့်ရှုနိုင်ပါသည်။',
    enTips: ['Clicking the top-right exam badge jumps straight to that exam date in Calendar.'],
    myTips: ['ညာဘက်အပေါ်ရှိ Exam badge ကို နှိပ်ပါက Calendar ထဲရှိ စာမေးပွဲရက်ကို တိုက်ရိုက် ပြပေးပါသည်။'],
  },
  {
    id: 'flashcards',
    icon: Layers,
    enTitle: 'Flashcards',
    myTitle: 'Flashcards (မှတ်ဉာဏ်ကတ်)',
    enDesc: 'Create decks, add/edit/delete front-and-back cards, flip to study, shuffle, and rate Easy / Medium / Hard.',
    myDesc: 'Deck များ ဖန်တီးခြင်း၊ အမေး/အဖြေ ကတ်များ ထည့်ခြင်း၊ လှန်ကြည့်ခြင်း၊ Shuffle လုပ်ခြင်းနှင့် Easy / Medium / Hard အဆင့်သတ်မှတ်ခြင်းတို့ လုပ်နိုင်ပါသည်။',
    enTips: ['All flashcards are saved locally under studyOS:{userId}:flashcards.'],
    myTips: ['Flashcard အားလုံးကို browser localStorage ထဲတွင် လုံခြုံစွာ သိမ်းဆည်းထားပါသည်။'],
  },
  {
    id: 'exams',
    icon: Clock,
    enTitle: 'Exam Counter',
    myTitle: 'စာမေးပွဲ ရေတွက်',
    enDesc: 'Track days remaining until each exam with clean calendar tear-off cards and a custom date picker.',
    myDesc: 'စာမေးပွဲတစ်ခုချင်းစီအတွက် ကျန်ရှိသော ရက်များကို ရှင်းလင်းသော ကတ်ဒီဇိုင်းဖြင့် ရေတွက်ပြသပေးပါသည်။',
    enTips: ['You can type dates manually (YYYY-MM-DD) or pick from the calendar popup.'],
    myTips: ['ရက်စွဲကို YYYY-MM-DD အတိုင်း ကိုယ်တိုင် ရိုက်ထည့်နိုင်သလို ပြက္ခဒိန်မှလည်း ရွေးချယ်နိုင်ပါသည်။'],
  },
  {
    id: 'analytics',
    icon: BarChart3,
    enTitle: 'Analytics',
    myTitle: 'စာရင်းအင်း',
    enDesc: 'Visualize your weekly study minutes and completed tasks.',
    myDesc: 'အပတ်စဉ် လေ့လာချိန်နှင့် ပြီးဆုံးသော လုပ်ဆောင်ရန်များကို ဂရပ်ဖြင့် ကြည့်ရှုနိုင်ပါသည်။',
    enTips: ['Hover over any bar to inspect your daily study minutes.'],
    myTips: ['Bar ပေါ်သို့ mouse တင်ကြည့်ပါက ထိုနေ့၏ လေ့လာချိန်ကို အသေးစိတ် ပြသပေးပါသည်။'],
  },
  {
    id: 'achievements',
    icon: Award,
    enTitle: 'Achievements',
    myTitle: 'အောင်မြင်မှုများ',
    enDesc: 'Earn badges automatically as you complete focus sessions, tasks, notes, and schedule exams.',
    myDesc: 'လေ့လာမှု၊ Tasks၊ Notes နှင့် စာမေးပွဲများ မှတ်တမ်းတင်လာသည်နှင့်အမျှ ဆုတံဆိပ်များ အလိုအလျောက် ရရှိပါမည်။',
    enTips: ['All unlocked badges and earned dates are stored locally in your browser.'],
    myTips: ['ရရှိပြီးသော ဆုတံဆိပ်အားလုံးကို browser ထဲတွင်သာ သိမ်းဆည်းထားပါသည်။'],
  },
  {
    id: 'settings',
    icon: Settings,
    enTitle: 'Settings',
    myTitle: 'ဆက်တင်များ',
    enDesc: 'Customize light/dark theme, accent color, font size, Pomodoro durations, dashboard widgets, and accessibility.',
    myDesc: 'အလင်း/အမှောင် Theme၊ အရောင်၊ စာလုံးအရွယ်အစား၊ Pomodoro မိနစ်များနှင့် Accessibility ဆက်တင်များကို စိတ်ကြိုက် ပြင်ဆင်နိုင်ပါသည်။',
    enTips: ['All changes apply immediately and persist in localStorage.'],
    myTips: ['ပြောင်းလဲမှုအားလုံးသည် ချက်ချင်း အကျိုးသက်ရောက်ပြီး browser ထဲတွင် သိမ်းဆည်းထားပါသည်။'],
  },
];

export function UserGuideView() {
  const language = useLanguageStore((s) => s.language);
  const { setSection } = useStudyStore();
  const isMy = language === 'my';

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          {isMy ? 'StudyOS အသုံးပြုနည်း လမ်းညွှန်' : 'StudyOS User Guide'}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {isMy
            ? 'StudyOS သည် အချက်အလက်အားလုံးကို သင့် Browser localStorage ထဲတွင်သာ သိမ်းဆည်းထားသော အခမဲ့ လေ့လာရေး ပလက်ဖောင်း ဖြစ်ပါသည်။ အပေါ်ညာဘက်ရှိ EN / မြန်မာ ခလုတ်ဖြင့် ဘာသာစကား ပြောင်းလဲနိုင်ပါသည်။'
            : 'StudyOS stores all of your data locally in your browser (localStorage) — no account or database required. Use the EN / မြန်မာ button in the top bar to switch languages anytime.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {GUIDE_ITEMS.map((item) => {
          const Icon = item.icon;
          const title = isMy ? item.myTitle : item.enTitle;
          const desc = isMy ? item.myDesc : item.enDesc;
          const tips = isMy ? item.myTips : item.enTips;
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="mb-2 flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
                </div>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{desc}</p>
                <ul className="mt-3 list-inside list-disc space-y-1 text-xs text-slate-500 dark:text-slate-400">
                  {tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
              <button
                onClick={() => setSection(item.id)}
                className="mt-4 self-start text-xs font-medium text-blue-500 hover:underline"
              >
                {isMy ? `${item.myTitle} သို့ သွားရန် →` : `Open ${item.enTitle} →`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
