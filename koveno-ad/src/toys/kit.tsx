import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { interpolate, random, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { c, clamp, display, outExpo } from "../theme";

export type V3 = [number, number, number];

export const ramp = (
  t: number,
  from: number,
  dur: number,
  a = 0,
  b = 1,
  easing: (n: number) => number = outExpo,
) => interpolate(t, [from, from + dur], [a, b], { ...clamp, easing });

/**
 * A toy landing at `at`: falls under gravity from `h`, then two small bounces.
 * Returns height above rest, plus a squash amount at each touch.
 */
export const landing = (t: number, at: number, h = 6, fall = 0.32) => {
  if (t < at) {
    const k = Math.max(0, (at - t) / fall);
    return { y: Math.min(h, h * k * k), squash: 0, seen: t > at - fall };
  }
  const u = t - at;
  const hop = (s: number, d: number, a: number) =>
    u > s && u < s + d ? a * 4 * ((u - s) / d) * (1 - (u - s) / d) : 0;
  return {
    y: hop(0, 0.2, 0.05 * h) + hop(0.2, 0.12, 0.012 * h),
    squash: Math.exp(-u * 13) * Math.cos(u * 34),
    seen: true,
  };
};

/** Builds something once per mount. */
export const useOnce = <X,>(make: () => X) => useMemo(make, []); // eslint-disable-line react-hooks/exhaustive-deps

const Rig: React.FC<{ eye: V3; look: V3; fov: number; roll: number }> = ({
  eye,
  look,
  fov,
  roll,
}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(...eye);
  camera.up.set(Math.sin(roll), Math.cos(roll), 0);
  camera.lookAt(...look);
  if (camera.fov !== fov) {
    camera.fov = fov;
  }
  camera.updateProjectionMatrix();
  return null;
};

const Room: React.FC<{ strength: number }> = ({ strength }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = strength;
    pmrem.dispose();
  }, [gl, scene, strength]);
  return null;
};

/**
 * A see-through 3D layer. Only objects and their shadows are drawn, so page
 * colour and headlines behind it look painted onto the set.
 */
export const Set3D: React.FC<{
  eye: V3;
  look?: V3;
  fov?: number;
  roll?: number;
  sun?: V3;
  sunPower?: number;
  shade?: string;
  shadeOpacity?: number;
  reach?: number;
  width?: number;
  height?: number;
  floor?: boolean;
  children: React.ReactNode;
}> = ({
  eye,
  look = [0, 0, 0],
  fov = 26,
  roll = 0,
  sun = [-6, 13, 9],
  sunPower = 2.5,
  shade = "#5a3a00",
  shadeOpacity = 0.26,
  reach = 12,
  width,
  height,
  floor = true,
  children,
}) => {
  const v = useVideoConfig();
  return (
    <ThreeCanvas
      width={width ?? v.width}
      height={height ?? v.height}
      shadows
      dpr={1}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov, near: 0.5, far: 120 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1.02;
        gl.shadowMap.type = THREE.VSMShadowMap;
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Rig eye={eye} look={look} fov={fov} roll={roll} />
      <Room strength={0.62} />
      <hemisphereLight args={["#ffffff", shade, 0.55]} />
      <directionalLight
        position={sun}
        intensity={sunPower}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-radius={7}
        shadow-bias={-0.0006}
        shadow-normalBias={0.03}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-near={1}
        shadow-camera-far={60}
      />
      {floor ? (
        <mesh rotation-x={-Math.PI / 2} receiveShadow>
          <planeGeometry args={[120, 120]} />
          <shadowMaterial
            color={shade}
            opacity={shadeOpacity}
            transparent
            depthWrite={false}
          />
        </mesh>
      ) : null}
      {children}
    </ThreeCanvas>
  );
};

const boxes = new Map<string, THREE.BufferGeometry>();
export const roundedBox = (w: number, h: number, d: number, r: number) => {
  const key = [w, h, d, r].map((n) => n.toFixed(3)).join();
  if (!boxes.has(key)) {
    boxes.set(
      key,
      new RoundedBoxGeometry(
        w,
        h,
        d,
        4,
        Math.min(r, w / 2.01, h / 2.01, d / 2.01),
      ),
    );
  }
  return boxes.get(key)!;
};

export const Plastic: React.FC<{
  color: string;
  rough?: number;
  glow?: number;
  opacity?: number;
}> = ({ color, rough = 0.42, glow = 0, opacity = 1 }) => (
  <meshStandardMaterial
    color={color}
    roughness={rough}
    metalness={0}
    emissive={color}
    emissiveIntensity={glow}
    transparent={opacity < 1}
    opacity={opacity}
  />
);

