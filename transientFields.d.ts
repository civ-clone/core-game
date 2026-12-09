import type { Game } from './Game';
export type Saveable = {
  allTransient(): readonly string[];
  sourceClass<T>(): T;
  constructor: {
    name: string;
  };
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
export declare const COLLABORATORS: Readonly<{
  [field: string]: (game: Game) => unknown;
}>;
export declare const CACHES: Readonly<{
  [field: string]: () => unknown;
}>;
export declare const DERIVED: Readonly<{
  [field: string]: (
    game: Game,
    saveable: Saveable,
    target: Record<string, unknown>
  ) => unknown;
}>;
/** Whether the game fills the transient field `field` itself: `_id` and `_keys` come from the save. */
export declare const filledByGame: (field: string) => boolean;
