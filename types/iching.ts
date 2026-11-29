export type CoinValue = 2 | 3;

export type LineValue = 6 | 7 | 8 | 9;

export type YaoKind = "young-yin" | "young-yang" | "old-yin" | "old-yang";

export type CastLine = {
  value: LineValue;
  yang: boolean;
  changing: boolean;
  kind: YaoKind;
};

export type Trigram = {
  bits: number;
  name: string;
  nature: string;
};

export type Hexagram = {
  number: number;
  name: string;
  title: string;
  judgment: string;
  meaning: string;
  advice: string;
};

export type CastResult = {
  lines: CastLine[];
  primary: Hexagram;
  changed: Hexagram | null;
  changingPositions: number[];
};
