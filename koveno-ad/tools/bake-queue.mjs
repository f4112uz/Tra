/* global URL, console */
/**
 * Simulates the opening pile-up once and saves every position, so the video
 * renders the same way each time. Run: npm run bake
 */
import { readFileSync, writeFileSync } from "node:fs";
import RAPIER from "@dimforge/rapier3d-compat";

await RAPIER.init();
const T = JSON.parse(
  readFileSync(new URL("../src/timeline.json", import.meta.url)),
);
const FPS = T.fps;
const SUB = 4;
const PRE = 1.2;
const G = 42;
const DROP_FROM = 13;
const FALL = Math.sqrt((2 * (DROP_FROM - 1)) / G);

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const between = (a, b) => a + (b - a) * rnd();
const quat = (x, y, z) => {
  const [a, b, d] = [x / 2, y / 2, z / 2];
  const [cx, cy, cz, sx, sy, sz] = [
    Math.cos(a),
    Math.cos(b),
    Math.cos(d),
    Math.sin(a),
    Math.sin(b),
    Math.sin(d),
  ];
  return {
    x: sx * cy * cz + cx * sy * sz,
    y: cx * sy * cz - sx * cy * sz,
    z: cx * cy * sz + sx * sy * cz,
    w: cx * cy * cz - sx * sy * sz,
  };
};

const run = ({ half, front, name }) => {
  seed = 7;
  const world = new RAPIER.World({ x: 0, y: -G, z: 0 });
  world.timestep = 1 / (FPS * SUB);
  const still = (d, x, y, z) =>
    world.createCollider(d.setTranslation(x, y, z).setFriction(0.7));
  still(RAPIER.ColliderDesc.cuboid(60, 1, 60), 0, -1, 0);
  still(RAPIER.ColliderDesc.cuboid(3.4, 1.75, 0.6), 0, 1.75, -1.4); // clock
  still(RAPIER.ColliderDesc.cuboid(60, 20, 1), 0, 20, front + 1); // glass by the lens

  const bodies = [];
  // Ten agents on shift: the gap scene says noon needed thirteen.
  for (let i = 0; i < 10; i++) {
    const x = ((i % 5) - 2) * 1.62 + (i < 5 ? -0.4 : 0.4);
    const b = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(x, 0, i < 5 ? 0.6 : 2.3)
        .setAngularDamping(0.8)
        .setLinearDamping(0.2),
    );
    world.createCollider(
      RAPIER.ColliderDesc.cylinder(0.58, 0.47)
        .setTranslation(0, 0.58, 0)
        .setDensity(1.2)
        .setFriction(0.8),
      b,
    );
    world.createCollider(
      RAPIER.ColliderDesc.ball(0.42).setTranslation(0, 1.44, 0).setDensity(0.5),
      b,
    );
    bodies.push({ kind: "agent", b, from: 0 });
  }

  const hits = [...T.sfx.tickets];
  for (let i = 0; i < 26; i++) hits.push(2.55 + i * 0.036);
  const spots = hits.map((_, i) => {
    if (i < 7) {
      // First arrivals land around the clock so the time stays readable.
      const side = i % 2 ? 1 : -1;
      return [
        side * between(half * 0.62, half * 0.95),
        between(0.6, front - 1.6),
      ];
    }
    return [between(-half, half), between(-0.4, front - 0.9)];
  });

  const total = Math.ceil((T.scenes.queue[1] + 0.1) * FPS);
  const start = -Math.round(PRE * FPS);
  for (let f = start; f <= total; f++) {
    for (let s = 0; s < SUB; s++) {
      const now = f / FPS + s / (FPS * SUB);
      hits.forEach((h, i) => {
        if (bodies.some((o) => o.i === i) || now < h - FALL) return;
        const b = world.createRigidBody(
          RAPIER.RigidBodyDesc.dynamic()
            .setTranslation(spots[i][0], DROP_FROM, spots[i][1])
            .setRotation(
              quat(between(-0.7, 0.2), between(-0.5, 0.5), between(-0.4, 0.4)),
            )
            .setAngvel({
              x: between(-1.5, 1.5),
              y: between(-1, 1),
              z: between(-1.6, 1.6),
            })
            .setLinvel(0, -1, 0)
            .setAngularDamping(1.1)
            .setCcdEnabled(true),
        );
        world.createCollider(
          RAPIER.ColliderDesc.roundCuboid(1.33, 0.41, 0.06, 0.11)
            .setDensity(0.55)
            .setFriction(0.55)
            .setRestitution(0.22),
          b,
        );
        bodies.push({ kind: "bubble", b, i, from: f, frames: [] });
      });
      world.step();
    }
    if (f < 0) continue;
    for (const o of bodies) {
      const p = o.b.translation();
      const q = o.b.rotation();
      if (o.first === undefined) o.first = f;
      (o.frames ??= []).push(
        ...[p.x, p.y, p.z, q.x, q.y, q.z, q.w].map(
          (n) => Math.round(n * 1000) / 1000,
        ),
      );
    }
  }
  const out = bodies.map((o) => ({
    kind: o.kind,
    i: o.i ?? 0,
    from: o.first,
    frames: o.frames,
  }));
  writeFileSync(
    new URL(`../src/baked/${name}.json`, import.meta.url),
    JSON.stringify(out),
  );
  const last = (o) => o.frames.slice(-7);
  console.log(
    name,
    out.length,
    "bodies; agents knocked over:",
    out.filter(
      (o) =>
        o.kind === "agent" &&
        Math.abs(1 - 2 * (last(o)[3] ** 2 + last(o)[5] ** 2)) < 0.7,
    ).length,
    "of 10; highest bubble",
    Math.max(
      ...out.filter((o) => o.kind === "bubble").map((o) => last(o)[1]),
    ).toFixed(1),
  );
};

run({ name: "queue-wide", half: 8.4, front: 7 });
run({ name: "queue-tall", half: 4.7, front: 9 });
