import type { RelationKind } from "@/lib/persona/narrative/analyzeRelation";

/**
 * Ten review cases for phase 1. Not a catalog of 1331 results.
 * Scores stay on the existing 0–100 step-10 grid.
 */

export type ReviewCase = {
  id: string;
  redScore: number;
  greenScore: number;
  blueScore: number;
  expectedKind: RelationKind;
  why: string;
};

export const NARRATIVE_REVIEW_CASES: readonly ReviewCase[] = [
  {
    id: "100-100-100",
    redScore: 100,
    greenScore: 100,
    blueScore: 100,
    expectedKind: "reinforce",
    why: "三条都到顶，行动、关系和追问互相催促。",
  },
  {
    id: "90-80-40",
    redScore: 90,
    greenScore: 80,
    blueScore: 40,
    expectedKind: "reinforce",
    why: "行动和关系都高而且接近，追问只补到够用。",
  },
  {
    id: "100-10-100",
    redScore: 100,
    greenScore: 10,
    blueScore: 100,
    expectedKind: "reinforce",
    why: "行动和追问绑在一起，关系被拉开，强化和制衡同时在。",
  },
  {
    id: "10-100-100",
    redScore: 10,
    greenScore: 100,
    blueScore: 100,
    expectedKind: "reinforce",
    why: "关系和追问绑在一起，行动退到很后。",
  },
  {
    id: "80-50-20",
    redScore: 80,
    greenScore: 50,
    blueScore: 20,
    expectedKind: "tension",
    why: "行动要先试，追问只在必要时才补，中间的关系抹不平这道缝。",
  },
  {
    id: "70-50-40",
    redScore: 70,
    greenScore: 50,
    blueScore: 40,
    expectedKind: "complement",
    why: "没有独占，也没有一对顶牛，三样本事先后接手。",
  },
  {
    id: "90-60-50",
    redScore: 90,
    greenScore: 60,
    blueScore: 50,
    expectedKind: "primacy",
    why: "行动明显领先，关系和追问只跟着这个速度。",
  },
  {
    id: "30-90-20",
    redScore: 30,
    greenScore: 90,
    blueScore: 20,
    expectedKind: "primacy",
    why: "关系明显领先，动作和解释都排在后面。",
  },
  {
    id: "50-50-50",
    redScore: 50,
    greenScore: 50,
    blueScore: 50,
    expectedKind: "balance",
    why: "三条同分，没有主导。",
  },
  {
    id: "70-70-70",
    redScore: 70,
    greenScore: 70,
    blueScore: 70,
    expectedKind: "balance",
    why: "三条都偏高但差距为零，也还没到满格，仍是均衡而不是单一主导。",
  },
];
