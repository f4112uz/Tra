import { Audio } from "@remotion/media";
import React, { useEffect, useMemo, useState } from "react";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useDelayRender,
  useVideoConfig,
} from "remotion";
import * as THREE from "three";
import {
  c,
  display,
  fontsReady,
  glide,
  inOut,
  Key,
  linear,
  mix,
  ramp,
  sans,
  settle,
  SITE,
  T,
  track,
  unroll,
  useTall,
} from "./theme";
import { arrive, Caption } from "./type";
import { Pose, Roll, Sheet } from "./world/paper";
import {
  DISC_CM,
  DOC,
  doc,
  drawScreen,
  LETTER,
  letter,
  makeScreen,
  roll,
} from "./world/print";
import { Table, useOnce, View } from "./world/Table";
import { Bolt, Pen, Phone, PHONE } from "./world/things";

const Q = T.cue;

/** Where things lie on the table, in centimetres. One table, one take. */
const HOME = { x: 0, z: 0 };
const SHEET: Pose = { x: 56, z: -1, rot: 0 };
const SIGN = { x: SHEET.x + LETTER.sign.x, z: SHEET.z + LETTER.sign.z };
const DESK = { x: SIGN.x, z: 5.4 };

const VIEWS: Record<"wide" | "tall", { from: View; keys: Key<View>[] }> = {
  wide: {
    from: { x: -11.5, z: 0.6, dist: 60, tilt: 21, turn: -5 },
    keys: [
      {
        at: 0,
        dur: Q.letter,
        to: { x: -10.6, z: 0.3, dist: 56, tilt: 19, turn: -3 },
      },
      {
        at: Q.letter - 0.5,
        dur: 1.9,
        to: { x: 42.5, z: -0.4, dist: 77, tilt: 20, turn: 0 },
      },
      {
        at: Q.pen,
        dur: Q.strike - Q.pen + 0.1,
        to: { x: 48.6, z: 3.6, dist: 60, tilt: 25, turn: 3 },
      },
      {
        at: Q.strike + 0.4,
        dur: Q.phone - Q.strike - 0.4,
        to: { x: 48.9, z: 3.8, dist: 57, tilt: 24, turn: 2 },
      },
      {
        at: Q.phone,
        dur: 1.5,
        to: { x: 49.4, z: 5.7, dist: 43.5, tilt: 17, turn: 0 },
      },
      {
        at: Q.rolls - 0.7,
        dur: 1.7,
        to: { x: 80.6, z: 4.4, dist: 77, tilt: 15, turn: 0 },
      },
      {
        at: Q.calm - 0.2,
        dur: 1.6,
        to: { x: 49.6, z: 5.7, dist: 43, tilt: 18, turn: 2 },
      },
      {
        at: Q.docs - 0.4,
        dur: 1.7,
        to: { x: 44.6, z: 1.6, dist: 84, tilt: 17, turn: 0 },
      },
      {
        at: Q.turn - 0.3,
        dur: 1.6,
        to: { x: 47.6, z: 5.6, dist: 52, tilt: 16, turn: 0 },
      },
      {
        at: Q.end - 0.35,
        dur: 1.5,
        to: { x: DESK.x, z: DESK.z + 2.9, dist: 40, tilt: 9, turn: 0 },
      },
      {
        at: Q.end + 1.1,
        dur: T.duration - Q.end,
        to: { x: DESK.x, z: DESK.z + 2.9, dist: 38.6, tilt: 9, turn: 0 },
      },
    ],
  },
  tall: {
    from: { x: 0, z: -3.6, dist: 70, tilt: 21, turn: -5 },
    keys: [
      {
        at: 0,
        dur: Q.letter,
        to: { x: 0, z: -4, dist: 64, tilt: 19, turn: -3 },
      },
      {
        at: Q.letter - 0.5,
        dur: 1.9,
        to: { x: 56, z: -8.6, dist: 106, tilt: 17, turn: 0 },
      },
      {
        at: Q.pen,
        dur: Q.strike - Q.pen + 0.1,
        to: { x: 57, z: -7.5, dist: 95, tilt: 21, turn: 3 },
      },
      {
        at: Q.strike + 0.4,
        dur: Q.phone - Q.strike - 0.4,
        to: { x: 57.2, z: -7.4, dist: 92, tilt: 20, turn: 2 },
      },
      {
        at: Q.phone,
        dur: 1.5,
        to: { x: DESK.x, z: 1.4, dist: 57, tilt: 16, turn: 0 },
      },
      {
        at: Q.rolls - 0.7,
        dur: 1.7,
        to: { x: DESK.x, z: -16.2, dist: 93, tilt: 13, turn: 0 },
      },
      {
        at: Q.calm - 0.2,
        dur: 1.6,
        to: { x: DESK.x, z: 1, dist: 56, tilt: 17, turn: 2 },
      },
      {
        at: Q.docs - 0.4,
        dur: 1.7,
        to: { x: DESK.x, z: -6.4, dist: 97, tilt: 17, turn: 0 },
      },
      {
        at: Q.turn - 0.3,
        dur: 1.6,
        to: { x: DESK.x, z: 0.8, dist: 76, tilt: 15, turn: 0 },
      },
      {
        at: Q.end - 0.35,
        dur: 1.5,
        to: { x: DESK.x, z: DESK.z + 3, dist: 73, tilt: 9, turn: 0 },
      },
      {
        at: Q.end + 1.1,
        dur: T.duration - Q.end,
        to: { x: DESK.x, z: DESK.z + 3, dist: 70, tilt: 9, turn: 0 },
      },
    ],
  },
};

