/**
 * The whole model: compute(inputs) runs every module in order and returns every derived number,
 * series and check. Pure: it reads only the inputs it is handed, so it runs the same in the CLI,
 * the site's build and the reader's browser.
 */
import { type Input, Registry } from "@phosphoros/engine/registry";
import { world } from "./world.ts";

export const MODULES = [world];

export function compute(inputs: Map<string, Input>): Registry {
  const r = new Registry(inputs);
  for (const m of MODULES) m(r);
  return r;
}
