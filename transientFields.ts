import { AttributeRegistry as AttributeRegistryClass } from '@civ-clone/core-civilization/AttributeRegistry';
import Generator from '@civ-clone/core-world-generator/Generator';
import type { Game } from './Game';

export type Saveable = {
  allTransient(): readonly string[];
  sourceClass<T>(): T;
  constructor: { name: string };
};

/**
 * Internal to this package: not part of what it publishes, and not to be imported or changed from outside it.
 *
 * What `Game.inject` fills, by transient field, read by `Game`'s `fill`. Frozen: a package outside the core adds a
 * field with `defineExtension`, which checks it against these. Blunt tables rather than a clever field-name-to-slot mapping: they are
 * greppable this way, and the assertion at the end of `inject` is what keeps them honest as classes change. At module
 * level, and in a module of their own, so that an extension can be refused a field that is already filled here
 * (`defineExtension`) whichever of the two modules is loaded first.
 */

// 1. Collaborators the game holds. `_id` and `_keys` are transient but come
//    from the save rather than from here — they are bookkeeping, and the
//    hydrator sets them alongside the entity's id.
export const COLLABORATORS: Readonly<{
  [field: string]: (game: Game) => unknown;
}> = Object.freeze({
  _additionalDataRegistry: (game) => game.additionalData,
  _advanceRegistry: (game) => game.advances,
  _availableCityBuildItemsRegistry: (game) => game.availableCityBuildItems,
  _availableGovernmentRegistry: (game) => game.availableGovernments,
  _cityBuildRegistry: (game) => game.cityBuilds,
  _cityNamesRegistry: (game) => game.cityNames,
  _cityRegistry: (game) => game.cities,
  _landMassRegistry: (game) => game.landMasses,
  _playerResearchRegistry: (game) => game.playerResearch,
  _playerTreasuryRegistry: (game) => game.playerTreasuries,
  // Two spellings of one thing, both present in the engine.
  _ruleRegistry: (game) => game.rules,
  _rulesRegistry: (game) => game.rules,
  _turn: (game) => game.turn,
  // `core-unit-transport`'s `Transport` mixin, on every ship that can carry
  //  units: the manifests of what each carries, and the rules for stowing.
  _transportRegistry: (game) => game.transports,
  _transportRuleRegistry: (game) => game.rules,
  _unitRegistry: (game) => game.units,
  _workedTileRegistry: (game) => game.workedTiles,
  _year: (game) => game.year,
  // `IRng` is callable, so a `() => number` field takes the game's
  // generator directly and resumes the same stream.
  _randomNumberGenerator: (game) => game.rng,
});

// 2. Caches, which need their *initialiser* rather than a collaborator —
//    the lazy guards are written against it, not against `undefined`.
export const CACHES: Readonly<{ [field: string]: () => unknown }> =
  Object.freeze({
    _cache: () => new Map(),
    _cachedSearch: () => new Map(),
    _neighbours: () => [],
    _tileCache: () => null,
    _valueCache: () => null,
    _yieldCache: () => new Map(),
  });

// 3. Derived from the game *and* the entity's own restored state, so
//    neither table can express them.
export const DERIVED: Readonly<{
  [field: string]: (
    game: Game,
    saveable: Saveable,
    target: Record<string, unknown>
  ) => unknown;
}> = Object.freeze({
  // A civilisation's own attributes are a filtered view of the game's,
  // which is exactly what its constructor builds.
  _attributes: (game, saveable) => {
    const attributes = new AttributeRegistryClass();

    attributes.register(
      ...game.attributes.getByCivilization(saveable.sourceClass())
    );

    return attributes;
  },
  // `World` never exposes its generator and uses it for two things:
  // `generate()`, which a loaded world never calls, and `coordsToIndex`
  // in `get(x, y)`, which depends only on the height and width. The
  // generator's geometry (`getNeighbours`, `distanceFrom`) also depends on
  // the grid, which the world saves as its topology id, so a plain
  // `Generator` built from the saved height, width and topology id agrees
  // with the world it belongs to. The original's class and other options
  // matter only for regenerating.
  //
  // All three are read from the restored fields. `World.onHydrated`, which
  // gives a world saved before topology ids were recorded its `'square'`,
  // has not run yet, so such a world has no id here: it was square, so its
  // generator is made square too.
  _generator: (game, saveable, target) =>
    new Generator(
      (target._height as number) ?? 0,
      (target._width as number) ?? 0,
      { topologyId: (target._topologyId as string) ?? 'square' }
    ),
});

/** Whether the game fills the transient field `field` itself: `_id` and `_keys` come from the save. */
export const filledByGame = (field: string): boolean =>
  field === '_id' ||
  field === '_keys' ||
  field in COLLABORATORS ||
  field in CACHES ||
  field in DERIVED;
