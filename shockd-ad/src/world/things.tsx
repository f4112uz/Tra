import React, { useMemo } from "react";
import * as THREE from "three";
import { LOGO } from "../logo";
import { c, mix } from "../theme";
import { Contact } from "./paper";
import { sunlit, useOnce } from "./Table";

const rounded = (w: number, h: number, r: number) => {
  const s = new THREE.Shape();
  const x = w / 2;
  const y = h / 2;
  s.moveTo(-x + r, -y);
  s.lineTo(x - r, -y);
  s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x, y - r);
  s.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
  s.lineTo(-x + r, y);
  s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-x, -y + r);
  s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
};

export const PHONE = { w: 7.5, h: 15.6, d: 0.84, r: 1.18 };

/** The phone. The same one that brings the message, and the answer. */
export const Phone: React.FC<{
  x: number;
  z: number;
  y?: number;
  rot: number;
  screen: THREE.Texture;
  bright: number;
}> = ({ x, z, y = 0, rot, screen, bright }) => {
  const [body, glass, metal, face] = useOnce(() => {
    const b = 0.16;
    const g = new THREE.ExtrudeGeometry(
      rounded(PHONE.w - 2 * b, PHONE.h - 2 * b, PHONE.r - b),
      {
        depth: PHONE.d - 2 * b,
        bevelEnabled: true,
        bevelSize: b,
        bevelThickness: b,
        bevelSegments: 8,
        curveSegments: 28,
      },
    );
    g.rotateX(-Math.PI / 2).translate(0, b, 0);
    const inset = 0.1;
    const f = new THREE.ShapeGeometry(
      rounded(PHONE.w - 2 * inset, PHONE.h - 2 * inset, PHONE.r - inset),
      28,
    );
    const p = f.attributes.position;
    const uv = f.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      uv.setXY(
        i,
        p.getX(i) / (PHONE.w - 2 * inset) + 0.5,
        p.getY(i) / (PHONE.h - 2 * inset) + 0.5,
      );
    }
    f.rotateX(-Math.PI / 2);
    return [
      g,
      f,
      sunlit(
        new THREE.MeshPhysicalMaterial({
          color: "#3b3a38",
          metalness: 0.85,
          roughness: 0.34,
        }),
      ),
      new THREE.MeshPhysicalMaterial({
        color: "#000000",
        roughness: 0.1,
        envMapIntensity: 0.26,
        emissive: "#ffffff",
        emissiveMap: screen,
      }),
    ] as const;
  });
  face.emissiveIntensity = bright;
  return (
    <group position={[x, y, z]} rotation-y={rot}>
      <group position-y={-y}>
        <Contact
          w={PHONE.w}
          h={PHONE.h}
          r={PHONE.r}
          soft={0.9 + y * 0.5}
          opacity={0.55 / (1 + y * 0.6)}
          dx={0.25 + y * 0.5}
          dz={0.18 + y * 0.3}
          y={0.14}
        />
      </group>
      <mesh geometry={body} material={metal} castShadow receiveShadow />
      <mesh geometry={glass} material={face} position-y={PHONE.d + 0.004} />
    </group>
  );
};