/** Month lengths and places for the two rolls: across the table, or away from us. */
const ROLLS = {
  wide: {
    month: 6,
    offer: { width: 7.6, x: DESK.x + 7.4, z: DESK.z - 6.2 },
    right: { width: 9, x: DESK.x + 7.4, z: DESK.z + 4.4 },
  },
  tall: {
    month: 3.95,
    offer: { width: 9.2, x: DESK.x - 5.1, z: DESK.z - 9.6 },
    right: { width: 9.2, x: DESK.x + 5.1, z: DESK.z - 9.6 },
  },
};

const DOCS: Record<"wide" | "tall", Pose[]> = {
  wide: [
    { x: DESK.x - 11.6, z: DESK.z - 2.6, rot: 0.13 },
    { x: DESK.x + 0.2, z: DESK.z - 9.6, rot: -0.02 },
    { x: DESK.x + 11.9, z: DESK.z - 2.2, rot: -0.12 },
  ],
  tall: [
    { x: DESK.x - 3.6, z: DESK.z - 12.3, rot: 0.1 },
    { x: DESK.x + 4.2, z: DESK.z - 8.4, rot: -0.07 },
    { x: DESK.x - 4.7, z: DESK.z - 3.2, rot: 0.05 },
  ],
};
const KINDS = ["surat", "cv", "tabungan"] as const;

const typed = (text: string, t: number, at: number, each = 0.055) =>
  text.slice(0, Math.max(0, Math.floor((t - at) / each)));