export const Block: React.FC<
  {
    size: V3;
    color: string;
    r?: number;
    rough?: number;
    glow?: number;
    cast?: boolean;
    children?: React.ReactNode;
  } & Omit<React.ComponentProps<"group">, "children">
> = ({
  size,
  color,
  r = 0.12,
  rough,
  glow,
  cast = true,
  children,
  ...rest
}) => (
  <group {...rest}>
    <mesh
      geometry={roundedBox(size[0], size[1], size[2], r)}
      castShadow={cast}
      receiveShadow
    >
      <Plastic color={color} rough={rough} glow={glow} />
    </mesh>
    {children}
  </group>
);

const stickers = new Map<string, THREE.Texture>();
/** Paints once onto a canvas and keeps the texture for the whole render. */
export const canvasTexture = (
  key: string,
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D) => void,
) => {
  const hit = stickers.get(key);
  if (hit) {
    return hit;
  }
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(w);
  cv.height = Math.ceil(h);
  draw(cv.getContext("2d")!);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  stickers.set(key, tex);
  return tex;
};

/** Printed text on a transparent sticker, sized in world units. */
export const sticker = (
  text: string,
  w: number,
  h: number,
  o: {
    color?: string;
    size?: number;
    weight?: number;
    align?: "center" | "left";
    family?: string;
  } = {},
) => {
  const {
    color = c.ink,
    size = 0.5,
    weight = 700,
    align = "center",
    family = display,
  } = o;
  const px = Math.min(256, 1400 / w);
  return canvasTexture(
    [text, w, h, color, size, weight, align, family].join("|"),
    w * px,
    h * px,
    (g) => {
      const { width, height } = g.canvas;
      g.fillStyle = color;
      g.textAlign = align;
      g.textBaseline = "alphabetic";
      const lines = text.split("\n");
      let fs = size * px;
      const fit = () => {
        g.font = `${weight} ${fs}px "${family}"`;
        g.letterSpacing = `${-0.015 * fs}px`;
        return Math.max(...lines.map((l) => g.measureText(l).width));
      };
      while (fit() > width * 0.98 && fs > 8) {
        fs *= 0.96;
      }
      lines.forEach((l, i) =>
        g.fillText(
          l,
          align === "center" ? width / 2 : 2,
          height / 2 + fs * (0.35 + (i - (lines.length - 1) / 2) * 1.08),
        ),
      );
    },
  );
};

export const Label: React.FC<
  {
    text: string;
    w: number;
    h: number;
    color?: string;
    size?: number;
    weight?: number;
    align?: "center" | "left";
    family?: string;
    opacity?: number;
  } & Omit<React.ComponentProps<"mesh">, "args">
> = ({
  text,
  w,
  h,
  color,
  size,
  weight,
  align,
  family,
  opacity = 1,
  ...rest
}) => (
  <mesh {...rest} renderOrder={2}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial
      map={sticker(text, w, h, { color, size, weight, align, family })}
      transparent
      opacity={opacity}
      toneMapped={false}
      depthWrite={false}
      polygonOffset
      polygonOffsetFactor={-2}
    />
  </mesh>
);

const bodyShape = new THREE.LatheGeometry(
  new THREE.SplineCurve(
    [
      [0.001, 0],
      [0.4, 0],
      [0.5, 0.03],
      [0.53, 0.12],
      [0.5, 0.26],
      [0.41, 0.52],
      [0.335, 0.8],
      [0.29, 1.02],
      [0.22, 1.13],
      [0.001, 1.16],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
  ).getPoints(60),
  48,
);
const HEAD = 1.45;

const pawn = (detail: number) => {
  const body = new THREE.LatheGeometry(
    bodyShape.parameters.points.filter((_, i) => i % detail === 0 || i > 57),
    48 / detail,
  );
  const head = new THREE.SphereGeometry(
    0.4,
    40 / detail,
    28 / detail,
  ).translate(0, HEAD, 0);
  return mergeGeometries([body, head])!;
};
const headsetShape = (detail: number) => {
  const mic = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.46, -0.05, 0.02),
    new THREE.Vector3(0.48, -0.28, 0.3),
    new THREE.Vector3(0.17, -0.2, 0.44),
  );
  const cup = () =>
    new THREE.CylinderGeometry(0.15, 0.15, 0.13, 24 / detail).rotateZ(
      Math.PI / 2,
    );
  return mergeGeometries([
    new THREE.TorusGeometry(0.44, 0.048, 12 / detail, 36 / detail, Math.PI),
    cup().translate(0.43, -0.02, 0),
    cup().translate(-0.43, -0.02, 0),
    new THREE.TubeGeometry(mic, 14 / detail, 0.024, 6),
    new THREE.SphereGeometry(0.062, 14, 10).translate(0.17, -0.2, 0.44),
  ])!.translate(0, HEAD, 0);
};
const pawnShape = pawn(1);
const setShape = headsetShape(1);
const eyeShape = new THREE.SphereGeometry(1, 16, 12);

