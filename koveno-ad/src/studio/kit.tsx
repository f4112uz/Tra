import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect, useMemo } from "react";
import { interpolate, useVideoConfig } from "remotion";
import * as THREE from "three";
import { clamp, glide } from "../theme";

export type V3 = [number, number, number];

export const ramp = (
  t: number,
  from: number,
  dur: number,
  a = 0,
  b = 1,
  easing: (n: number) => number = glide,
) => interpolate(t, [from, from + dur], [a, b], { ...clamp, easing });
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [
  mix(a[0], b[0], k),
  mix(a[1], b[1], k),
  mix(a[2], b[2], k),
];

/** Rises, passes the mark by a hair, settles. For anything with weight. */
export const settle = (t: number, at: number, dur = 0.7) => {
  const u = Math.max(0, (t - at) / dur);
  return u <= 0 ? 0 : 1 - Math.exp(-6.2 * u) * Math.cos(u * 7.2);
};

/** Builds something once per mount. */
export const useOnce = <X,>(make: () => X) => useMemo(make, []); // eslint-disable-line react-hooks/exhaustive-deps

export type Shot = { eye: V3; look: V3; fov: number };

/** Where a point in the studio lands on the page, so type can sit on objects. */
export const useProject = (shot: Shot) => {
  const { width, height } = useVideoConfig();
  const cam = new THREE.PerspectiveCamera(shot.fov, width / height, 0.5, 200);
  cam.position.set(...shot.eye);
  cam.lookAt(...shot.look);
  cam.updateMatrixWorld();
  return (p: V3) => {
    const v = new THREE.Vector3(...p).project(cam);
    return { x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height };
  };
};

const Rig: React.FC<Shot> = ({ eye, look, fov }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(...eye);
  camera.lookAt(...look);
  camera.fov = fov;
  camera.updateProjectionMatrix();
  return null;
};

/** A white photo studio: large soft boxes for clean, long highlights. */
const softboxes = (top: boolean) => {
  const room = new THREE.Scene();
  const panel = (w: number, h: number, p: V3, power: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(power, power, power),
        side: THREE.DoubleSide,
      }),
    );
    m.position.set(...p);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  room.background = new THREE.Color(0.52, 0.54, 0.53);
  if (top) {
    panel(3, 16, [-6.5, 6.5, 0], 3.6);
    panel(16, 2.2, [0, 6, -7], 4.2);
  } else {
    panel(10, 6, [-2, 9, 2], 4.4);
  }
  panel(4, 10, [-9, 3, 4], 4.6);
  panel(1.4, 10, [9, 3, 0], 3.4);
  panel(16, 4, [0, 3, -10], 1.8);
  panel(24, 24, [0, -8, 0], 0.95);
  panel(7, 9, [6, 1, 11], 0.12);
  return room;
};

const Env: React.FC<{ power: number; top: boolean }> = ({ power, top }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(softboxes(top), 0.03).texture;
    scene.environmentIntensity = power;
    pmrem.dispose();
  }, [gl, scene, power, top]);
  return null;
};

/** One large soft light built from several, so shadows melt with distance. */
const KEY: V3[] = [
  [-8, 19, 7],
  [-5, 20.5, 9.5],
  [-11, 17.5, 9],
  [-5.5, 19.5, 3.5],
  [-11, 20, 4],
];

export const Studio: React.FC<
  Shot & {
    reach?: number;
    shadow?: number;
    aim?: V3;
    top?: boolean;
    /** Objects float in front of a wall instead of standing on a floor. */
    wall?: boolean;
    children: React.ReactNode;
  }
