import type { Direction, Question, QuestionOption } from "@/types/quiz";

export const QUESTIONS_PER_PAGE = 1;
export const QUESTION_COUNT = 15;
export const PAGE_COUNT = QUESTION_COUNT / QUESTIONS_PER_PAGE;
export const DIMENSION_QUESTION_COUNT = 5;

/**
 * Formal V2 bank: 15 items, 5 rounds of R→G→B.
 * Per dimension: 3 positive + 2 reverse.
 *
 * Scoring reads only `id`, `dimension`, `direction`, and option labels A/B/C.
 * Replace stems/options here without touching scoring or color code.
 *
 * Red +: 1,7,13  Red -: 4,10
 * Green +: 2,8,14  Green -: 5,11
 * Blue +: 3,9,15  Blue -: 6,12
 */
export const QUESTIONS: readonly Question[] = [
  item(1, "red", "positive", "发现一件事情有改进空间，但还没有人提出行动，我通常会：", [
    "主动提出想法，并尝试推动改变",
    "先和别人讨论，看看是否值得改变",
    "觉得现状也能接受，不太会主动介入",
  ]),
  item(2, "green", "positive", "与别人交流时，对方表达得不太直接，我通常会：", [
    "留意语气和上下文，尝试理解对方没有明说的意思",
    "先按照对方说出的内容理解，有疑问再确认",
    "更关注明确表达出来的信息，不太揣测言外之意",
  ]),
  item(3, "blue", "positive", "遇到一个自己从未见过的奇怪现象，我通常会：", [
    "想弄清楚它背后的原因和形成机制",
    "找一些相关解释，了解大概情况",
    "知道现象本身就够了，不太追究原因",
  ]),
  item(4, "red", "reverse", "发现自己的生活方式不太符合预期时，我通常会：", [
    "暂时维持原样，改变的念头很少变成行动",
    "偶尔尝试调整，但不太容易持续",
    "主动制定调整方案，并逐步付诸实践",
  ]),
  item(5, "green", "reverse", "和一个关系不错的人发生意见分歧时，我通常会：", [
    "说清自己的看法，之后各自保留意见",
    "听听对方的理由，再决定是否调整自己的看法",
    "尝试理解对方真正介意的地方，再寻找沟通空间",
  ]),
  item(6, "blue", "reverse", "使用一个功能复杂的新软件时，我通常会：", [
    "只要基本功能能用，就不再研究其他部分",
    "遇到不懂的地方，再查找相关说明",
    "想了解各项功能之间的关系和整体运行逻辑",
  ]),
  item(7, "red", "positive", "原本计划做的事情突然遇到阻碍，我通常会：", [
    "尽快寻找替代方案，继续推进",
    "先观察情况，等问题明朗一些再决定",
    "暂时搁置，等条件重新合适时再继续",
  ]),
  item(8, "green", "positive", "朋友向我讲述一件对他很重要的事情时，我通常会：", [
    "会关注他真正想表达的感受，并根据他的需要回应",
    "认真听他说完，适当表达自己的看法",
    "主要关注事情本身，不太深入讨论情绪和感受",
  ]),
  item(9, "blue", "positive", "看到一个自己感兴趣、但存在争议的观点时，我通常会：", [
    "研究它的论据、前提和推导过程",
    "了解支持和反对双方的主要理由",
    "根据已有印象形成判断，不太继续研究",
  ]),
  item(10, "red", "reverse", "自己设定的目标迟迟没有进展时，我通常会：", [
    "容易失去推进的动力，慢慢放到一边",
    "重新考虑目标，偶尔调整一下行动方式",
    "主动寻找新的突破口，继续尝试",
  ]),
  item(11, "green", "reverse", "几个人需要共同做一个决定时，我通常会：", [
    "更希望各自决定自己的事情，没必要反复协调",
    "听取其他人的意见，再表达自己的选择",
    "关注每个人在意的地方，尽量形成共同决定",
  ]),
  item(12, "blue", "reverse", "面对一个自己不熟悉的问题时，我通常会：", [
    "先凭经验判断，能解决就不再深入研究",
    "查找一些相关信息，帮助自己判断",
    "比较不同解释，弄清楚哪些因素真正影响结果",
  ]),
  item(13, "red", "positive", "突然发现一个可能改善现状的机会，我通常会：", [
    "主动尝试，争取把机会转化为实际结果",
    "先了解具体情况，再决定是否参与",
    "觉得机会不错，但通常不会主动采取行动",
  ]),
  item(14, "green", "positive", "和亲近的人一起经历一件重要的事情后，我通常会：", [
    "留意对方的感受，也愿意交流彼此的体验",
    "愿意分享自己的感受，但不一定深入交流",
    "更关注自己对这件事的感受，较少主动了解对方的体验",
  ]),
  item(15, "blue", "positive", "对一件事情已经有了初步解释，但仍有一些疑问时，我通常会：", [
    "继续寻找线索，尝试补全整个解释",
    "暂时保留疑问，等以后有机会再了解",
    "现有解释能够接受，就不再花时间研究",
  ]),
] as const;

