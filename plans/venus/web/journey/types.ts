/**
 * The model's view of the plan, as the Venus journey receives it. Built by journey/data.ts from one
 * run of the model: the published one on the home page, the reader's variant in the Explorer.
 */
import type { Story, StoryEvent } from "@phosphoros/site/journey/types";

/** Where the story is: the camera's home for each stretch of it. */
export type Chapter = "earth" | "mercury" | "ceres" | "lattice" | "venus";

/** One moment the caption names, in date order. */
export interface JourneyEvent extends StoryEvent {
  chapter: Chapter;
}

export interface JourneyData extends Story {
  events: JourneyEvent[];
  /** The inputs the worlds' places are computed from (calc's PLACE_INPUTS). */
  elements: Record<string, number>;
  /** The day-by-day simulation, thinned: [day, value] pairs. */
  temperature: [number, number][];
  pressure: [number, number][];
  oxygen: [number, number][];
  pump: [number, number][];
  /** CO₂ left in the air, in Pa: the CO₂ seas hold what has left it. */
  co2: [number, number][];
  /** Share of Venus-strength sunlight the Veil lets through once it opens. */
  dayTransmission: number;
  surfaceTemp: number;
  /** Latitude beyond which the Bricks fall, north and south, in degrees; the canopies keep inside it. */
  dropLatitude: number;
  /** Shares of Venus the finished cryo-continents and the new seas cover. */
  capCover: number;
  seaCover: number;
  /** Doubling times, days: the Foundry on Mercury and the factories on Ceres. */
  foundryDoubling: number;
  ceresDoubling: number;
  /** Where the Petals orbit, AU. */
  latticeInner: number;
  latticeOuter: number;
  /** Sizes against their world's radius: the Veil's disc, a canopy, the Crown's ring and fins. */
  veilRadius: number;
  canopyWidth: number;
  crownRadius: number;
  crownFins: number;
}