const blob = () =>
  canvasTexture("blob", 256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, "rgba(0,0,0,1)");
    r.addColorStop(0.45, "rgba(0,0,0,.55)");
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
  });

/** Soft dark patch where a toy meets the floor. */
export const Contact: React.FC<{
  w: number;
  d: number;
  y?: number;
  lift?: number;
  color?: string;
  strength?: number;
}> = ({ w, d, y = 0.012, lift = 0, color = "#3b2200", strength = 0.42 }) => (
  <mesh position={[0, y, 0]} rotation-x={-Math.PI / 2} renderOrder={1}>
    <planeGeometry args={[w, d]} />
    <meshBasicMaterial
      map={blob()}
      color={color}
      transparent
      opacity={strength * Math.max(0, 1 - lift / 2.2)}
      depthWrite={false}
      toneMapped={false}
    />
  </mesh>
);

/** A support agent: board-game figure, headset on. About 1.9 units tall. */
export const Agent: React.FC<
  {
    color?: string;
    headset?: string;
    squash?: number;
    /** 1 is relaxed, higher is alarmed, near 0 is a blink. */
    eyes?: number;
    lift?: number;
    contact?: boolean;
  } & Omit<React.ComponentProps<"group">, "children">
> = ({
  color = c.green,
  headset = c.ink,
  squash = 0,
  eyes = 1,
  lift = 0,
  contact = true,
  ...rest
}) => {
  const s = 1 - 0.18 * squash;
  const wide = Math.max(1, 1 + (eyes - 1) * 0.6);
  return (
    <group {...rest}>
      {contact ? <Contact w={1.9} d={1.9} lift={lift} /> : null}
      <group
        position={[0, lift, 0]}
        scale={[1 / Math.sqrt(s), s, 1 / Math.sqrt(s)]}
      >
        <mesh geometry={pawnShape} castShadow receiveShadow>
          <Plastic color={color} rough={0.36} />
        </mesh>
        <mesh geometry={setShape} castShadow>
          <Plastic color={headset} rough={0.5} />
        </mesh>
        {[-1, 1].map((x) => (
          <mesh
            key={x}
            geometry={eyeShape}
            position={[x * 0.135, HEAD + 0.06, 0.375]}
            scale={[0.05 * wide, 0.075 * eyes, 0.03]}
          >
            <meshStandardMaterial color={headset} roughness={0.2} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const crowdPawn = pawn(2);
const crowdSet = mergeGeometries([
  headsetShape(2),
  ...[-1, 1].map((x) =>
    new THREE.SphereGeometry(1, 10, 8)
      .scale(0.05, 0.075, 0.03)
      .translate(x * 0.135, HEAD + 0.06, 0.375),
  ),
])!;

export type Extra = {
  x: number;
  y?: number;
  z: number;
  s?: number;
  squash?: number;
  turn?: number;
  color: string;
};

/** Lots of agents at once, drawn in two calls. */
export const Crowd: React.FC<{ people: Extra[]; max: number }> = ({
  people,
  max,
}) => {
  const [bodies, sets] = useOnce(() => {
    const make = (g: THREE.BufferGeometry, m: THREE.Material) => {
      const mesh = new THREE.InstancedMesh(g, m, max);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      return mesh;
    };
    return [
      make(crowdPawn, new THREE.MeshStandardMaterial({ roughness: 0.36 })),
      make(
        crowdSet,
        new THREE.MeshStandardMaterial({ color: c.ink, roughness: 0.5 }),
      ),
    ];
  });
  const o = new THREE.Object3D();
  const tint = new THREE.Color();
  people.forEach((p, i) => {
    const k = 1 - 0.18 * (p.squash ?? 0);
    const s = p.s ?? 1;
    o.position.set(p.x, p.y ?? 0, p.z);
    o.rotation.set(0, p.turn ?? 0, 0);
    o.scale.set(s / Math.sqrt(k), s * k, s / Math.sqrt(k));
    o.updateMatrix();
    bodies.setMatrixAt(i, o.matrix);
    sets.setMatrixAt(i, o.matrix);
    bodies.setColorAt(i, tint.set(p.color));
  });
  bodies.count = people.length;
  sets.count = people.length;
  bodies.instanceMatrix.needsUpdate = true;
  sets.instanceMatrix.needsUpdate = true;
  if (bodies.instanceColor) {
    bodies.instanceColor.needsUpdate = true;
  }
  return (
    <>
      <primitive object={bodies} />
      <primitive object={sets} />
    </>
  );
};

const slab = (w: number, h: number, d: number, r: number, b: number) => {
  const x = w / 2 - b;
  const y = h / 2 - b;
  const s = new THREE.Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: d - b * 2,
    bevelEnabled: true,
    bevelSize: b,
    bevelThickness: b,
    bevelSegments: 5,
    curveSegments: 16,
  });
  g.translate(0, 0, -(d / 2 - b));
  return g;
};
const slabs = new Map<string, THREE.BufferGeometry>();
/** Flat panel with big rounded corners: the logo, phones, boards. Origin at centre. */
export const Slab: React.FC<
  {
    w: number;
    h: number;
    d: number;
    r: number;
    bevel?: number;
    color: string;
    rough?: number;
    cast?: boolean;
    children?: React.ReactNode;
  } & Omit<React.ComponentProps<"group">, "children">
> = ({
  w,
  h,
  d,
  r,
  bevel = 0.08,
  color,
  rough = 0.4,
  cast = true,
  children,
  ...rest
}) => {
  const key = [w, h, d, r, bevel].join();
  if (!slabs.has(key)) {
    slabs.set(key, slab(w, h, d, r, bevel));
  }
  return (
    <group {...rest}>
      <mesh geometry={slabs.get(key)} castShadow={cast} receiveShadow={cast}>
        <Plastic color={color} rough={rough} />
      </mesh>
      {children}
    </group>
  );
};

/** The Koveno mark as a chunky block. Same proportions as the logo file. */
export const KBlock: React.FC<
  {
    size?: number;
    color?: string;
    stroke?: string;
    accent?: string;
    cast?: boolean;
  } & Omit<React.ComponentProps<"group">, "children">
> = ({
  size = 3.4,
  color = c.green,
  stroke = "#ffffff",
  accent = c.mint,
  cast = true,
  ...rest
}) => {
  const u = size / 36;
  const d = size * 0.3;
  const bar = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    tint: string,
  ) => {
    const len = Math.hypot(x2 - x1, y2 - y1) * u;
    return (
      <mesh
        key={`${x1}${y1}${x2}${y2}`}
        position={[((x1 + x2) / 2 - 20) * u, (20 - (y1 + y2) / 2) * u, d / 2]}
        rotation={[0, 0, Math.atan2(-(y2 - y1), x2 - x1) - Math.PI / 2]}
        scale={[1, 1, 0.62]}
        castShadow={cast}
      >
        <capsuleGeometry args={[2.3 * u, len, 12, 24]} />
        <Plastic color={tint} rough={0.35} />
      </mesh>
    );
  };
  return (
    <Slab
      w={size}
      h={size}
      d={d}
      r={size * 0.27}
      bevel={size * 0.035}
      color={color}
      rough={0.32}
      cast={cast}
      {...rest}
    >
      {bar(12.8, 12.8, 12.8, 27.2, stroke)}
      {bar(18.7, 20, 27.5, 11.8, accent)}
      {bar(18.7, 20, 27.5, 28.2, stroke)}
    </Slab>
  );
};

/** Little blocks thrown from a point, falling under gravity. */
export const Confetti: React.FC<{
  t: number;
  at: number;
  origin: V3;
  n?: number;
  power?: number;
  colors?: string[];
  spread?: number;
  size?: number;
}> = ({
  t,
  at,
  origin,
  n = 46,
  power = 11,
  spread = 6,
  size = 0.2,
  colors = [c.green, c.yellow, c.coral, c.sky, c.grape, c.white],
}) => {
  const u = t - at;
  if (u < 0 || u > 2.4) {
    return null;
  }
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`a${i}`) * Math.PI * 2;
        const r = (0.25 + random(`r${i}`)) * spread;
        const up = (0.55 + random(`u${i}`) * 0.6) * power;
        const y = origin[1] + up * u - 11 * u * u;
        if (y < -0.5) {
          return null;
        }
        const s = size * (0.7 + random(`s${i}`) * 0.7);
        return (
          <mesh
            key={i}
            geometry={roundedBox(1, 1, 0.5, 0.12)}
            scale={s}
            position={[
              origin[0] + Math.cos(a) * r * u,
              y,
              origin[2] + Math.sin(a) * r * u * 0.7,
            ]}
            rotation={[u * 9 * random(`x${i}`), u * 7 * random(`y${i}`), a]}
            castShadow
          >
            <Plastic color={colors[i % colors.length]} />
          </mesh>
        );
      })}
    </>
  );
};

