import React from "react";
import * as THREE from "three";
import { FINISH, LOGO, MARK, mix, slab, soften, useOnce } from "./kit";

/** A stroke anywhere on the wall. `bend` is one over the radius it curls around. */
export type Line = {
  x: number;
  y: number;
  z?: number;
  rot: number;
  len: number;
  r: number;
  bend?: number;
};

export const mixLine = (a: Line, b: Line, k: number): Line => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
  z: mix(a.z ?? 0, b.z ?? 0, k),
  rot: mix(a.rot, b.rot, k),
  len: mix(a.len, b.len, k),
  r: mix(a.r, b.r, k),
  bend: mix(a.bend ?? 0, b.bend ?? 0, k),
});

/** Where the three strokes sit when they make the K, for a tile `size` wide. */
export const markLines = (
  size: number,
  x: number,
  y: number,
  lift = 0,
): Line[] => {
  const u = size / 36;
  return LOGO.map((l, i) => {
    const dx = l.to[0] - l.from[0];
    const dy = l.to[1] - l.from[1];
    return {
      x: x + ((l.from[0] + l.to[0]) / 2 - 20) * u,
      y: y + (20 - (l.from[1] + l.to[1]) / 2) * u,
      z: lift + (i === 2 ? (0.4 * size) / MARK : 0),
      rot: i === 0 ? 0 : Math.atan2(-dy, dx) - Math.PI / 2,
      len: (Math.hypot(dx, dy) + 4.6) * u,
      r: size / MARK,
    };
  });
};

const green = new THREE.Color(FINISH.emerald.color as string);

/** A capsule that can stretch and curl. `tint` fades from emerald to another colour. */
export const Stroke: React.FC<{
  line: Line;
  tint?: string;
  tinted?: number;
  flat?: number;
  satin?: boolean;
}> = ({ line, tint = "#ffffff", tinted = 0, flat = 1, satin = false }) => {
  const [geo, rest, turn, mat] = useOnce(() => {
    const g = new THREE.CapsuleGeometry(1, 2, 18, 36, 64);
    return [
      g,
      Float32Array.from(g.attributes.position.array),
      Float32Array.from(g.attributes.normal.array),
      soften(
        new THREE.MeshPhysicalMaterial(FINISH[satin ? "satin" : "emerald"]),
      ),
    ] as const;
  });
  const { r, len, bend = 0 } = line;
  if (len < 0.02) {
    return null;
  }
  const rr = Math.min(r, len / 2);
  const half = len / 2 - rr;
  const pos = geo.attributes.position;
  const nor = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const vx = rest[i * 3] * rr;
    const vy = rest[i * 3 + 1];
    const vz = rest[i * 3 + 2] * rr;
    const y =
      Math.abs(vy) <= 1
        ? vy * half
        : Math.sign(vy) * (half + (Math.abs(vy) - 1) * rr);
    const a = bend * y;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    if (bend < 1e-4) {
      pos.setXYZ(i, vx, y, vz);
    } else {
      const R = 1 / bend;
      pos.setXYZ(i, (R + vx) * cos - R, (R + vx) * sin, vz);
    }
    const nx = turn[i * 3];
    const ny = turn[i * 3 + 1];
    nor.setXYZ(i, nx * cos - ny * sin, nx * sin + ny * cos, turn[i * 3 + 2]);
  }
  pos.needsUpdate = true;
  nor.needsUpdate = true;
  mat.color
    .set(FINISH[satin ? "satin" : "emerald"].color as string)
    .lerp(new THREE.Color(tint), tinted);
  mat.roughness = mix(satin ? 0.62 : 0.24, 0.42, tinted);
  return (
    <mesh
      geometry={geo}
      material={mat}
      frustumCulled={false}
      position={[line.x, line.y, line.z ?? 0]}
      rotation-z={line.rot}
      scale-z={flat}
      castShadow
      receiveShadow
    />
  );
};

const pale = new THREE.Color("#f3f6f4");

/**
 * The green tile behind the K. `on` brings it up out of the wall and fills it
 * with green; on the way out the green goes to the strokes.
 */
export const Tile: React.FC<{
  size: number;
  x: number;
  y: number;
  on: number;
}> = ({ size, x, y, on }) => {
  const [geo, mat] = useOnce(
    () =>
      [
        slab(1, 0.285, 0.2, 0.028),
        soften(
          new THREE.MeshPhysicalMaterial({
            ...FINISH.emerald,
            roughness: 0.3,
            transparent: true,
          }),
        ),
      ] as const,
  );
  if (on <= 0) {
    return null;
  }
  mat.color.copy(pale).lerp(green, Math.min(1, Math.max(0, on * 1.6 - 0.6)));
  mat.opacity = Math.min(1, on * 2.6);
  return (
    <>
      <pointLight
        position={[x - size * 0.75, y + size * 0.7, size * 1.35]}
        intensity={size * size * 1.9 * on}
        decay={2}
      />
      <mesh
        geometry={geo}
        material={mat}
        position={[x, y, mix(-0.42 - size * 0.2, 0, on)]}
        scale={size}
        castShadow
        receiveShadow
      />
    </>
  );
};