const World: React.FC<{ t: number; view: View; tall: boolean }> = ({
  t,
  view,
  tall,
}) => {
  const [screen, paper] = useOnce(() => [makeScreen(), letter()] as const);
  const R = ROLLS[tall ? "tall" : "wide"];
  const maps = useMemo(
    () => ({
      offer: roll("offer", R.offer.width, R.month, tall),
      right: roll("right", R.right.width, R.month, tall),
      docs: KINDS.map(doc),
    }),
    [R, tall],
  );

  // --- what the phone shows
  const app =
    ramp(t, Q.app, 0.45, 0, 1, linear) *
    (1 - ramp(t, Q.turn - 0.1, 0.4, 0, 1, linear));
  drawScreen(screen, {
    ping: ramp(t, Q.ping, 0.6),
    lock: 1 - ramp(t, Q.letter + 1, 0.2, 0, 1, linear),
    disc:
      t < Q.turn ? ramp(t, Q.land - 0.05, 0.7) : ramp(t, Q.turn + 0.35, 0.8),
    bolt:
      t < Q.turn
        ? t >= Q.land + 0.34
          ? 1
          : 0
        : ramp(t, Q.turn + 0.45, 0.4, 0, 1, linear),
    app,
    salary: typed("Rp10.000.000", t, Q.salary),
    years: typed("4 tahun", t, Q.years, 0.07),
    reason: ramp(t, Q.reason, 0.3, 0, 1, linear),
    press:
      ramp(t, Q.press, 0.1, 0, 1, linear) * (1 - ramp(t, Q.press + 0.12, 0.3)),
    total: ramp(t, Q.press + 0.15, 1.1, 0, 70e6),
    calm: ramp(t, Q.calm + 0.2, 0.5, 0, 1, linear),
    end: ramp(t, Q.turn - 0.1, 0.35, 0, 1, linear),
    open: ramp(t, Q.end, 1.1),
  });

  // --- the phone: buzzes, waits off to the left, then comes between you and the line
  const buzz =
    t > Q.ping && t < Q.ping + 0.55
      ? Math.sin((t - Q.ping) * 120) * 0.05 * (1 - (t - Q.ping) / 0.55)
      : 0;
  const arriving = t > Q.letter + 1.2;
  const slide = ramp(t, Q.phone, 0.95, 0, 1, glide);
  const make = ramp(t, Q.docs - 0.1, 0.5) * (1 - ramp(t, Q.doc3 + 0.45, 0.6));
  const turn = ramp(t, Q.turn, 1.15, 0, 1, inOut);
  const phone = arriving
    ? {
        x: mix(SIGN.x - 62, DESK.x, slide),
        z: mix(DESK.z + 3, DESK.z, slide),
        rot: mix(-0.16, 0, slide) + (turn * Math.PI) / 2,
        y: make * 1.3 + Math.sin(Math.PI * turn) * 2.6,
      }
    : { x: HOME.x + buzz, z: HOME.z, rot: 0.09 + buzz * 0.12, y: 0 };

  // --- the letter: pushed in from the far side, sent back the way it came
  const inn = ramp(t, Q.letter + 0.15, 1.15, 0, 1, glide);
  const off = ramp(t, Q.phone + 0.3, 0.85, 0, 1, inOut);
  const sheet: Pose = {
    x: SHEET.x + (1 - inn) * 5,
    z: mix(-52, SHEET.z, inn) - off * 62,
    rot: (1 - inn) * -0.16 + off * 0.12,
  };
  // The phone rests on it, so its edges lie down before it is drawn away.
  const press = 1 - 0.85 * ramp(t, Q.phone - 0.1, 0.45);
  const front = (t - Q.strike) * 26;
  const shock = t > Q.strike ? 1.5 * Math.exp(-(t - Q.strike) * 4.2) : 0;

  // --- the pen: lowers towards the line, and is thrown back
  const reach = ramp(t, Q.pen, Q.strike - Q.pen - 0.02, 0, 1, inOut);
  const flung = ramp(t, Q.strike + 0.02, 0.85, 0, 1, glide);
  const pen = {
    x: mix(SIGN.x + 20, SIGN.x - LETTER.sign.len / 2 + 0.5, reach) + flung * 34,
    y: mix(13, 0.34, reach) + Math.sin(Math.PI * Math.min(1, flung * 1.1)) * 6,
    z: mix(SIGN.z + 15, SIGN.z, reach) + flung * 12,
    lean: mix(0.7, 0.92, reach) + flung * 0.4,
    turn: mix(-0.35, -0.62, reach) + flung * 0.7,
  };

  // --- the line, which becomes the bolt
  const hit = t < Q.strike ? 0 : settle(t, Q.strike, 0.42);
  const rise = ramp(t, Q.phone - 0.12, 0.5, 0, 1, inOut);
  const land = ramp(t, Q.land - 0.42, 0.46, 0, 1, inOut);
  const flat = ramp(t, Q.land - 0.1, 0.34, 0, 1, linear);
  const ink = new THREE.Color("#2b2a28");
  const hot = new THREE.Color(c.hot);

  const wideReach = tall ? 34 : 40;
  return (
    <Table
      view={view}
      reach={wideReach}
      t={t}
      light={{
        x: mix(-6, 7, t / T.duration) + (tall ? T.sun.tall[0] : T.sun.wide[0]),
        z: mix(4, -5, t / T.duration) + (tall ? T.sun.tall[1] : T.sun.wide[1]),
        warm: ramp(t, 0, T.duration, 0.25, 1, linear),
      }}
    >
      <Phone
        x={phone.x}
        z={phone.z}
        y={phone.y}
        rot={phone.rot}
        screen={screen.texture}
        bright={0.98}
      />
      {t > Q.letter - 0.2 && off < 1 ? (
        <Sheet
          w={LETTER.w}
          h={LETTER.h}
          map={paper}
          pose={sheet}
          air={(1 - inn) * 3.4}
          curl={[1.15 * press, 0.7 * press]}
          ripple={{
            x: LETTER.sign.x,
            z: LETTER.sign.z,
            front,
            power: shock,
          }}
        />
      ) : null}
      {t > Q.pen - 0.1 && flung < 0.995 ? <Pen {...pen} /> : null}
      {t > Q.letter - 0.2 && t < Q.land + 0.34 ? (
        <Bolt
          x={mix(sheet.x + LETTER.sign.x, DESK.x, t < Q.phone ? 0 : 1)}
          z={
            t < Q.phone
              ? sheet.z + LETTER.sign.z
              : mix(SIGN.z, DESK.z, ramp(t, Q.phone, 0.8, 0, 1, inOut))
          }
          y={
            t < Q.strike
              ? 0.06
              : mix(0.12, 0.3, Math.min(1, hit)) +
                shock * 1.25 +
                rise * 3 * (1 - land) +
                land * (PHONE.d - 0.27)
          }
          k={hit}
          line={LETTER.sign.len}
          thin={0.022}
          size={mix(
            3.5,
            DISC_CM,
            ramp(t, Q.phone, Q.land - Q.phone, 0, 1, inOut),
          )}
          depth={
            t < Q.strike
              ? 0.02
              : mix(0.02 + 0.6 * Math.min(1, hit), 0.012, land)
          }
          color={ink.lerp(hot, ramp(t, Q.strike, 0.12, 0, 1, linear))}
          flat={flat}
        />
      ) : null}
      {(["offer", "right"] as const).map((k) => {
        const months = k === "offer" ? 1.5 : 7;
        const len = months * R.month;
        const at = k === "offer" ? Q.offer : Q.right;
        // Both rolls run at the same speed. One of them just keeps going.
        const run = ramp(t, at, k === "offer" ? 0.65 : 2.2, 0, 1, unroll);
        const back = ramp(t, Q.calm - 0.35, 0.8, 0, 1, inOut);
        return (
          <Roll
            key={k}
            width={R[k].width}
            length={len}
            open={len * run * (1 - back)}
            map={maps[k]}
            x={R[k].x}
            z={R[k].z}
            up={tall}
          />
        );
      })}
      {KINDS.map((k, i) => {
        const at = [Q.doc1, Q.doc2, Q.doc3][i];
        if (t < at - 0.4 || t > Q.turn + 1.2) {
          return null;
        }
        const p = DOCS[tall ? "tall" : "wide"][i];
        const come = ramp(t, at - 0.3, 1.05, 0, 1, glide);
        const go = ramp(t, Q.turn - 0.25 + i * 0.07, 0.85, 0, 1, inOut);
        const side = tall ? (i % 2 ? 1 : -1) : i - 1;
        return (
          <Sheet
            key={k}
            w={DOC.w}
            h={DOC.h}
            map={maps.docs[i]}
            y={0.03 + (tall ? i : i === 1 ? 0 : i + 1) * 0.06}
            pose={{
              x: p.x + side * ((1 - come) * 44 + go * 46),
              z:
                p.z -
                (side === 0
                  ? (1 - come) * 44 + go * 50
                  : (1 - come) * (tall ? -16 : 8)),
              rot: p.rot + (1 - come) * 0.35 * (side || 0.4) - go * 0.2 * side,
            }}
            air={(1 - come) * 2.4}
            curl={[(tall ? i < 2 : i === 1) ? 0.06 : 0.42, 0.36]}
          />
        );
      })}
    </Table>
  );
};