/** White sign with one or two lines, used to call out a number. */
export const Sign: React.FC<
  {
    top: string;
    bottom?: string;
    w?: number;
    h?: number;
    color?: string;
    ink?: string;
  } & Omit<React.ComponentProps<"group">, "children">
> = ({
  top,
  bottom,
  w = 3.6,
  h = 1.5,
  color = c.white,
  ink = c.ink,
  ...rest
}) => (
  <Slab w={w} h={h} d={0.34} r={0.3} color={color} {...rest}>
    <Label
      text={top}
      w={w * 0.9}
      h={h * 0.5}
      size={bottom ? h * 0.27 : h * 0.44}
      weight={700}
      color={ink}
      opacity={bottom ? 0.72 : 1}
      position={[0, bottom ? h * 0.25 : 0, 0.176]}
    />
    {bottom ? (
      <Label
        text={bottom}
        w={w * 0.92}
        h={h * 0.56}
        size={h * 0.4}
        weight={800}
        color={ink}
        position={[0, -h * 0.17, 0.178]}
      />
    ) : null}
  </Slab>
);

/** Hop straight up and down once: 0 at both ends, 1 at the top. */
export const hop = (t: number, at: number, dur = 0.42) => {
  const k = (t - at) / dur;
  return k <= 0 || k >= 1 ? 0 : 4 * k * (1 - k);
};