> = ({
  eye,
  look,
  fov,
  reach = 10,
  shadow = 0.24,
  aim = [0, 0, 0],
  top = false,
  wall = false,
  children,
}) => {
  const v = useVideoConfig();
  const target = useOnce(() => new THREE.Object3D());
  target.position.set(...aim);
  target.updateMatrixWorld();
  return (
    <ThreeCanvas
      width={v.width}
      height={v.height}
      shadows
      dpr={2}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov, near: 0.5, far: 200 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.shadowMap.type = THREE.VSMShadowMap;
        gl.localClippingEnabled = true;
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Rig eye={eye} look={look} fov={fov} />
      <Env power={top ? 0.74 : 0.86} top={top} />
      <primitive object={target} />
      {KEY.map((p, i) => (
        <directionalLight
          key={i}
          position={
            wall
              ? [p[0] + aim[0], p[2] + aim[1], p[1] + aim[2]]
              : [p[0] + aim[0], p[1] + aim[1], p[2] * (top ? -1 : 1) + aim[2]]
          }
          target={target}
          intensity={2.2 / KEY.length}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-radius={14}
          shadow-blurSamples={16}
          shadow-bias={-0.0005}
          shadow-camera-left={-reach}
          shadow-camera-right={reach}
          shadow-camera-top={reach}
          shadow-camera-bottom={-reach}
          shadow-camera-near={1}
          shadow-camera-far={60}
        />
      ))}
      <mesh
        position={wall ? [aim[0], aim[1], -0.4] : [aim[0], 0, aim[2]]}
        rotation-x={wall ? 0 : -Math.PI / 2}
        receiveShadow
      >
        <circleGeometry args={[reach * 0.96, 96]} />
        <shadowMaterial
          color="#10201a"
          opacity={shadow}
          transparent
          depthWrite={false}
        />
      </mesh>
      {children}
    </ThreeCanvas>
  );
};

const floor = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)];

export type Finish = "porcelain" | "graphite" | "emerald" | "satin";
export const FINISH: Record<Finish, THREE.MeshPhysicalMaterialParameters> = {
  porcelain: {
    color: "#eaedeb",
    roughness: 0.5,
    clearcoat: 0.35,
    clearcoatRoughness: 0.35,
  },
  graphite: {
    color: "#1a1f21",
    roughness: 0.46,
    metalness: 0.2,
    clearcoat: 0.85,
    clearcoatRoughness: 0.2,
  },
  /** Emerald for large, printed surfaces: no gloss behind the type. */
  satin: {
    color: "#038055",
    roughness: 0.62,
    specularIntensity: 0.55,
    clearcoat: 0.12,
    clearcoatRoughness: 0.6,
  },
  emerald: {
    color: "#04945f",
    roughness: 0.24,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
  },
};
/** Lamps cast light and shadow, but only the soft boxes show up as reflections. */
export const soften = (m: THREE.MeshPhysicalMaterial) => {
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <lights_fragment_end>",
      [
        "#include <lights_fragment_end>",
        "reflectedLight.directSpecular *= 0.0;",
        "#ifdef USE_CLEARCOAT",
        "clearcoatSpecularDirect *= 0.0;",
        "#endif",
      ].join("\n"),
    );
  };
  return m;
};
const paint = (f: Finish) =>
  soften(
    new THREE.MeshPhysicalMaterial({
      ...FINISH[f],
      clippingPlanes: floor,
      clipShadows: true,
    }),
  );

const caps = new Map<string, THREE.BufferGeometry>();
/** The only shape in the film: a rounded stroke, like the ones in the logo. */
export const stroke = (r: number, len: number) => {
  const key = `${r.toFixed(3)}|${len.toFixed(3)}`;
  if (!caps.has(key)) {
    caps.set(
      key,
      new THREE.CapsuleGeometry(r, Math.max(0.001, len - 2 * r), 20, 40),
    );
  }
  return caps.get(key)!;
};

const ao = (() => {
  let tex: THREE.Texture | null = null;
  return () => {
    if (!tex) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 128;
      const g = cv.getContext("2d")!;
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, "rgba(0,0,0,1)");
      r.addColorStop(0.42, "rgba(0,0,0,.62)");
      r.addColorStop(0.7, "rgba(0,0,0,.16)");
      r.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
      tex = new THREE.CanvasTexture(cv);
    }
    return tex;
  };
})();

/** Hides stray slivers of the parts of a stroke that are below the floor. */
export const Ground: React.FC = () => (
  <mesh renderOrder={-1} position-y={-0.01} rotation-x={-Math.PI / 2}>
    <planeGeometry args={[120, 120]} />
    <meshBasicMaterial colorWrite={false} />
  </mesh>
);

export type Bar = { x: number; z?: number; h: number };
const DEEP = 16;

