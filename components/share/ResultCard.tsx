import { DIMENSION_EN, DIMENSION_FULL } from "@/lib/copy/dimensions";
import type { ChromaResult } from "@/lib/result/buildResult";

type ResultCardProps = {
  result: ChromaResult;
};

export function ResultCard({ result }: ResultCardProps) {
  const { color, scores, theme, persona } = result;

  return (
    <div
      data-result-card="true"
      style={{
        width: "100%",
        aspectRatio: "3 / 4",
        boxSizing: "border-box",
        padding: "7%",
        backgroundColor: theme.background,
        color: theme.text,
        fontFamily:
          '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif',
        display: "flex",
        flexDirection: "column",
      }}
    >
      <p
        style={{
          margin: 0,
          fontSize: 11,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: theme.muted,
        }}
      >
        人格色谱
      </p>
      <p
        style={{
          margin: "6px 0 0",
          fontSize: 11,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          color: theme.muted,
        }}
      >
        Your Personal Color
      </p>

      <div
        style={{
          marginTop: 16,
          flex: "0 0 32%",
          borderRadius: 24,
          backgroundColor: color.hex,
        }}
      />

      <p style={{ margin: "16px 0 0", fontSize: 13, color: theme.muted }}>
        你的颜色是
      </p>
      <p
        style={{
          margin: "8px 0 0",
          fontSize: 42,
          lineHeight: 1.1,
          fontWeight: 600,
          color: color.hex,
        }}
      >
        {persona.exclusiveColorName}
      </p>
      <p style={{ margin: "10px 0 0", fontSize: 14, color: theme.muted }}>
        人格称号
        <span style={{ marginLeft: 8, color: theme.text, fontWeight: 500 }}>
          {persona.personaTitle}
        </span>
      </p>
      <p
        style={{
          margin: "12px 0 0",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
          fontSize: 18,
          letterSpacing: "0.04em",
          color: color.hex,
        }}
      >
        {color.hex}
      </p>

      <div style={{ marginTop: 14, display: "flex", gap: 16, fontSize: 13 }}>
        <span>
          {DIMENSION_FULL.red} {DIMENSION_EN.red} {scores.redScore}
        </span>
        <span>
          {DIMENSION_FULL.green} {DIMENSION_EN.green} {scores.greenScore}
        </span>
        <span>
          {DIMENSION_FULL.blue} {DIMENSION_EN.blue} {scores.blueScore}
        </span>
      </div>

      <p
        style={{
          marginTop: "auto",
          marginBottom: 0,
          fontSize: 13,
          lineHeight: 1.55,
          color: theme.muted,
        }}
      >
        {persona.charm}
      </p>
    </div>
  );
}