/** Decaying knock for camera shake. */
export const knock = (t: number, at: number, size = 0.2) =>
  t < at ? 0 : size * Math.exp(-(t - at) * 11) * Math.cos((t - at) * 52);

export const blink = (t: number, seed: number) =>
  (t * 0.9 + seed * 0.37) % 2.1 < 0.07 ? 0.12 : 1;

export const bubbleSize = { w: 2.9, h: 1.05, d: 0.34 };
const bubbleShape = (() => {
  const { w, h, d } = bubbleSize;
  const b = 0.07;
  const x = w / 2 - b;
  const y = h / 2 - b;
  const r = 0.34;
  const s = new THREE.Shape();
  s.moveTo(-x + r, -y);
  s.lineTo(-x + 0.42, -y);
  s.lineTo(-x + 0.36, -y - 0.3);
  s.lineTo(-x + 0.86, -y);
  s.lineTo(x - r, -y);
  s.quadraticCurveTo(x, -y, x, -y + r);
  s.lineTo(x, y - r);
  s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y);
  s.quadraticCurveTo(-x, y, -x, y - r);
  s.lineTo(-x, -y + r);
  s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: d - b * 2,
    bevelEnabled: true,
    bevelSize: b,
    bevelThickness: b,
    bevelSegments: 4,
    curveSegments: 12,
  });
  g.translate(0, 0, -(d / 2 - b));
  return g;
})();

/** A customer message you can pick up. */
export const Bubble: React.FC<
  { text: string; color?: string; ink?: string } & Omit<
    React.ComponentProps<"group">,
    "children"
  >
> = ({ text, color = c.white, ink = c.ink, ...rest }) => {
  const { w, h, d } = bubbleSize;
  return (
    <group {...rest}>
      <mesh geometry={bubbleShape} castShadow receiveShadow>
        <Plastic color={color} rough={0.5} />
      </mesh>
      <Label
        text={text}
        w={w - 0.35}
        h={h * 0.8}
        size={0.46}
        weight={700}
        color={ink}
        position={[0, 0, d / 2 + 0.004]}
      />
      <Label
        text={text}
        w={w - 0.35}
        h={h * 0.8}
        size={0.46}
        weight={700}
        color={ink}
        position={[0, 0, -d / 2 - 0.004]}
        rotation={[0, Math.PI, 0]}
      />
    </group>
  );
};
