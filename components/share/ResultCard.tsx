import { prominentInk } from "@/lib/color/theme";
import { DIMENSION_LABELS } from "@/lib/copy/dimensions";
import type { ChromaResult } from "@/lib/result/buildResult";

type ResultCardProps = {
  result: ChromaResult;
};

export function ResultCard({ result }: ResultCardProps) {
  const { color, scores, theme, persona } = result;
  const nameInk = prominentInk(color, theme.background);

  return (
    <div
      data-result-card="true"
      style={{
        width: "100%",
        aspectRatio: "3 / 4",
        boxSizing: "border-box",
        padding: "8% 8% 7%",
        backgroundColor: theme.background,
        color: theme.text,
        fontFamily:
          '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif',
        display: "flex",
        flexDirection: "column",
      }}
    >
      <p style={{ margin: 0, fontSize: 13, color: theme.muted }}>人格色谱</p>

      <div
        style={{
          marginTop: 18,
          flex: "0 0 46%",
          borderRadius: 28,
          backgroundColor: color.hex,
          boxShadow:
            "inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -16px 28px rgba(58,46,40,0.12)",
        }}
      />

      <p style={{ margin: "22px 0 0", fontSize: 14, color: theme.muted }}>我是</p>
      <p
        style={{
          margin: "8px 0 0",
          fontFamily: 'var(--font-serif), "Songti SC", "STSong", "SimSun", serif',
          fontSize: 26,
          lineHeight: 1.25,
          fontWeight: 600,
          color: theme.text,
        }}
      >
        {persona.personaTitle}
        <span style={{ color: theme.muted }}> · </span>
        <span style={{ fontSize: 36, color: nameInk }}>{persona.exclusiveColorName}</span>
      </p>

      <p
        style={{
          marginTop: "auto",
          marginBottom: 0,
          fontSize: 12,
          letterSpacing: "0.04em",
          color: theme.muted,
        }}
      >
        {color.hex}
      </p>
      <p style={{ margin: "6px 0 0", fontSize: 12, color: theme.muted }}>
        {DIMENSION_LABELS.red} {scores.redScore}
        <span style={{ margin: "0 8px" }}>·</span>
        {DIMENSION_LABELS.green} {scores.greenScore}
        <span style={{ margin: "0 8px" }}>·</span>
        {DIMENSION_LABELS.blue} {scores.blueScore}
      </p>
    </div>
  );
}