/** Bars that rise straight out of the floor; anything below it is cut away. */
export const Bars: React.FC<{
  bars: Bar[];
  r: number;
  finish: Finish;
  max: number;
}> = ({ bars, r, finish, max }) => {
  const [mesh, base] = useOnce(() => {
    const m = new THREE.InstancedMesh(stroke(r, DEEP), paint(finish), max);
    m.castShadow = true;
    m.receiveShadow = true;
    m.frustumCulled = false;
    const b = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(r * 5.2, r * 5.2).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        map: ao(),
        color: "#10201a",
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      }),
      max,
    );
    b.frustumCulled = false;
    b.renderOrder = 1;
    return [m, b];
  });
  const o = new THREE.Matrix4();
  const up = bars.filter((b) => b.h > 0.01);
  up.forEach((b, i) => {
    mesh.setMatrixAt(i, o.makeTranslation(b.x, b.h - DEEP / 2, b.z ?? 0));
    const s = Math.min(1, b.h / (r * 2));
    base.setMatrixAt(i, o.makeScale(s, 1, s).setPosition(b.x, 0.004, b.z ?? 0));
  });
  mesh.count = up.length;
  base.count = up.length;
  mesh.instanceMatrix.needsUpdate = true;
  base.instanceMatrix.needsUpdate = true;
  return (
    <>
      <primitive object={base} />
      <primitive object={mesh} />
    </>
  );
};

/** A stroke lying on the floor. Its length can change without squashing the ends. */
export const Pill: React.FC<{
  x: number;
  z: number;
  len: number;
  r: number;
  y?: number;
  finish: Finish;
}> = ({ x, z, len, r, y = 0, finish }) => {
  const [geo, rest, mat] = useOnce(() => {
    const g = new THREE.CapsuleGeometry(1, 0.001, 24, 48);
    return [
      g,
      Float32Array.from(g.attributes.position.array),
      paint(finish),
    ] as const;
  });
  const reach = Math.max(0, len / r / 2 - 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const v = rest[i * 3 + 1];
    pos.setY(i, v + Math.sign(v) * reach);
  }
  pos.needsUpdate = true;
  return len < r * 0.2 ? null : (
    <mesh
      geometry={geo}
      material={mat}
      frustumCulled={false}
      position={[x, r + y, z]}
      rotation-z={-Math.PI / 2}
      scale={len < 2 * r ? len / 2 : r}
      castShadow
      receiveShadow
    />
  );
};

/** The outline of a stroke that should be there and is not. */
export const Slot: React.FC<{
  x: number;
  z: number;
  len: number;
  r: number;
  color: string;
  opacity: number;
  stand?: boolean;
  line?: number;
}> = ({ x, z, len, r, color, opacity, stand = false, line = r * 0.15 }) => {
  const [ring, fill] = useMemo(() => {
    const stadium = (path: THREE.Path, q: number) => {
      const h = len / 2 - r;
      path.moveTo(-h, -q);
      path.lineTo(h, -q);
      path.absarc(h, 0, q, -Math.PI / 2, Math.PI / 2, false);
      path.lineTo(-h, q);
      path.absarc(-h, 0, q, Math.PI / 2, Math.PI * 1.5, false);
      return path;
    };
    const edge = stadium(new THREE.Shape(), r) as THREE.Shape;
    edge.holes.push(stadium(new THREE.Path(), r - line));
    return [
      new THREE.ShapeGeometry(edge, 32),
      new THREE.ShapeGeometry(stadium(new THREE.Shape(), r) as THREE.Shape, 32),
    ];
  }, [len, r, line]);
  return opacity <= 0 ? null : (
    <group
      position={stand ? [x, len / 2, z] : [x, 0.012, z]}
      rotation={stand ? [0, 0, Math.PI / 2] : [-Math.PI / 2, 0, 0]}
    >
      <mesh geometry={fill} renderOrder={2}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity * 0.07}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh geometry={ring} renderOrder={3}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={opacity}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

export const slab = (w: number, r: number, d: number, b: number) => {
  const x = w / 2 - b;
  const s = new THREE.Shape();
  s.moveTo(-x + r, -x);
  s.lineTo(x - r, -x);
  s.absarc(x - r, -x + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, x - r);
  s.absarc(x - r, x - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, x);
  s.absarc(-x + r, x - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -x + r);
  s.absarc(-x + r, -x + r, r, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: d - b * 2,
    bevelEnabled: true,
    bevelSize: b,
    bevelThickness: b,
    bevelSegments: 8,
    curveSegments: 32,
  });
  return g.translate(0, 0, -(d / 2 - b));
};

