import { createEngine } from './engine.js';
import { createSea } from './sea.js';
import { createSlides } from './slides.js';
import { createCity } from './city.js';
import { createOrbit } from './orbit.js';
import { createDomino } from './domino.js';
import { createGate } from './gate.js';
import { createPlay } from './play.js';
import { createMountain } from './mountain.js';
import { createFinale } from './finale.js';

const WORLDS = {
  sea: createSea, slides: createSlides, city: createCity, orbit: createOrbit, domino: createDomino,
  gate: createGate, play: createPlay, mountain: createMountain, finale: createFinale,
};

export function createWorlds({ canvas, onUnavailable, holdIntro }) {
  const sections = Array.from(document.querySelectorAll('[data-world]')).map((el) => ({
    el,
    name: el.dataset.world,
    edge: el.dataset.edge,
    create(ctx) {
      const world = WORLDS[el.dataset.world](ctx);
      if (holdIntro && world.intro) world.intro.k = 0;
      return world;
    },
  }));
  return createEngine({ canvas, sections, onUnavailable });
}
