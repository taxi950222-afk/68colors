import type { Question } from "@/types/quiz";

export const QUESTIONS_PER_PAGE = 1;
export const QUESTION_COUNT = 21;
export const PAGE_COUNT = QUESTION_COUNT / QUESTIONS_PER_PAGE;

/**
 * 7 red, 7 green, 7 blue. Order is R-G-B repeating so adjacent
 * items never share a dimension. Reverse items are mixed across pages.
 */
export const QUESTIONS: readonly Question[] = [
  {
    id: "q01",
    dimension: "red",
    reverse: false,
    text: "看到一件事情长期没有人推进时，你往往会主动开始做。",
  },
  {
    id: "q02",
    dimension: "green",
    reverse: false,
    text: "朋友遇到困难时，即使对方没有开口，你也容易注意到他的状态。",
  },
  {
    id: "q03",
    dimension: "blue",
    reverse: false,
    text: "面对一个陌生问题时，你通常会先收集信息，再决定怎么做。",
  },
  {
    id: "q04",
    dimension: "red",
    reverse: false,
    text: "讨论陷入停顿时，你更愿意先提出一个可以马上试的做法。",
  },
  {
    id: "q05",
    dimension: "green",
    reverse: true,
    text: "别人的情绪起伏，通常不太容易改变你当天原本的安排。",
  },
  {
    id: "q06",
    dimension: "blue",
    reverse: false,
    text: "做选择前，你会把可能的风险和备选路径想清楚。",
  },
  {
    id: "q07",
    dimension: "red",
    reverse: true,
    text: "即使事情停住了，你也更愿意等别人先动，自己很少主动接手。",
  },
  {
    id: "q08",
    dimension: "green",
    reverse: false,
    text: "团队意见不合时，你会先想办法让大家重新对齐，而不是急着强推结论。",
  },
  {
    id: "q09",
    dimension: "blue",
    reverse: true,
    text: "遇到新情况时，你通常不太愿意花时间分析，先做了再说。",
  },
  {
    id: "q10",
    dimension: "red",
    reverse: false,
    text: "面对不确定但可以尝试的机会，你更愿意先迈出一步，而不是再等一等。",
  },
  {
    id: "q11",
    dimension: "green",
    reverse: false,
    text: "你更愿意花时间维持一段关系的稳定，即使短期看不到回报。",
  },
  {
    id: "q12",
    dimension: "blue",
    reverse: false,
    text: "发现信息不完整时，你会先补齐关键细节，而不是凭感觉拍板。",
  },
  {
    id: "q13",
    dimension: "red",
    reverse: false,
    text: "当环境让你不满意时，你会尝试动手改变它，而不是先让自己适应。",
  },
  {
    id: "q14",
    dimension: "green",
    reverse: true,
    text: "你更在意把事情做完，关系里的感受可以以后再处理。",
  },
  {
    id: "q15",
    dimension: "blue",
    reverse: false,
    text: "你习惯把复杂事情拆成步骤，再按顺序推进。",
  },
  {
    id: "q16",
    dimension: "red",
    reverse: true,
    text: "你通常会把决定和行动交给更积极的人，自己跟进即可。",
  },
  {
    id: "q17",
    dimension: "green",
    reverse: false,
    text: "与人共事时，你会留意对方是否感到被包括进来。",
  },
  {
    id: "q18",
    dimension: "blue",
    reverse: true,
    text: "细节对你来说往往不是优先事项，大致方向对就可以开始。",
  },
  {
    id: "q19",
    dimension: "red",
    reverse: false,
    text: "你习惯把想法尽快变成具体行动，哪怕第一版还不完美。",
  },
  {
    id: "q20",
    dimension: "green",
    reverse: false,
    text: "冲突出现时，你倾向于先缓和气氛，再谈具体问题。",
  },
  {
    id: "q21",
    dimension: "blue",
    reverse: false,
    text: "事情过后，你会回头看哪些判断成立、哪些需要修正。",
  },
] as const;

assertQuestionBank(QUESTIONS);

export function getPageQuestions(pageIndex: number): Question[] {
  const start = pageIndex * QUESTIONS_PER_PAGE;
  return QUESTIONS.slice(start, start + QUESTIONS_PER_PAGE);
}

export function formatProgressLabel(pageIndex: number): string {
  const lastOnPage = Math.min(
    (pageIndex + 1) * QUESTIONS_PER_PAGE,
    QUESTION_COUNT,
  );
  return `${String(lastOnPage).padStart(2, "0")} / ${QUESTION_COUNT}`;
}

function assertQuestionBank(questions: readonly Question[]): void {
  if (questions.length !== QUESTION_COUNT) {
    throw new Error(`Expected ${QUESTION_COUNT} questions.`);
  }

  const counts = { red: 0, green: 0, blue: 0 };
  let previous: Question["dimension"] | null = null;

  for (const question of questions) {
    counts[question.dimension] += 1;
    if (previous === question.dimension) {
      throw new Error(`Consecutive ${question.dimension} items are not allowed.`);
    }
    previous = question.dimension;
  }

  if (counts.red !== 7 || counts.green !== 7 || counts.blue !== 7) {
    throw new Error("Each dimension must have exactly 7 questions.");
  }
}
