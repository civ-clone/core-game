import type { DataObject } from '@civ-clone/core-data-object/DataObject';
import type { Game } from './Game';
import { filledByGame } from './transientFields';

/**
 * What an extension holds, for the purposes of saving, as `core-save-game` classifies a game's own slots:
 *
 * - `state`: a registry of runtime entities. Its membership is saved and restored with the game's.
 * - `classes`: a registry of constructors, which a plugin fills for a game as it is set up. Nothing of it is saved; a game made to
 *   load into carries it over, and its classes can be named by a save.
 */
export type ExtensionDisposition = 'state' | 'classes';

/** What a `state` extension is: a registry of entities, which saving lists and loading puts back. */
export type StateRegistry = {
  entries(): DataObject[];
  register(...entries: any[]): void;
};

/** What a `classes` extension is: a registry of constructors, which a save can name. */
export type ClassesRegistry = {
  entries(): unknown[];
};

export type ExtensionOptions<T> = {
  /**
   * Makes one game's own: called once per game, the first time that game is asked for it. That can be part-way
   * through a load, for an entity that holds it, when the game's registries are still empty: make it, and read
   * nothing.
   */
  create: (game: Game) => T;
  disposition: ExtensionDisposition;
  /**
   * The transient field a loaded entity gets this game's own back in (`_cityReligionRegistry`), as `Game.inject` gives
   * it the game's own registries. Optional: an entity that holds no reference to it needs none.
   *
   * Every loaded entity that declares a transient field of this name gets it, whichever package its class is from, so
   * the name carries the owner's noun and ends in `Registry`: `_cityReligionRegistry`, never `_registry`.
   */
  collaborator?: string;
};

/**
 * A piece of a game that a package outside the core owns: a registry the game has one of, which the package defines
 * once, as it is imported, and asks any game for with `game.extension(handle)`.
 *
 * The handle carries the type, so asking needs no cast. Only a handle `defineExtension` made is one: a game refuses
 * any other, and `extensionNamed` finds the handle a save's name stands for.
 */
export class Extension<T> {
  readonly name: string;
  readonly disposition: ExtensionDisposition;
  readonly collaborator: string | null;
  readonly create: (game: Game) => T;

  /** @internal Made by `defineExtension` only: one made any other way is no definition, and no game will take it. */
  constructor(name: string, options: ExtensionOptions<T>) {
    this.name = name;
    this.disposition = options.disposition;
    this.collaborator = options.collaborator ?? null;
    this.create = options.create;
  }
}

const definitions = new Map<string, Extension<unknown>>(),
  // By the transient field each fills, for those that fill one.
  collaborators = new Map<string, Extension<unknown>>();

/**
 * Defines an extension, once, as the module that owns it is imported.
 *
 * `name` is `<owner>:<what>` (`religion:city-religions`), each part words of lower case and digits joined by single
 * hyphens. The owner is the plugin the extension belongs to, by the name it is known by (an add-on's id, or else its
 * package's name without the scope, with any `.` or `_` as a hyphen), so that two plugins can't meet on a name. The `:` keeps it apart from every slot of the game's own. It is the name a
 * save records the extension's membership under, so it can't change once a save has it.
 *
 * A `state` extension is a registry of entities (`entries()` and `register()`), and a `classes` one a registry of
 * constructors (`entries()`): anything else a plugin keeps per game is held as an entity in a `state` registry, which
 * is what makes it saveable.
 *
 * The disposition is written where the extension is defined (`disposition: 'state'`): it picks which of the two the
 * registry has to be, so one held in a variable typed as either won't compile.
 *
 * Refused: a name of another shape, a second definition of a name, and a collaborator field of another shape or one
 * that the game or another extension already fills. A second definition is what two copies of one package look like,
 * and two copies are two sets of classes, so it is refused and not quietly shared.
 */
export function defineExtension<T extends StateRegistry>(
  name: string,
  options: ExtensionOptions<T> & { disposition: 'state' }
): Extension<T>;
export function defineExtension<T extends ClassesRegistry>(
  name: string,
  options: ExtensionOptions<T> & { disposition: 'classes' }
): Extension<T>;
export function defineExtension<T>(
  name: string,
  options: ExtensionOptions<T>
): Extension<T> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*:[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
    throw new TypeError(
      `An extension is named '<owner>:<what>', in lower case, digits and hyphens, and '${name}' isn't.`
    );
  }

  if (definitions.has(name)) {
    throw new TypeError(
      `The extension '${name}' is already defined. Is the package that defines it installed twice?`
    );
  }

  if (options.disposition !== 'state' && options.disposition !== 'classes') {
    throw new TypeError(
      `The extension '${name}' must hold 'state' or 'classes', not '${String(
        options.disposition
      )}'.`
    );
  }

  const { collaborator } = options;

  if (collaborator !== undefined) {
    if (!/^_[a-z][A-Za-z0-9]*Registry$/.test(collaborator)) {
      throw new TypeError(
        `The extension '${name}' can't fill '${collaborator}': the field is named for what it holds, as ` +
          "'_cityReligionRegistry' is."
      );
    }

    if (filledByGame(collaborator)) {
      throw new TypeError(
        `The extension '${name}' can't fill '${collaborator}': the game fills that field itself.`
      );
    }

    const taken = collaborators.get(collaborator);

    if (taken !== undefined) {
      throw new TypeError(
        `The extension '${name}' can't fill '${collaborator}': '${taken.name}' fills it already.`
      );
    }
  }

  const extension = new Extension<T>(name, options);

  definitions.set(name, extension as Extension<unknown>);

  if (collaborator !== undefined) {
    collaborators.set(collaborator, extension as Extension<unknown>);
  }

  return extension;
}

/**
 * @internal For `Game` alone.
 *
 * Refuses a value that isn't what its extension's disposition says it is, when a game makes or is given it: found
 * here, a mistake is an error where the plugin is written, and not a game that can't be saved.
 */
export const assertHolds = (
  extension: Extension<unknown>,
  value: unknown
): void => {
  const wanted =
      extension.disposition === 'state' ? ['entries', 'register'] : ['entries'],
    // An object with the methods: a function that has them is no registry to the code that saves it.
    missing = wanted.filter(
      (method) =>
        typeof value !== 'object' ||
        value === null ||
        typeof (value as { [method: string]: unknown })[method] !== 'function'
    );

  if (missing.length > 0) {
    throw new TypeError(
      `The extension '${extension.name}' holds ${extension.disposition}, so each game's own is a registry, and ` +
        `what was made for this one has no \`${missing.join('` or `')}\`.`
    );
  }
};

/** The extension defined as `name`, for a save that names it: none, when nothing imported defines it. */
export const extensionNamed = (name: string): Extension<unknown> | null =>
  definitions.get(name) ?? null;

/** @internal For `Game` alone: the extension that fills the transient field `field` of a loaded entity, if one does. */
export const extensionFilling = (field: string): Extension<unknown> | null =>
  collaborators.get(field) ?? null;

export default defineExtension;
