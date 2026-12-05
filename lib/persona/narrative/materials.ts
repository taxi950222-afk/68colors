/**
 * Phase-1 dimension materials.
 * 3 dimensions × 11 score levels. Phrases are clauses, not finished paragraphs.
 * Live result copy still comes from composePersona until this pass is accepted.
 */

export const SCORE_LEVELS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const;

export type ScoreLevel = (typeof SCORE_LEVELS)[number];

export type DimKey = "agency" | "relatedness" | "inquiry";

export type LevelMaterial = {
  /** 核心倾向 */
  tendency: string;
  /** 行为表现。可接在「你」后面 */
  behavior: string;
  /** 内在需求 */
  need: string;
  /** 优势表现 */
  strength: string;
  /** 过度或过弱时的代价，不是缺陷诊断 */
  limit: string;
};

export const DIMENSION_MATERIALS: Record<DimKey, Record<ScoreLevel, LevelMaterial>> = {
  agency: {
    0: {
      tendency: "很少主动把一件事揽过来",
      behavior: "把行动留到时机足够清楚",
      need: "先确认这件事值得动手",
      strength: "不会被一时的冲动带走",
      limit: "有些时机等你看清时已经过去",
    },
    10: {
      tendency: "出手的意愿很低",
      behavior: "先看一阵，再决定要不要出手",
      need: "避免做了才发现不该做",
      strength: "少在错的方向上投入",
      limit: "你看太久的时候，事情会停在原地",
    },
    20: {
      tendency: "只在必要处推动",
      behavior: "只有必要时才推动改变",
      need: "把力气用在躲不开的地方",
      strength: "不轻易把局面搅乱",
      limit: "可做可不做的事，你多半会放下",
    },
    30: {
      tendency: "能动手，但很少第一个动",
      behavior: "让环境和别人先启动",
      need: "有人先把方向露出来",
      strength: "跟得上已经开始的事",
      limit: "没人先动时，你会一起停着",
    },
    40: {
      tendency: "挑要紧的时候才介入",
      behavior: "挑真正要紧的时候才插手",
      need: "平时把节奏维持住",
      strength: "出手时通常踩在点上",
      limit: "动手之前的那段铺垫，你参与得少",
    },
    50: {
      tendency: "做和等大致相当",
      behavior: "按眼下的情况在做和等之间切换",
      need: "既不想冒进，也不想干等",
      strength: "能跟着场面调整速度",
      limit: "旁边的人有时看不清你下一回会快还是会停",
    },
    60: {
      tendency: "比较常自己把事往前推",
      behavior: "会主动往前推，遇到阻力就改一步再继续",
      need: "事情在自己手里往前走",
      strength: "阻力不会让你把整件事放下",
      limit: "改的次数一多，原来的目标会变淡",
    },
    70: {
      tendency: "习惯用第一步打开局面",
      behavior: "会先做起来，再用做出的结果看下一步",
      need: "靠行动看清后面的路",
      strength: "停着的事容易被你启动",
      limit: "第一步的代价，你往往事后才算清",
    },
    80: {
      tendency: "没等想法做完就介入现实",
      behavior: "会在想法还没完全成形时就拿去试",
      need: "看见自己的动作改变了眼前的事",
      strength: "能把停在纸面上的想法做成一件事",
      limit: "旁边的人可能还没准备好",
    },
    90: {
      tendency: "被挡住就想另开一条路",
      behavior: "一被挡住就换一条路继续",
      need: "不被眼前的阻碍卡住",
      strength: "僵局里你找得到替代办法",
      limit: "换得太快时，原来的问题会被你绕开",
    },
    100: {
      tendency: "默认自己先推动改变",
      behavior: "几乎总是第一个行动",
      need: "局面因你而动",
      strength: "别人还在犹豫时，事情已经被你推离原地",
      limit: "你走在前面的时候，商量往往还没发生",
    },
  },
  relatedness: {
    0: {
      tendency: "很少主动把关系做深",
      behavior: "把大部分精力留在自己的空间里",
      need: "不被来往占满",
      strength: "能独自把一件事做完",
      limit: "需要有人一起扛的时候，身边往往没有现成的人",
    },
    10: {
      tendency: "联系又少又有选择",
      behavior: "只和少数必要的人保持联系",
      need: "关系少，而且自己定得了",
      strength: "不容易被人情拖住",
      limit: "不少消息只在来往里出现，你会听不到",
    },
    20: {
      tendency: "交流停在把话说清",
      behavior: "把话说清楚，不去追对方没说出口的部分",
      need: "来往停在还能处理的范围",
      strength: "字面意思很少被你说拧",
      limit: "对方真正卡住的地方，你可能没听见",
    },
    30: {
      tendency: "能回应，但把边界放在前面",
      behavior: "会接住找上门的人，但很少把人拉进自己的事",
      need: "留下独处的部分",
      strength: "关系不会无边地铺开",
      limit: "别人可能不确定你愿不愿意更近",
    },
    40: {
      tendency: "会建立联系，深度自己挑",
      behavior: "自己挑联系谁、走到多深",
      need: "关系是选过的，不是摊开的",
      strength: "你投入的地方比较稳",
      limit: "没被你选中的人，很难进入你的决定",
    },
    50: {
      tendency: "能靠近，也能抽身",
      behavior: "在关系里保持能进能退",
      need: "进退都留有余地",
      strength: "既不会粘住，也不会突然消失",
      limit: "对方若想要一个确定的位置，会感到你忽远忽近",
    },
    60: {
      tendency: "分歧里仍想把话说下去",
      behavior: "有分歧时先找还能继续说的地方",
      need: "关系不要在冲突里断掉",
      strength: "僵着的时候你还开得了口",
      limit: "为了把对话留住，你有时会把自己的判断放轻",
    },
    70: {
      tendency: "重要的事想和人一起定",
      behavior: "先理解对方，再一起做选择",
      need: "决定不是只由你一个人落下来",
      strength: "别人比较愿意把真实想法交给你",
      limit: "人一多，决定就会变慢",
    },
    80: {
      tendency: "很在意自己在关系里的位置",
      behavior: "会停下来确认自己有没有被听进去",
      need: "在这段关系里不是可有可无的",
      strength: "你能让对方觉得自己被接住了",
      limit: "一旦感觉被排除，你的参与会明显冷下来",
    },
    90: {
      tendency: "对相处的气氛很敏感",
      behavior: "会主动维持相处里的共同感",
      need: "人与人之间不要散",
      strength: "关系要裂开时，你感觉得到",
      limit: "为了不让气氛坏掉，有些话你会咽回去",
    },
    100: {
      tendency: "默认把人和人重新连上",
      behavior: "几乎总在把分开的人重新对齐",
      need: "彼此是真的连着的",
      strength: "散掉的合作能被你接回来",
      limit: "别人只想把事做完时，你仍会停下来处理关系",
    },
  },
  inquiry: {
    0: {
      tendency: "很少追问事情如何运转",
      behavior: "更相信眼前的结果和自己做过的经验",
      need: "不必把每件事都解释通",
      strength: "判断快，不困在道理里",
      limit: "结果背后的原因，你很少再看一眼",
    },
    10: {
      tendency: "够用就不再拆",
      behavior: "觉得够用就不再往下拆",
      need: "信息停在能用的程度",
      strength: "不会为了完整而拖延",
      limit: "后来出错的地方，常常就是你当时没补的那一块",
    },
    20: {
      tendency: "解释只为眼前的事服务",
      behavior: "只在必要时才去找说明",
      need: "资料不要堆过行动",
      strength: "不会先被说明淹没",
      limit: "说明没被找来时，你就按原来的经验走",
    },
    30: {
      tendency: "能看，但不愿久留",
      behavior: "看过关键处就离开细节",
      need: "思考不要变成停留",
      strength: "能从细节里抽身",
      limit: "复杂问题的后半段，你经常没看完",
    },
    40: {
      tendency: "理解停在问题被解开",
      behavior: "把信息补到问题解决为止",
      need: "弄明白是为了把眼前的事做完",
      strength: "该查的时候你查得动",
      limit: "问题一旦解开，更深的原因你就放下了",
    },
    50: {
      tendency: "经验和推敲一起用，点到够清楚",
      behavior: "想到足够清楚就停",
      need: "清楚，但不要过清楚",
      strength: "既不靠感觉硬上，也不钻进分析里",
      limit: "你停下的那条线，有时划得偏早",
    },
    60: {
      tendency: "会比较不同说法",
      behavior: "从几种说法里把真正起作用的因素拣出来",
      need: "知道是哪一个因素在起作用",
      strength: "不容易被单一说法带走",
      limit: "比较一多，决定就会往后推",
    },
    70: {
      tendency: "先问原因和前提",
      behavior: "先把原因和前提摊开，再做判断",
      need: "判断要有依据",
      strength: "前提错了的时候，你比较能发现",
      limit: "摊开本身会花掉你本来可以动手的时间",
    },
    80: {
      tendency: "要把结构看清才肯放下",
      behavior: "把结构看清楚才肯放下",
      need: "知道各部分是怎么连起来的",
      strength: "别人含混带过的地方，你看得更细",
      limit: "结构没看完时，你会不愿意给出结论",
    },
    90: {
      tendency: "未解的部分还会被你继续推",
      behavior: "一个说法站不住就继续往下推",
      need: "不把没想通的部分留在那里",
      strength: "模糊的问题能被你往前赶",
      limit: "有些事其实可以停了，你仍会再问一轮",
    },
    100: {
      tendency: "默认把因果补全",
      behavior: "几乎总要把前因后果补全",
      need: "来龙去脉是闭合的",
      strength: "你能把一件事的前后说圆",
      limit: "没补全之前，你很难接受一个不完整的决定",
    },
  },
};

export function toScoreLevel(score: number): ScoreLevel {
  const clamped = Math.min(100, Math.max(0, Math.round(score / 10) * 10));
  return clamped as ScoreLevel;
}

export function materialFor(dimension: DimKey, score: number): LevelMaterial {
  return DIMENSION_MATERIALS[dimension][toScoreLevel(score)];
}

export function materialCount(): number {
  return SCORE_LEVELS.length * 3;
}
