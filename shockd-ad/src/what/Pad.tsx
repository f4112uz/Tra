import React from "react";
import * as THREE from "three";
import { mix, ramp } from "../theme";
import { Contact } from "../world/paper";
import { sunlit, useOnce } from "../world/Table";
import { canvas, texture } from "../world/print";
import { PAGE } from "./pages";

/** How thick the block of paper is, in cm. */
export const THICK = 1.5;
const { w, h } = PAGE;

const stock = (map: THREE.Texture | null, side: THREE.Side) =>
  sunlit(
    new THREE.MeshStandardMaterial({
      color: map ? "#ffffff" : "#f6f1e6",
      map,
      roughness: 0.94,
      side,
    }),
  );

/** The edge of a block of paper: many thin sheets. */
const edges = () => {
  const cv = canvas(256, 128);
  const g = cv.getContext("2d")!;
  g.fillStyle = "#f3eee2";
  g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 64; i++) {
    g.fillStyle = `rgba(96,80,52,${i % 3 ? 0.1 : 0.2})`;
    g.fillRect(0, i * 2, 256, 0.8);
  }
  return texture(cv);
};

/** The tear-off calendar: board, block of paper, cloth strip, two staples. */
export const Pad: React.FC<{ top: THREE.Texture }> = ({ top }) => {
  const [side, face, board, cloth, steel] = useOnce(() => [
    stock(edges(), THREE.FrontSide),
    stock(top, THREE.FrontSide),
    sunlit(
      new THREE.MeshStandardMaterial({ color: "#cfc3ab", roughness: 0.95 }),
    ),
    sunlit(
      new THREE.MeshStandardMaterial({ color: "#1b1b1a", roughness: 0.8 }),
    ),
    sunlit(
      new THREE.MeshPhysicalMaterial({
        color: "#c9c4ba",
        metalness: 1,
        roughness: 0.28,
      }),
    ),
  ]);
  if (face.map !== top) {
    face.map = top;
    face.needsUpdate = true;
  }
  return (
    <group>
      <Contact
        w={w + 0.6}
        h={h + 0.6}
        soft={1.7}
        opacity={0.5}
        dx={0.5}
        dz={0.36}
      />
      <mesh position-y={0.1} material={board} castShadow receiveShadow>
        <boxGeometry args={[w + 0.5, 0.18, h + 0.5]} />
      </mesh>
      <mesh
        position-y={0.19 + (THICK - 0.2) / 2}
        material={[side, side, face, side, side, side]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w, THICK - 0.2, h]} />
      </mesh>
      <mesh
        position={[0, 0.19 + THICK / 2 - 0.05, -h / 2 + PAGE.strip / 2 - 0.06]}
        material={cloth}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[w + 0.12, THICK + 0.02, PAGE.strip]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[
            s * w * 0.27,
            THICK + 0.17,
            -h / 2 + PAGE.strip / 2 - 0.06,
          ]}
          rotation-z={Math.PI / 2}
          material={steel}
          castShadow
        >
          <capsuleGeometry args={[0.06, 1.1, 6, 16]} />
        </mesh>
      ))}
    </group>
  );
};

/** Seconds from the first lift of the corner until the page has gone. */
export const TEAR = 0.78;
/** A page tears along the edge of the cloth strip, so it starts there. */
const FROM = -h / 2 + PAGE.strip - 0.1;
const NX = 36;
const NZ = 72;

/** One page being torn off: it curls up from the near corner, then leaves. */
export const Leaf: React.FC<{
  map: THREE.Texture;
  /** Seconds since the tear began. */
  t: number;
  side: 1 | -1;
  /** Stacks leaves that are in the air together. */
  order: number;
}> = ({ map, t, side, order }) => {
  const [geo, front, back] = useOnce(() => {
    const sheet = new THREE.PlaneGeometry(w, h / 2 - FROM, NX, NZ);
    const uv = sheet.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setY(i, (uv.getY(i) * (h / 2 - FROM)) / h);
    }
    return [
      sheet.rotateX(-Math.PI / 2),
      stock(map, THREE.FrontSide),
      stock(null, THREE.BackSide),
    ] as const;
  });
  if (front.map !== map) {
    front.map = map;
    front.needsUpdate = true;
  }
  const peel = ramp(t, 0, TEAR * 0.8, 0, 1, (n) => n * n * (2.2 - 1.2 * n));
  const go = ramp(t, TEAR * 0.42, TEAR * 0.58, 0, 1, (n) => n * n);
  const loose = ramp(t, TEAR * 0.34, TEAR * 0.09, 0, 0.4);
  const lean = 0.34 * side;
  const nx = Math.sin(lean);
  const nz = Math.cos(lean);
  const far = (w / 2) * Math.abs(nx) + (h / 2) * nz;
  const line = mix(far + 0.2, -far * 0.92, peel);
  const R = mix(1.5, 2.7, peel);
  const top = Math.PI * 0.94;
  const pos = geo.attributes.position;
  for (let j = 0, i = 0; j <= NZ; j++) {
    for (let k = 0; k <= NX; k++, i++) {
      const u = (k / NX - 0.5) * w;
      const v = mix(FROM, h / 2, j / NZ);
      const s = u * nx + v * nz;
      let to = s;
      let up = 0;
      if (s > line) {
        const a = Math.min(top, (s - line) / R);
        const rest = s - line - a * R;
        to = line + R * Math.sin(a) + rest * Math.cos(a);
        up = R * (1 - Math.cos(a)) + rest * Math.sin(a);
      }
      pos.setXYZ(i, u + (to - s) * nx, up, v + (to - s) * nz);
    }
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return (
    <group
      position={[
        go * side * -9,
        THICK + 0.012 + order * 0.05 + loose + go * 9,
        go * -58,
      ]}
      rotation-y={go * 0.34 * side}
    >
      <mesh geometry={geo} material={front} castShadow receiveShadow />
      <mesh geometry={geo} material={back} castShadow receiveShadow />
    </group>
  );
};
