// Small, deterministic game engine shared by the TV experience and its tests.
export const GAME_CATALOG = [
  { id: "trivia", title: "تحدّي المعرفة", description: "معلومات عامة وثقافة" },
  { id: "true-false", title: "صحيح أو غلط", description: "اختبر معلوماتك بسرعة" },
  { id: "quick-math", title: "الحساب السريع", description: "عمليات حسابية قصيرة" }
];

const QUESTIONS = {
  trivia: [
    { q: "شنوّة أكبر كوكب في المجموعة الشمسية؟", a: ["الأرض", "المشتري", "المريخ", "الزهرة"], correct: 1, fact: "المشتري هو أكبر كواكب المجموعة الشمسية." },
    { q: "قدّاش عدد قارات العالم؟", a: ["5", "6", "7", "8"], correct: 2, fact: "التقسيم الشائع يعتمد سبع قارات." },
    { q: "شنوّة الغاز اللي تمتصّه النباتات في عملية التركيب الضوئي؟", a: ["الأكسجين", "النيتروجين", "ثاني أكسيد الكربون", "الهيدروجين"], correct: 2, fact: "النباتات تستعمل ثاني أكسيد الكربون مع الماء والضوء." },
    { q: "شنوّة عاصمة اليابان؟", a: ["سيول", "طوكيو", "بكين", "بانكوك"], correct: 1, fact: "طوكيو هي عاصمة اليابان." },
    { q: "قدّاش عدد أضلاع الشكل السداسي؟", a: ["5", "6", "7", "8"], correct: 1, fact: "الشكل السداسي عنده ستة أضلاع." }
  ],
  "true-false": [
    { q: "الشمس نجم.", a: ["صحيح", "غلط"], correct: 0, fact: "الشمس نجم يقع في مركز مجموعتنا الشمسية." },
    { q: "عدد أيام الأسبوع ثمانية.", a: ["صحيح", "غلط"], correct: 1, fact: "الأسبوع فيه سبعة أيام." },
    { q: "الماء يتجمّد عند صفر درجة مئوية في الظروف العادية.", a: ["صحيح", "غلط"], correct: 0, fact: "درجة تجمّد الماء النقي تقارب صفر مئوية." },
    { q: "القمر يضيء من ذاته.", a: ["صحيح", "غلط"], correct: 1, fact: "القمر يعكس ضوء الشمس." },
    { q: "المحيط الهادئ أكبر محيطات الأرض.", a: ["صحيح", "غلط"], correct: 0, fact: "المحيط الهادئ هو الأكبر مساحة." }
  ],
  "quick-math": [
    { q: "قدّاش تساوي 7 + 8 ؟", a: ["13", "14", "15", "16"], correct: 2, fact: "7 + 8 = 15." },
    { q: "قدّاش تساوي 9 × 3 ؟", a: ["18", "21", "27", "36"], correct: 2, fact: "9 × 3 = 27." },
    { q: "قدّاش تساوي 40 − 16 ؟", a: ["22", "24", "26", "28"], correct: 1, fact: "40 − 16 = 24." },
    { q: "قدّاش تساوي 36 ÷ 6 ؟", a: ["5", "6", "7", "8"], correct: 1, fact: "36 ÷ 6 = 6." },
    { q: "قدّاش تساوي 12 + 13 ؟", a: ["23", "24", "25", "26"], correct: 2, fact: "12 + 13 = 25." }
  ]
};

export function createGameState(gameId) {
  const questions = QUESTIONS[gameId];
  if (!questions) throw new Error("Unknown game");
  return { gameId, questions, index: 0, selected: 0, answered: false, score: 0, lastCorrect: false };
}

export function moveGameSelection(state, action) {
  if (!state || state.answered || state.index >= state.questions.length) return state?.selected ?? 0;
  const count = state.questions[state.index].a.length;
  if (count === 2) {
    if (action === "left" || action === "up") return 0;
    if (action === "right" || action === "down") return 1;
    return state.selected;
  }
  const row = Math.floor(state.selected / 2);
  const column = state.selected % 2;
  if (action === "left") return column ? state.selected - 1 : state.selected;
  if (action === "right") return column === 0 ? state.selected + 1 : state.selected;
  if (action === "up") return row ? state.selected - 2 : state.selected;
  if (action === "down") return row === 0 && state.selected + 2 < count ? state.selected + 2 : state.selected;
  return state.selected;
}

export function answerGameQuestion(state) {
  if (!state || state.answered || state.index >= state.questions.length) return state;
  const question = state.questions[state.index];
  const lastCorrect = state.selected === question.correct;
  return { ...state, answered: true, lastCorrect, score: state.score + (lastCorrect ? 1 : 0) };
}

export function advanceGame(state) {
  if (!state || !state.answered || state.index >= state.questions.length) return state;
  return { ...state, index: state.index + 1, selected: 0, answered: false, lastCorrect: false };
}
