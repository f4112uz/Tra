import React from "react";
import * as THREE from "three";
import { sunlit, useOnce } from "./Table";

/** The soft dark line where something rests on the table. */
export const Contact: React.FC<{
  w: number;
  h: number;
  r?: number;
  soft: number;
  opacity: number;
  dx?: number;
  dz?: number;
  y?: number;
}> = ({ w, h, r = 0.1, soft, opacity, dx = 0, dz = 0, y = 0.012 }) => {
  const mat = useOnce(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          half_: { value: new THREE.Vector2() },
          rad: { value: 0 },
          soft_: { value: 1 },
          power: { value: 0 },
        },
        vertexShader:
          "varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: `
          varying vec2 q; uniform vec2 half_; uniform float rad; uniform float soft_; uniform float power;
          void main(){
            vec2 d = abs(q) - half_ + rad;
            float s = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - rad;
            float k = 1.0 - smoothstep(-soft_, soft_, s);
            gl_FragColor = vec4(0.16, 0.12, 0.07, k * k * power);
          }`,
      }),
  );
  mat.uniforms.half_.value.set(w / 2, h / 2);
  mat.uniforms.rad.value = r;
  mat.uniforms.soft_.value = soft;
  mat.uniforms.power.value = opacity;
  const pw = w + soft * 4;
  const ph = h + soft * 4;
  return opacity <= 0.002 || w <= 0 || h <= 0 ? null : (
    <mesh
      material={mat}
      position={[dx, y, dz]}
      rotation-x={-Math.PI / 2}
      renderOrder={1}
    >
      <planeGeometry
        key={`${pw.toFixed(2)}|${ph.toFixed(2)}`}
        args={[pw, ph]}
      />
    </mesh>
  );
};

const stock = (map: THREE.Texture | null, side: THREE.Side) =>
  sunlit(
    new THREE.MeshStandardMaterial({
      color: map ? "#ffffff" : "#f8f4ea",
      map,
      roughness: 0.94,
      side,
    }),
  );

const NX = 44;
const NZ = 60;

export type Pose = { x: number; z: number; rot: number };

/** A sheet of paper. Its corners lift a little, and it can shiver. */
export const Sheet: React.FC<{
  w: number;
  h: number;
  map: THREE.Texture;
  pose: Pose;
  y?: number;
  /** Corner lift: [near right, far left], in cm. */
  curl?: [number, number];
  /** The near edge rides up while the sheet is still sliding. */
  air?: number;
  /** A shock running outwards from a point on the sheet. */
  ripple?: { x: number; z: number; front: number; power: number };
}> = ({ w, h, map, pose, y = 0.03, curl = [1.1, 0.6], air = 0, ripple }) => {
  const [geo, front, back] = useOnce(() => [
    new THREE.PlaneGeometry(w, h, NX, NZ).rotateX(-Math.PI / 2),
    stock(map, THREE.FrontSide),
    stock(null, THREE.BackSide),
  ]);
  const pos = geo.attributes.position;
  const diag = Math.hypot(w, h) / 2;
  for (let j = 0, i = 0; j <= NZ; j++) {
    for (let k = 0; k <= NX; k++, i++) {
      const u = (k / NX - 0.5) * w;
      const v = (j / NZ - 0.5) * h;
      // Distance along the diagonal towards each corner, past a fold line.
      const near = Math.max(0, (u * w + v * h) / 2 / diag / diag - 0.46) / 0.54;
      const far = Math.max(0, (-u * w - v * h) / 2 / diag / diag - 0.5) / 0.5;
      let lift = curl[0] * near ** 2.1 + curl[1] * far ** 2.1;
      const edge = Math.max(0, v / h + 0.5 - 0.62) / 0.38;
      lift += air * edge ** 2;
      if (ripple && ripple.power > 0.001) {
        const d = Math.hypot(u - ripple.x, v - ripple.z) - ripple.front;
        lift += ripple.power * Math.exp(-(d * d) / 5);
      }
      pos.setXYZ(i, u, lift, v);
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return (
    <group position={[pose.x, y, pose.z]} rotation-y={pose.rot}>
      <Contact
        w={w}
        h={h}
        soft={1.1}
        opacity={0.26}
        dx={0.28}
        dz={0.2}
        y={-0.012}
      />
      <mesh geometry={geo} material={front} castShadow receiveShadow />
      <mesh geometry={geo} material={back} receiveShadow />
    </group>
  );
};

const SEG = 420;

/** A paper roll that opens along +x (or away from us when `up`). */
export const Roll: React.FC<{
  width: number;
  length: number;
  /** How much of it is lying flat. */
  open: number;
  map: THREE.Texture;
  x: number;
  z: number;
  up: boolean;
  y?: number;
}> = ({ width, length, open, map, x, z, up, y = 0.05 }) => {
  const [geo, front, back] = useOnce(() => {
    const g = new THREE.PlaneGeometry(1, 1, SEG, 1);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      const s = uv.getX(i);
      const near = uv.getY(i) < 0.5; // the edge closer to us, or to the right
      uv.setXY(i, up ? (near ? 1 : 0) : s, up ? s : near ? 0 : 1);
    }
    return [g, stock(map, THREE.FrontSide), stock(null, THREE.BackSide)];
  });
  if (open <= 0.02) {
    return null;
  }
  const pos = geo.attributes.position;
  const left = Math.max(0, length - open);
  // Paper left on the roll sets its size; the last few centimetres relax flat.
  const R = 0.34 + 0.62 * Math.sqrt(left / length) + (left < 3 ? 3 - left : 0);
  for (let i = 0; i <= SEG; i++) {
    const s = (i / SEG) * length;
    let px = s;
    let py = 0;
    if (s > open) {
      const a = (s - open) / R;
      const r = R * Math.max(0.42, 1 - 0.028 * a);
      px = open + r * Math.sin(a);
      py = R - r * Math.cos(a);
    }
    pos.setXYZ(i, px, py, -width / 2);
    pos.setXYZ(i + SEG + 1, px, py, width / 2);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return (
    <group position={[x, y, z]} rotation-y={up ? Math.PI / 2 : 0}>
      <group position-x={open / 2}>
        <Contact
          w={open}
          h={width}
          soft={0.9}
          opacity={0.24}
          dx={0.2}
          dz={0.16}
          y={-0.03}
        />
      </group>
      <mesh geometry={geo} material={front} castShadow receiveShadow />
      <mesh geometry={geo} material={back} castShadow receiveShadow />
    </group>
  );
};