/** Logo geometry, straight from the mark: 36 units wide, strokes 4.6 thick. */
export const MARK = 36 / 2.3; // tile width for a stroke radius of 1
export const LOGO = [
  { from: [12.8, 12.8], to: [12.8, 27.2], tint: "#ffffff" },
  { from: [18.7, 20], to: [27.5, 11.8], tint: "#c6f3dc" },
  { from: [18.7, 20], to: [27.5, 28.2], tint: "#ffffff" },
] as const;

/**
 * Three standing bars lift out of the floor and become the K.
 * `lift` moves them into place, `lock` brings the green tile in behind.
 */
export const BarsToMark: React.FC<{
  xs: number[];
  r: number;
  h: number;
  up: number;
  lifts: number[];
  lock: number;
  at: V3;
  scale: number;
  spin: number;
}> = ({ xs, r, h, up, lifts, lock, at, scale, spin }) => {
  const [mats, tile, tileMat] = useOnce(() => [
    LOGO.map(() => paint("emerald")),
    slab(MARK * r, MARK * r * 0.285, MARK * r * 0.2, MARK * r * 0.028),
    soften(
      new THREE.MeshPhysicalMaterial({ ...FINISH.emerald, roughness: 0.3 }),
    ),
  ]);
  const u = (MARK * r) / 36;
  const green = new THREE.Color(FINISH.emerald.color as string);
  const turn = new THREE.Euler(0, spin, 0);
  return (
    <>
      {LOGO.map((l, i) => {
        const k = lifts[i];
        const s = mix(1, scale, k);
        const dx = l.to[0] - l.from[0];
        const dy = l.to[1] - l.from[1];
        const len = mix(h + 0.6, (Math.hypot(dx, dy) + 4.6) * u, k);
        const local = new THREE.Vector3(
          ((l.from[0] + l.to[0]) / 2 - 20) * u,
          (20 - (l.from[1] + l.to[1]) / 2) * u,
          MARK * r * 0.1 * lock + i * 0.004,
        )
          .multiplyScalar(scale)
          .applyEuler(turn);
        const pos = mix3(
          [xs[i], up * h - (h + 0.6) / 2, 0],
          [at[0] + local.x, at[1] + local.y, at[2] + local.z],
          k,
        );
        // Arc forward a little on the way, so the strokes pass each other cleanly.
        pos[2] +=
          Math.sin(Math.PI * Math.min(1, Math.max(0, k))) * (0.6 + i * 0.35);
        const lean = i === 0 ? 0 : Math.atan2(-dy, dx) - Math.PI / 2;
        mats[i].color.copy(green).lerp(new THREE.Color(l.tint), lock);
        mats[i].roughness = mix(0.24, 0.42, lock);
        return up > 0 || k > 0 ? (
          <group key={i} position={pos} rotation={[0, spin * k, 0]}>
            <mesh
              geometry={stroke(r, len)}
              material={mats[i]}
              rotation={[0, 0, lean * k]}
              scale={[s, s, s * mix(1, 0.62, lock)]}
              castShadow
              receiveShadow
            />
          </group>
        ) : null;
      })}
      {lock > 0 ? (
        // A lamp close to one corner gives the flat face a slow falloff.
        <pointLight
          position={[
            at[0] - 2.6 * scale * r * 6,
            at[1] + 2.4 * scale * r * 6,
            at[2] + 5,
          ]}
          intensity={34 * lock}
          decay={2}
        />
      ) : null}
      {lock > 0 ? (
        <mesh
          geometry={tile}
          material={tileMat}
          position={[at[0], at[1], at[2]]}
          rotation={[0, spin, 0]}
          scale={scale * mix(0.3, 1, lock)}
          castShadow
          receiveShadow
        />
      ) : null}
    </>
  );
};
