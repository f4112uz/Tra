import React from "react";
import { AbsoluteFill } from "remotion";
import { c, OFFER, SITE, snap, T, useTall } from "../theme";
import { Mark, ramp, Stage, useClock } from "../ui";

export const End: React.FC = () => {
  const s = T.scenes.end[0];
  const t = useClock(s);
  const tall = useTall();
  const rise = (at: number, by = 44): React.CSSProperties => ({
    opacity: ramp(t, s + at, 0.18),
    translate: `0px ${ramp(t, s + at, 0.55, by, 0)}px`,
  });
  const M = tall ? 190 : 150;
  return (
    <Stage glow={0.34} glowY="46%">
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: tall ? 120 : 0,
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: tall ? "column" : "row",
            alignItems: "center",
            gap: tall ? 30 : 34,
          }}
        >
          <Mark
            size={M}
            draw={[ramp(t, s - 0.03, 0.4, 0.7, 1, snap), 1, 1, 1]}
          />
          <div
            style={{
              fontWeight: 700,
              fontSize: tall ? 170 : 146,
              letterSpacing: "-0.05em",
              lineHeight: 1,
            }}
          >
            Koveno
          </div>
        </div>
        <div
          style={{
            ...rise(0.3),
            marginTop: tall ? 74 : 60,
            fontWeight: 600,
            fontSize: tall ? 100 : 84,
            lineHeight: 1.05,
            letterSpacing: "-0.04em",
            width: tall ? 860 : undefined,
            textWrap: "balance",
          }}
        >
          {OFFER}
        </div>
        <div
          style={{
            ...rise(0.42),
            marginTop: 22,
            fontWeight: 500,
            fontSize: tall ? 44 : 38,
            letterSpacing: "-0.015em",
            color: c.muted,
          }}
        >
          No credit card needed
        </div>
        <div style={{ ...rise(0.62), marginTop: tall ? 74 : 56 }}>
          <div
            style={{
              height: tall ? 128 : 104,
              padding: tall ? "0 58px" : "0 50px",
              borderRadius: tall ? 30 : 26,
              display: "inline-flex",
              alignItems: "center",
              fontWeight: 600,
              fontSize: tall ? 56 : 46,
              letterSpacing: "-0.025em",
              color: "#0b0c0e",
              background: "linear-gradient(180deg,#ffffff,#dfe3e1)",
              boxShadow: "0 0 90px rgba(16,185,129,.45), inset 0 1px 0 #fff",
            }}
          >
            {SITE}
          </div>
        </div>
      </AbsoluteFill>
    </Stage>
  );
};
