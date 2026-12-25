import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect, useMemo } from "react";
import { useVideoConfig } from "remotion";
import * as THREE from "three";

export type V3 = [number, number, number];

/** Builds something once per mount. */
export const useOnce = <X,>(make: () => X) => useMemo(make, []); // eslint-disable-line react-hooks/exhaustive-deps

/** Where the camera is: what it looks at, how far away, how tilted. 1 unit = 1 cm. */
export type View = {
  x: number;
  z: number;
  dist: number;
  /** Degrees away from looking straight down. */
  tilt: number;
  /** Degrees around the table. */
  turn: number;
};
/** A long lens, so nothing leans at the edges. `dist` is what a 26 degree lens would need. */
const FOV = 15;
const rad = Math.PI / 180;
const LONG = Math.tan(13 * rad) / Math.tan((FOV / 2) * rad);

const eye = (v: View): V3 => {
  const d = v.dist * LONG;
  return [
    v.x + d * Math.sin(v.tilt * rad) * Math.sin(v.turn * rad),
    d * Math.cos(v.tilt * rad),
    v.z + d * Math.sin(v.tilt * rad) * Math.cos(v.turn * rad),
  ];
};

const Rig: React.FC<{ view: View }> = ({ view }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.set(...eye(view));
  camera.up.set(-Math.sin(view.turn * rad), 0, -Math.cos(view.turn * rad));
  camera.lookAt(view.x, 0, view.z);
  camera.fov = FOV;
  camera.updateProjectionMatrix();
  return null;
};

/** Sunlight that comes in through a window, falls on everything, and drifts. */
const sun = {
  uSunDir: { value: new THREE.Vector3(-0.62, 0.7, -0.36).normalize() },
  uSunShift: { value: new THREE.Vector2() },
  uSunWarm: { value: 0 },
  uSunTime: { value: 0 },
};
const SUN_GLSL = /* glsl */ `
  uniform vec3 uSunDir;
  uniform vec2 uSunShift;
  uniform float uSunWarm;
  uniform float uSunTime;
  varying vec3 vSunPos;
  float sunHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float sunNoise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(sunHash(i), sunHash(i + vec2(1.0, 0.0)), f.x),
               mix(sunHash(i + vec2(0.0, 1.0)), sunHash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float sunBox(float v, float half_, float soft_) {
    return 1.0 - smoothstep(half_ - soft_, half_ + soft_, abs(v));
  }
  float sunThrough() {
    vec2 p = vSunPos.xz - uSunDir.xz / uSunDir.y * vSunPos.y - uSunShift;
    float a = -0.36;
    p = mat2(cos(a), -sin(a), sin(a), cos(a)) * p;
    p.x += p.y * 0.16;
    // Three panes across, then a stretch of wall. Mullions between them.
    float col = mod(p.x, 88.0) - 30.0;
    float inside = sunBox(col, 29.0, 1.0);
    float bars = sunBox(mod(col + 9.66, 19.33) - 9.66, 8.9, 0.75);
    float rows = sunBox(mod(p.y + 13.0, 26.0) - 13.0, 12.1, 0.85);
    // A few leaves outside, far enough away to be only a hint.
    vec2 sway = vec2(sin(uSunTime * 0.7) * 0.8, cos(uSunTime * 0.53) * 0.6);
    float leaf = sunNoise((p + sway) * 0.16) * 0.6 + sunNoise((p + sway * 1.7) * 0.4 + 9.0) * 0.4;
    leaf = smoothstep(0.24, 0.44, leaf);
    return inside * bars * rows * mix(0.45, 1.0, leaf);
  }
`;