assertQuestionBank(QUESTIONS);

export function isReverse(question: Pick<Question, "direction">): boolean {
  return question.direction === "reverse";
}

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

function options(a: string, b: string, c: string): QuestionOption[] {
  return [
    { label: "A", text: a },
    { label: "B", text: b },
    { label: "C", text: c },
  ];
}

function item(
  id: number,
  dimension: Question["dimension"],
  direction: Direction,
  question: string,
  texts: readonly [string, string, string],
): Question {
  return {
    id: String(id),
    dimension,
    direction,
    question,
    options: options(texts[0], texts[1], texts[2]),
  };
}

function assertQuestionBank(questions: readonly Question[]): void {
  if (questions.length !== QUESTION_COUNT) {
    throw new Error(`Expected ${QUESTION_COUNT} questions.`);
  }

  const counts = { red: 0, green: 0, blue: 0 };
  const reverseCounts = { red: 0, green: 0, blue: 0 };
  let previous: Question["dimension"] | null = null;

  for (const question of questions) {
    counts[question.dimension] += 1;
    if (question.direction === "reverse") {
      reverseCounts[question.dimension] += 1;
    }
    if (previous === question.dimension) {
      throw new Error(`Consecutive ${question.dimension} items are not allowed.`);
    }
    previous = question.dimension;
    if (question.options.length !== 3) {
      throw new Error(`Question ${question.id} must have exactly 3 options.`);
    }
    const labels = question.options.map((option) => option.label).join("");
    if (labels !== "ABC") {
      throw new Error(`Question ${question.id} options must be A, B, C in order.`);
    }
    if (!question.question.trim()) {
      throw new Error(`Question ${question.id} is missing stem text.`);
    }
    for (const option of question.options) {
      if (!option.text.trim()) {
        throw new Error(`Question ${question.id} option ${option.label} is empty.`);
      }
    }
  }

  if (counts.red !== 5 || counts.green !== 5 || counts.blue !== 5) {
    throw new Error("Each dimension must have exactly 5 questions.");
  }
  if (
    reverseCounts.red !== 2 ||
    reverseCounts.green !== 2 ||
    reverseCounts.blue !== 2
  ) {
    throw new Error("Each dimension must have exactly 2 reverse questions.");
  }

  const expected: Record<string, { dimension: Question["dimension"]; direction: Direction }> = {
    "1": { dimension: "red", direction: "positive" },
    "2": { dimension: "green", direction: "positive" },
    "3": { dimension: "blue", direction: "positive" },
    "4": { dimension: "red", direction: "reverse" },
    "5": { dimension: "green", direction: "reverse" },
    "6": { dimension: "blue", direction: "reverse" },
    "7": { dimension: "red", direction: "positive" },
    "8": { dimension: "green", direction: "positive" },
    "9": { dimension: "blue", direction: "positive" },
    "10": { dimension: "red", direction: "reverse" },
    "11": { dimension: "green", direction: "reverse" },
    "12": { dimension: "blue", direction: "reverse" },
    "13": { dimension: "red", direction: "positive" },
    "14": { dimension: "green", direction: "positive" },
    "15": { dimension: "blue", direction: "positive" },
  };

  for (const question of questions) {
    const want = expected[question.id];
    if (!want) {
      throw new Error(`Unexpected question id ${question.id}.`);
    }
    if (question.dimension !== want.dimension || question.direction !== want.direction) {
      throw new Error(
        `Question ${question.id} mapping mismatch: expected ${want.dimension}/${want.direction}.`,
      );
    }
  }
}
