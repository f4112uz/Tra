import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import {
  c,
  display,
  OFFER,
  outExpo,
  pop,
  sans,
  lit,
  set,
  SITE,
  T,
  useTall,
} from "../theme";
import {
  Agent,
  blink,
  hop,
  KBlock,
  landing,
  ramp,
  Set3D,
  type V3,
} from "../toys/kit";

/** Logo, offer, address. Ten agents, because ten is what you get for free. */
export const End: React.FC<{ t: number }> = ({ t }) => {
  const s = T.scenes.end[0];
  const tall = useTall();
  const { width, height } = useVideoConfig();
  const fov = tall ? 30 : 26;
  const eye: V3 = tall ? [0, 6.2, 28] : [0, 4, 22];
  // Eye level is straight ahead, so a screen position maps to a flat plane.
  const plane = (px: number, py: number, z: number): V3 => {
    const u = (2 * Math.tan((fov * Math.PI) / 360) * (eye[2] - z)) / height;
    return [(px - width / 2) * u, eye[1] - (py - height / 2) * u, z];
  };
  const unit = (2 * Math.tan((fov * Math.PI) / 360) * eye[2]) / height;
  const kSize = (tall ? 300 : 214) * unit;
  const kAt = tall ? plane(540, 400, 0) : plane(552, 218, 0);
  const l = landing(t, s + 0.02, 8, 0.24);
  const spin = ramp(t, s + 0.1, 0.8, -0.9, 0.14, outExpo);
  const word = (at: number) => ramp(t, at, 0.34, 0, 1, pop);
  const free = T.vo["9"].words[1][1] as number;
  const line = (k: number, by = 60): React.CSSProperties => ({
    opacity: k > 0 ? 1 : 0,
    translate: `0px ${(1 - k) * by}px`,
    scale: String(0.7 + 0.3 * k),
  });
  const pill = word(free + 0.55);
  return (
    <AbsoluteFill
      style={{
        background: lit(set.end, 0.14),
        color: c.white,
        fontFamily: display,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: tall ? 555 : 88,
          left: tall ? 0 : 684,
          right: tall ? 0 : undefined,
          textAlign: "center",
          fontWeight: 900,
          fontSize: tall ? 270 : 256,
          lineHeight: 1,
          letterSpacing: "-0.035em",
        }}
      >
        {"Koveno".split("").map((ch, i) => {
          const k = word(s + 0.06 + i * 0.035);
          return (
            <span key={i} style={{ display: "inline-block", ...line(k, 130) }}>
              {ch}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: tall ? 872 : 384,
          textAlign: "center",
          fontWeight: 800,
          fontSize: tall ? 118 : 112,
          lineHeight: 1,
          letterSpacing: "-0.025em",
          ...line(word(free - 0.1)),
        }}
      >
        {tall
          ? OFFER.replace("up to", "up to\n")
              .split("\n")
              .map((x) => <div key={x}>{x}</div>)
          : OFFER}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: tall ? 1160 : 548,
          display: "flex",
          justifyContent: "center",
          ...line(pill),
        }}
      >
        <div
          style={{
            background: c.white,
            color: c.ink,
            borderRadius: 999,
            padding: tall ? "30px 62px 34px" : "24px 58px 28px",
            fontWeight: 800,
            fontSize: tall ? 78 : 72,
            lineHeight: 1,
            letterSpacing: "-0.015em",
            boxShadow: "0 14px 0 rgba(4,60,28,.35)",
          }}
        >
          {SITE}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: tall ? 1330 : 702,
          textAlign: "center",
          fontFamily: sans,
          fontWeight: 600,
          fontSize: tall ? 42 : 34,
          opacity: ramp(t, free + 0.8, 0.3, 0, 0.92),
        }}
      >
        No credit card needed
      </div>
      <Set3D
        eye={eye}
        look={[0, eye[1], 0]}
        fov={fov}
        sun={[-6, 14, 12]}
        reach={tall ? 7 : 9}
        shade="#02290f"
        shadeOpacity={0.3}
      >
        <group
          position={[kAt[0], kAt[1] + l.y * 0.8 + 0.05 * Math.sin(t * 2.4), 0]}
          rotation={[0, spin, -0.06]}
          scale={[1 + 0.1 * l.squash, 1 - 0.12 * l.squash, 1]}
        >
          <KBlock
            size={kSize}
            color={c.white}
            stroke={c.green}
            accent="#5fd08a"
            cast={false}
          />
        </group>
        {Array.from({ length: 10 }, (_, i) => {
          const up = s + 0.24 + i * 0.045;
          const a = ramp(t, up, 0.32, 0, 1, pop);
          const count = free + 0.55 + i * 0.05;
          const x = tall
            ? ((i % 5) - 2) * 1.42 + (i < 5 ? -0.32 : 0.32)
            : (i - 4.5) * 1.62;
          const z = tall ? (i < 5 ? 0.4 : 2.4) : 1.2;
          return a > 0 ? (
            <Agent
              key={i}
              position={[x, 0, z]}
              lift={
                0.8 * hop(t, up + 0.05, 0.34) +
                hop(t, count, 0.36) * 0.9 +
                hop(t, count + 0.75, 0.32) * 0.45
              }
              scale={Math.max(0.001, a) * (tall ? 0.86 : 1)}
              rotation={[0, 0.16 * Math.sin(t * 2 + i), 0]}
              color={[c.yellow, c.sky, c.coral, c.white, c.grape][i % 5]}
              eyes={blink(t, i)}
            />
          ) : null;
        })}
      </Set3D>
    </AbsoluteFill>
  );
};