/** The corners fall off a little, as they do in a photograph. */
const Corners: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse 82% 82% at 50% 46%, transparent 58%, rgba(70,52,24,0.10) 100%)",
    }}
  />
);

const Words: React.FC<{ t: number }> = ({ t }) => {
  const tall = useTall();
  const big = tall ? 104 : 96;
  const mid = tall ? 92 : 84;
  return (
    <>
      <Caption
        t={t}
        quote
        size={tall ? 148 : 150}
        out={T.vo.n1.at - 0.44}
        parts={[{ vo: "hr1", rows: [2, 1] }]}
      />
      <Caption
        t={t}
        size={mid}
        out={Q.letter - 0.15}
        parts={[{ vo: "n1", rows: [3, 2, 2] }]}
      />
      <Caption
        t={t}
        quote
        size={tall ? 122 : 122}
        out={Q.strike - 0.4}
        parts={[{ vo: "hr2", rows: [1, 2, 3] }]}
      />
      <Caption
        t={t}
        size={tall ? 70 : 66}
        out={Q.phone - 0.1}
        parts={[
          {
            vo: "n3",
            from: 0,
            to: 1,
            rows: [1],
            size: tall ? 140 : 148,
            hot: true,
          },
          {
            vo: "n3",
            from: 1,
            rows: tall ? [3, 2, 4] : [3, 2, 2, 2],
            gap: tall ? 12 : 22,
          },
        ]}
        keep
      />
      <Caption
        t={t}
        size={big}
        out={T.vo.n5.at - 0.46}
        parts={[{ vo: "n4", rows: [3, 2] }]}
      />
      <Caption
        t={t}
        size={mid}
        out={Q.rolls - 0.45}
        parts={[
          { vo: "n5", from: 0, to: 5, rows: [2, 3] },
          { vo: "n5", from: 5, rows: tall ? [4] : [2, 2], gap: 18 },
        ]}
      />
      <Caption
        t={t}
        size={mid}
        out={Q.docs - 0.3}
        parts={[
          { vo: "n8", from: 0, to: 1, rows: [1] },
          { vo: "n8", from: 1, to: 3, rows: [2] },
          { vo: "n8", from: 3, rows: tall ? [4, 3] : [2, 2, 3] },
        ]}
      />
      <Caption
        t={t}
        size={tall ? 74 : 70}
        out={Q.turn - 0.25}
        parts={[
          {
            vo: "n9",
            from: 0,
            to: 9,
            rows: tall ? [4, 2, 3] : [2, 2, 2, 2, 1],
          },
          { vo: "n9", from: 9, rows: tall ? [4] : [2, 2], gap: 16 },
        ]}
      />
      <Caption
        t={t}
        size={tall ? 116 : 112}
        out={Q.end - 0.35}
        parts={[
          { vo: "n10", from: 0, to: 2, rows: [2] },
          { vo: "n10", from: 2, to: 4, rows: [2] },
          { vo: "n10", from: 4, rows: [2] },
        ]}
      />
      <RollNote t={t} />
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "flex-end",
          paddingBottom: tall ? 470 : 96,
          color: c.ink,
        }}
      >
        <div
          style={{
            ...arrive(t, Q.line - 0.1),
            fontFamily: display,
            fontWeight: 640,
            fontSize: tall ? 104 : 96,
            letterSpacing: "-0.042em",
            lineHeight: 1.04,
            textAlign: "center",
          }}
        >
          {tall ? (
            <>
              Mulai dari
              <br />
              tahu hakmu.
            </>
          ) : (
            "Mulai dari tahu hakmu."
          )}
        </div>
        <div
          style={{
            ...arrive(t, Q.site),
            marginTop: tall ? 44 : 30,
            fontWeight: 600,
            fontSize: tall ? 44 : 34,
            letterSpacing: "-0.02em",
            display: "flex",
            alignItems: "center",
            gap: tall ? 22 : 18,
          }}
        >
          <span
            style={{
              background: c.hot,
              color: "#fff",
              borderRadius: 999,
              padding: tall ? "20px 40px 22px" : "14px 30px 16px",
            }}
          >
            {SITE}
          </span>
          <span style={{ color: "#6f695e" }}>Gratis</span>
        </div>
      </AbsoluteFill>
    </>
  );
};