/** A black lacquer pen, tip at the origin, lying back along +x and up. */
export const Pen: React.FC<{
  x: number;
  y: number;
  z: number;
  lean: number;
  turn: number;
}> = ({ x, y, z, lean, turn }) => {
  const [barrel, metal, black, steel] = useOnce(() => {
    const lathe = (pts: [number, number][]) =>
      new THREE.LatheGeometry(
        pts.map(([r, h]) => new THREE.Vector2(r, h)),
        48,
      );
    return [
      lathe([
        [0.27, 1.5],
        [0.36, 2.4],
        [0.43, 4],
        [0.47, 7],
        [0.47, 11],
        [0.43, 13.4],
        [0.34, 14.1],
        [0.16, 14.45],
        [0, 14.5],
      ]),
      lathe([
        [0, 0],
        [0.035, 0.02],
        [0.05, 0.12],
        [0.12, 0.34],
        [0.24, 1.2],
        [0.28, 1.38],
        [0.28, 1.52],
      ]),
      sunlit(
        new THREE.MeshPhysicalMaterial({
          color: "#161615",
          roughness: 0.32,
          clearcoat: 1,
          clearcoatRoughness: 0.12,
        }),
      ),
      sunlit(
        new THREE.MeshPhysicalMaterial({
          color: "#c9c4ba",
          metalness: 1,
          roughness: 0.24,
        }),
      ),
    ] as const;
  });
  return (
    <group position={[x, y, z]} rotation={[0, turn, 0]}>
      <group rotation-z={-lean}>
        <mesh geometry={barrel} material={black} castShadow receiveShadow />
        <mesh geometry={metal} material={steel} castShadow />
        <mesh position={[0, 9.6, 0]} material={steel} castShadow>
          <cylinderGeometry args={[0.485, 0.485, 0.22, 48]} />
        </mesh>
        <mesh position={[0.52, 11.4, 0]} material={steel} castShadow>
          <boxGeometry args={[0.09, 3.7, 0.3]} />
        </mesh>
      </group>
    </group>
  );
};

/** Logo units to centimetres, for a disc of radius 1. */
const u = 1 / 58.6;
const TIPS = LOGO.bolt.map(
  ([x, y]) => [(x - LOGO.disc.x) * u, (LOGO.disc.y - y) * u] as const,
);

/**
 * The line you are asked to sign on. When it is struck, it becomes the bolt
 * from the logo. `k` goes from line (0) to bolt (1).
 */
export const Bolt: React.FC<{
  x: number;
  y: number;
  z: number;
  k: number;
  line: number;
  thin: number;
  size: number;
  depth: number;
  color: THREE.Color;
  /** 0 = paint, 1 = the flat white it has on the screen. */
  flat: number;
}> = ({ x, y, z, k, line, thin, size, depth, color, flat }) => {
  const w = line / 2;
  const from = [
    [w, thin],
    [w * 0.33, -thin],
    [-w * 0.33, -thin],
    [-w, -thin],
    [-w * 0.33, thin],
    [w * 0.33, thin],
  ] as const;
  const pts = TIPS.map(
    ([a, b], i) =>
      [mix(from[i][0], a * size, k), mix(from[i][1], b * size, k)] as const,
  );
  const id = pts.map((p) => p.map((n) => n.toFixed(3)).join()).join(";");
  const geo = useMemo(() => {
    const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
    const b = Math.min(0.09, depth * 0.35);
    return new THREE.ExtrudeGeometry(s, {
      depth: Math.max(0.001, depth - b),
      bevelEnabled: b > 0.012,
      bevelSize: b,
      bevelOffset: -b,
      bevelThickness: b,
      bevelSegments: 4,
    }).rotateX(-Math.PI / 2);
  }, [id, depth]); // eslint-disable-line react-hooks/exhaustive-deps
  const mat = useOnce(() =>
    sunlit(
      new THREE.MeshPhysicalMaterial({
        roughness: 0.5,
        specularIntensity: 0.4,
        clearcoat: 0.25,
        clearcoatRoughness: 0.4,
        emissive: "#ffffff",
      }),
    ),
  );
  mat.color
    .copy(color)
    .multiplyScalar(mix(1, 0.86, Math.min(1, k)))
    .lerp(new THREE.Color("#000000"), flat);
  mat.emissive.set(c.hot).lerp(new THREE.Color("#ffffff"), flat);
  mat.emissiveIntensity = mix(0.05 * Math.min(1, k), 1, flat);
  return (
    <mesh
      geometry={geo}
      material={mat}
      position={[x, y, z]}
      castShadow={depth > 0.06}
    />
  );
};