/** Puts the window light on a material. Lamps never show up as hard glints. */
export const sunlit = <M extends THREE.MeshStandardMaterial>(m: M): M => {
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, sun);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSunPos;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvSunPos = (modelMatrix * vec4(transformed, 1.0)).xyz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${SUN_GLSL}`)
      .replace(
        "#include <lights_fragment_end>",
        [
          "#include <lights_fragment_end>",
          "vec3 sunTint = mix(vec3(1.0, 0.985, 0.96), vec3(1.0, 0.955, 0.875), uSunWarm);",
          "reflectedLight.directDiffuse *= sunThrough() * sunTint;",
          "reflectedLight.directSpecular *= 0.0;",
          "#ifdef USE_CLEARCOAT",
          "clearcoatSpecularDirect *= 0.0;",
          "#endif",
        ].join("\n"),
      );
  };
  return m;
};

/** The room above the table: one tall window and pale walls. */
const room = () => {
  const s = new THREE.Scene();
  const panel = (w: number, h: number, p: V3, power: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(power, power * 0.985, power * 0.955),
        side: THREE.DoubleSide,
      }),
    );
    m.position.set(...p);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  s.background = new THREE.Color(0.62, 0.61, 0.585);
  for (const i of [0, 1, 2]) {
    for (const j of [0, 1]) {
      panel(2.3, 2.9, [-8, 3.2 + j * 3.2, -5.2 + i * 2.7], 6.4);
    }
  }
  panel(14, 9, [2, 9, 3], 1.5);
  panel(30, 30, [0, -8, 0], 0.8);
  return s;
};

const Env: React.FC<{ power: number }> = ({ power }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    scene.environment = pmrem.fromScene(room(), 0.02).texture;
    pmrem.dispose();
  }, [gl, scene]);
  scene.environmentIntensity = power;
  return null;
};

/** The sun is spread over a few lamps, so shadows melt as objects rise. */
const SPREAD = [
  [0, 0],
  [0.045, 0.03],
  [-0.045, 0.026],
  [0.02, -0.05],
  [-0.028, -0.036],
];

export const Table: React.FC<{
  view: View;
  /** Half the width of the area that gets shadows. */
  reach: number;
  t: number;
  light: { x: number; z: number; warm: number };
  children: React.ReactNode;
}> = ({ view, reach, t, light, children }) => {
  const v = useVideoConfig();
  const [target, ground] = useOnce(() => [
    new THREE.Object3D(),
    sunlit(
      new THREE.MeshStandardMaterial({ color: "#f4f0e8", roughness: 0.96 }),
    ),
  ]);
  target.position.set(view.x, 0, view.z);
  target.updateMatrixWorld();
  sun.uSunShift.value.set(light.x, light.z);
  sun.uSunWarm.value = light.warm;
  sun.uSunTime.value = t;
  const d = sun.uSunDir.value;
  return (
    <ThreeCanvas
      width={v.width}
      height={v.height}
      shadows
      dpr={2}
      gl={{ antialias: true, alpha: false }}
      camera={{ fov: FOV, near: 20, far: 900 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.shadowMap.type = THREE.VSMShadowMap;
        gl.localClippingEnabled = true;
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <Rig view={view} />
      <Env power={0.76} />
      <primitive object={target} />
      {SPREAD.map(([a, b], i) => (
        <directionalLight
          key={i}
          position={[
            view.x + (d.x + a) * 90,
            d.y * 90,
            view.z + (d.z + b) * 90,
          ]}
          target={target}
          intensity={2.0 / SPREAD.length}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-radius={5}
          shadow-blurSamples={12}
          shadow-bias={-0.0004}
          shadow-camera-left={-reach}
          shadow-camera-right={reach}
          shadow-camera-top={reach}
          shadow-camera-bottom={-reach}
          shadow-camera-near={20}
          shadow-camera-far={170}
        />
      ))}
      <mesh
        position={[view.x, 0, view.z]}
        rotation-x={-Math.PI / 2}
        material={ground}
        receiveShadow
      >
        <planeGeometry args={[500, 500]} />
      </mesh>
      {children}
    </ThreeCanvas>
  );
};