/** The numbers are an example, so the film says what they are an example of. */
const RollNote: React.FC<{ t: number }> = ({ t }) => {
  const tall = useTall();
  if (t < Q.offer || t > Q.calm + 0.4) {
    return null;
  }
  return (
    <div
      style={{
        position: "absolute",
        ...(tall
          ? { left: 84, top: 330, width: 420 }
          : { left: 960, top: 236, width: 640 }),
        ...arrive(t, Q.offer + 0.5, Q.calm - 0.45),
        fontFamily: sans,
        fontSize: tall ? 30 : 25,
        lineHeight: 1.42,
        fontWeight: 500,
        color: "#5d584f",
        letterSpacing: "-0.01em",
      }}
    >
      <b style={{ color: c.ink, fontWeight: 700 }}>Contoh.</b> Upah Rp10 juta
      sebulan, masa kerja 4 tahun, kantor tutup karena rugi 2 tahun
      berturut-turut. UU&nbsp;27/2026, Pasal&nbsp;232&nbsp;dan&nbsp;237.
    </div>
  );
};

const Gate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { delayRender, continueRender } = useDelayRender();
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender("Loading fonts"));
  useEffect(() => {
    fontsReady.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle, continueRender]);
  return ready ? <>{children}</> : null;
};

const Picture: React.FC = () => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const tall = useTall();
  const v = VIEWS[tall ? "tall" : "wide"];
  const view = track(t, v.from, v.keys);
  return (
    <AbsoluteFill style={{ background: c.paper }}>
      <World t={t} view={view} tall={tall} />
      <Corners />
      <Words t={t} />
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => (
  <Gate>
    <Picture />
    <Audio src={staticFile("soundtrack.wav")} />
  </Gate>
);
