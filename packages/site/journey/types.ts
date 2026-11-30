/**
 * What every plan's journey shares: the story the model tells, the camera's pose, and the scene a
 * plan draws it in. A plan extends Story with what its own scene needs and supplies the Scene as
 * its module @phosphoros/plan/scene (Venus: plans/venus/web/journey/scene.ts).
 */
import type * as THREE from "three";
import type { Timeline } from "./timeline.ts";

/** One moment the caption names, in date order. */
export interface StoryEvent {
  /** Days since 2027-01-01. */
  day: number;
  /** The date as the site writes it, "June 2032". */
  when: string;
  text: string;
  /** Where the story is: the camera's home for this stretch of it, a key of the plan's chapters. */
  chapter: string;
  /** The technology page it links to, if any. */
  tech?: string;
}

/** A reading the dialog shows beside the scene, from the model's own series. */
export interface Readout {
  id: string;
  label: string;
  /** [day, value] pairs, thinned. */
  points: [number, number][];
  /** How to write a value: kelvin, a pressure, a power. */
  kind: "temperature" | "pressure" | "power" | "share";
  /** Held flat before the first point (true) or shown as not yet started (false). */
  holdBefore: boolean;
}

/** The model's view of the plan, as the journey receives it, from one run of the model. */
export interface Story {
  start: number;
  end: number;
  /** The plan's deadline. A late variant's story runs on past it, to its own last event. */
  deadline: number;
  /**
   * The simulation's last day. It dates an event it never reached at its horizon, past this day:
   * that event did not happen in this variant, and the story leaves it out.
   */
  simulated: number;
  /**
   * The dates the scene's stages hang on, by model id, in days since 2027-01-01. With reduced motion
   * the journey rests on `traj-earth-like`.
   */
  days: Record<string, number>;
  events: StoryEvent[];
  readouts: Readout[];
}

export type Vec3 = [number, number, number];

export interface Pose {
  target: Vec3;
  /** Unit vector from the target to the camera. */
  dir: Vec3;
  /** Scene units the frame must fit. */
  frame: number;
  /** Radians the star sphere turns about +y so a turning close-up sees still stars. */
  skyTurn: number;
  chapter: string;
}

/** A body the wide shots label, while it is small on screen. */
export interface Anchor {
  id: string;
  name: string;
  position: THREE.Vector3;
  radius: number;
}

/** One build of a plan's world on the renderer, for one version of the story. */
export interface SceneWorld {
  scene: THREE.Scene;
  anchors: Anchor[];
  /**
   * Draws a day, with the camera's pose (for what fades with distance). `beat` is how far playback
   * is through a hold on that day (0 to 1), if it is in one.
   */
  apply(
    day: number,
    seconds: number,
    beat: number | undefined,
    pose: Pose,
    camera: THREE.Camera,
    pixel: number,
  ): void;
  dispose(): void;
}

/** What is kept across rebuilds on one canvas (Venus: its maps), freed with the canvas. */
export interface SceneCache {
  dispose(): void;
}

/** What a plan supplies to tell its story in 3D. */
export interface Scene<D extends Story> {
  cache(): SceneCache;
  build(renderer: THREE.WebGLRenderer, data: D, cache: SceneCache, request: () => void): SceneWorld;
  /** The seconds of playback the calendar stops for, by day. */
  holds(data: D): Record<number, number>;
  /** The camera's script. */
  director(data: D, timeline: Timeline): { pose(day: number): Pose };
  /** The camera on what the reader picked to follow (a FOLLOW id of the plan's journey), on a day. */
  follow(data: D): (who: string, day: number) => Pose;
}
