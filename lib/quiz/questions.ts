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
  item(1, "red", "positive", "发现一件事情可能有改进空间，但还没有人提出行动，我通常会：", [
    "忍不住先起个头，把自己的想法推着往前走一步",
    "提一句想法，看有没有人愿意一起顺势弄一弄",
    "既然还能照常运转，还是稳定观察一段时间更稳妥",
  ]),
  item(2, "green", "positive", "与别人交流时，对方表达得不太直接，我通常会：", [
    "顺着对方的神态、语气和处境，去接住没明说的话",
    "大致猜到一点，但还是会顺口确认一下免得误会",
    "有话直说最省心，习惯按字面意思来",
  ]),
  item(3, "blue", "positive", "遇到一个自己从未见过的奇怪现象，我通常会：", [
    "产生浓厚兴趣，搞清楚它到底是怎么形成的",
    "查一查，心里有个大概的把握足矣",
    "知道有这么回事就够了，不会花时间去深究背后的原理",
  ]),
  item(4, "red", "reverse", "发现自己的生活方式不太符合预期时，我通常会：", [
    "顺其自然，暂时先照旧过着，等哪天自然想变了再说",
    "动一动念头调一下，但很容易过阵子又回到老习惯",
    "定个新规矩，决心并且能够把日子往想要的方向带",
  ]),
  item(5, "green", "reverse", "和一个关系不错的人发生意见分歧时，我通常会：", [
    "把自己的想法说透，各抒己见、互不强求，或试图说服对方",
    "听听对方怎么想，再根据利害判断自己要不要让一步",
    "先去琢磨对方为什么这么在意，再找两人都舒服的折中点",
  ]),
  item(6, "blue", "reverse", "使用一个功能复杂的新软件时，我通常会：", [
    "一般不会主动研究用不上的功能",
    "考虑自己未来可能需要的功能，提前大概看看教程",
    "在使用的过程中，细心留意每一个功能的原理和用法",
  ]),
  item(7, "red", "positive", "原本计划做的事情突然遇到阻碍，我通常会：", [
    "尽快尝试新角度接着往前，不让事情停摆",
    "先停下来看看，等问题明朗一些再尝试",
    "顺势先放一放，也许这说明我和这事没缘分",
  ]),
  item(8, "green", "positive", "朋友向我讲述一件对他很重要的事情时，我通常会：", [
    "重视并体会他此刻的情绪起伏，考虑顺着他的状态回应",
    "听完整件事，再结合自己的经历给点实在建议",
    "先不管情绪，重点放在事情本身，给出我的判断",
  ]),
  item(9, "blue", "positive", "看到一个自己感兴趣、但存在争议的观点时，我通常会：", [
    "去抠它的前提假设和推理过程，看逻辑能不能立住",
    "两边的说法都看一看，了解各自站在什么立场上",
    "不参与任何争议，不轻易改变我的观点和已有印象",
  ]),
  item(10, "red", "reverse", "自己设定的目标迟迟没有进展时，我通常会：", [
    "也许现在是应该停下放松，没动力就先不做",
    "琢磨一下是不是目标定得不合适，尝试换个更简单目标试试",
    "主动找新的切入点，换个法子继续往下推",
  ]),
  item(11, "green", "reverse", "几个人需要共同做一个决定时，我通常会：", [
    "凑在一起就会有这种麻烦，要么听我的、要么弃权",
    "听完大家的想法，再给出自己的建议，求同存异",
    "尽量兼顾到每个人的顾虑，主动给出大家都能接受的更好的方案",
  ]),
  item(12, "blue", "reverse", "面对一个自己不熟悉的问题时，我通常会：", [
    "靠过往经验判断，先解决眼下问题",
    "找点现成资料参考一下，辅助自己做判断",
    "深思熟虑，比较不同解释，弄清楚哪些因素真正影响结果",
  ]),
  item(13, "red", "positive", "突然发现一个可能改善现状的机会，我通常会：", [
    "自己先伸手试一试，哪怕先迈出半步也想看看结果",
    "先打听清楚来龙去脉，觉得合适再跟进",
    "我不适应太突然的改变，这种机会总是被忽略了",
  ]),
  item(14, "green", "positive", "和亲近的人一起经历一件重要的事情后，我通常会：", [
    "很在意对方心里怎么想，也愿意一起聊聊彼此的感受",
    "简单说一说自己的感受，至于对方怎么想是对方的自由",
    "更重视自己的感受，可能不会主动探问对方的体会",
  ]),
  item(15, "blue", "positive", "对一件事情已经有了初步解释，但仍有一些疑问时，我通常会：", [
    "顺着留下的线头继续往下查，想要把逻辑闭环补齐",
    "不慌，先把这几个问号记在心里，以后碰巧看到了再说",
    "现有的解释已经能自圆其说了，没必要再花精力深究",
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
