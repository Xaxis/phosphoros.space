/**
 * The camera's moves, for any plan's script: hold a shot, then swing to the next. Pure, and free of
 * three.js so the tests can call it.
 */
import type { Timeline } from "./timeline.ts";
import type { Pose, Vec3 } from "./types.ts";

export const RAD = Math.PI / 180;

/** Seconds of playback a camera move takes, ending on the shot's day. */
export const MOVE_SECONDS = 2.4;

export function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function length3(a: Vec3): number {
  return Math.hypot(a[0], a[1], a[2]);
}

export function normalize3(a: Vec3): Vec3 {
  const l = length3(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

/**
 * The camera on a day, from shots in date order. Between two shots it holds the earlier one, then
 * moves to the next over the MOVE_SECONDS of playback that end on that shot's day: the eye swings,
 * and the frame grows or shrinks evenly in scale.
 */
export function directed<S extends { day: number }>(
  shots: S[],
  poseOf: (shot: S, day: number) => Pose,
  timeline: Timeline,
) {
  return (day: number): Pose => {
    const seconds = timeline.secondsAt(day);
    let i = 0;
    while (i + 1 < shots.length && (shots[i + 1] as S).day <= day) i++;
    const current = shots[i] as S;
    const next = shots[i + 1];
    const here = poseOf(current, day);
    if (!next) return here;
    const arrive = timeline.secondsAt(next.day);
    const leave = Math.max(timeline.secondsAt(current.day), arrive - MOVE_SECONDS);
    if (seconds <= leave) return here;
    const u = Math.min(1, (seconds - leave) / Math.max(1e-6, arrive - leave));
    const k = u * u * (3 - 2 * u);
    const there = poseOf(next, day);
    return blend(here, there, k);
  };
}

/** Swing the direction along the great circle, move the target straight, scale the frame evenly. */
export function blend(a: Pose, b: Pose, k: number): Pose {
  const dot = Math.min(
    1,
    Math.max(-1, a.dir[0] * b.dir[0] + a.dir[1] * b.dir[1] + a.dir[2] * b.dir[2]),
  );
  const theta = Math.acos(dot);
  let dir: Vec3;
  if (theta < 1e-4) dir = lerp3(a.dir, b.dir, k);
  else {
    const s = Math.sin(theta);
    const wa = Math.sin((1 - k) * theta) / s;
    const wb = Math.sin(k * theta) / s;
    dir = [
      a.dir[0] * wa + b.dir[0] * wb,
      a.dir[1] * wa + b.dir[1] * wb,
      a.dir[2] * wa + b.dir[2] * wb,
    ];
  }
  let turn = b.skyTurn - a.skyTurn;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  // The far end of a big zoom stays put for longer, so the eye is not dragged across the system.
  const zoom = Math.log(b.frame / a.frame);
  return {
    target: lerp3(a.target, b.target, k),
    dir: normalize3(dir),
    frame: a.frame * Math.exp(zoom * k),
    skyTurn: a.skyTurn + turn * k,
    chapter: k < 0.5 ? a.chapter : b.chapter,
  };
}
