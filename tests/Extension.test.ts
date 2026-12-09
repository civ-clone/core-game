import { DataObject } from '@civ-clone/core-data-object/DataObject';
import {
  Extension,
  defineExtension,
  extensionFilling,
  extensionNamed,
} from '../Extension';
import { Game } from '../Game';
import { expect } from 'chai';

class Note extends DataObject {}

// A registry as far as this package cares: something of the package's own, which a game has one of.
class NoteRegistry {
  private _notes: Note[] = [];

  entries(): Note[] {
    return [...this._notes];
  }

  register(...notes: Note[]): void {
    this._notes.push(...notes);
  }
}

const notes = defineExtension('test:notes', {
    create: () => new NoteRegistry(),
    disposition: 'state',
    collaborator: '_noteRegistry',
  }),
  kinds = defineExtension('test:kinds', {
    create: (game: Game) => ({
      game,
      entries: (): unknown[] => [],
    }),
    disposition: 'classes',
  });

describe('Extension', (): void => {
  it('should give each game its own, made when first asked for and the same after', (): void => {
    const a = new Game(),
      b = new Game();

    expect(a.madeExtensions()).to.have.lengthOf(0);

    const registry: NoteRegistry = a.extension(notes);

    expect(registry).to.be.instanceOf(NoteRegistry);
    expect(a.extension(notes)).to.equal(registry);
    expect(b.extension(notes)).to.not.equal(registry);

    registry.register(new Note());

    expect(b.extension(notes).entries()).to.have.lengthOf(0);
  });

  it('should make it with the game it is for', (): void => {
    const game = new Game();

    expect(game.extension(kinds).game).to.equal(game);
  });

  it('should list only those a game has made, in the order they were', (): void => {
    const game = new Game();

    game.extension(kinds);

    expect(game.madeExtensions().map(([extension]) => extension.name)).to.eql([
      'test:kinds',
    ]);

    const registry = game.extension(notes);

    expect(game.madeExtensions()).to.eql([
      [kinds, game.extension(kinds)],
      [notes, registry],
    ]);
  });

  it('should be found by its name and by the field it fills', (): void => {
    expect(extensionNamed('test:notes')).to.equal(notes);
    expect(extensionNamed('test:none')).to.equal(null);
    expect(extensionFilling('_noteRegistry')).to.equal(notes);
    expect(extensionFilling('_cityRegistry')).to.equal(null);
  });

  it('should refuse a name that is not an owner and a part', (): void => {
    [
      'notes',
      ':notes',
      'test:',
      'a:b:c',
      'test: notes',
      'Test:notes',
      'test:city_notes',
      'test:-notes',
      'test-:notes',
      'te--st:notes',
      '-:-',
      '',
    ].forEach((name) =>
      expect(
        () =>
          defineExtension(name, {
            create: () => new NoteRegistry(),
            disposition: 'state',
          }),
        name
      ).to.throw(TypeError, "named '<owner>:<what>'")
    );
  });

  it('should refuse a second definition of a name', (): void => {
    expect(() =>
      defineExtension('test:notes', {
        create: () => new NoteRegistry(),
        disposition: 'state',
      })
    ).to.throw(TypeError, "'test:notes' is already defined");

    expect(extensionNamed('test:notes')).to.equal(notes);
  });

  it('should refuse a disposition that is neither', (): void => {
    expect(() =>
      defineExtension('test:wrong', {
        create: () => new NoteRegistry(),
        disposition: 'definitions' as 'state',
      })
    ).to.throw(TypeError, "'state' or 'classes'");

    expect(extensionNamed('test:wrong')).to.equal(null);
  });

  it('should refuse a field the game fills itself, or another extension does', (): void => {
    ['_cityRegistry', '_unitRegistry', '_workedTileRegistry'].forEach(
      (collaborator) =>
        expect(
          () =>
            defineExtension('test:taken', {
              create: () => new NoteRegistry(),
              disposition: 'state',
              collaborator,
            }),
          collaborator
        ).to.throw(TypeError, 'the game fills that field itself')
    );

    // Nor one that isn't named for the registry it holds: every entity with a field of that name would get it.
    [
      '_registry',
      '_cache',
      '_valueCache',
      'noteRegistry',
      '_id',
      '_Notes',
    ].forEach((collaborator) =>
      expect(
        () =>
          defineExtension('test:taken', {
            create: () => new NoteRegistry(),
            disposition: 'state',
            collaborator,
          }),
        collaborator
      ).to.throw(TypeError, 'the field is named for what it holds')
    );

    expect(() =>
      defineExtension('test:taken', {
        create: () => new NoteRegistry(),
        disposition: 'state',
        collaborator: '_noteRegistry',
      })
    ).to.throw(TypeError, "'test:notes' fills it already");

    expect(extensionNamed('test:taken')).to.equal(null);
  });

  it('should refuse a handle that was not defined', (): void => {
    const forged = new Extension('test:notes', {
      create: () => new NoteRegistry(),
      disposition: 'state',
    });

    expect(() => new Game().extension(forged)).to.throw(
      TypeError,
      "'test:notes' is not an extension this copy of core-game has defined"
    );
    expect(
      () => new Game({}, { extensions: [[forged, new NoteRegistry()]] })
    ).to.throw(
      TypeError,
      'is not an extension this copy of core-game has defined'
    );
  });

  it('should let a game be made with one it is given, and refuse two', (): void => {
    const registry = new NoteRegistry(),
      game = new Game({}, { extensions: [[notes, registry]] });

    expect(game.extension(notes)).to.equal(registry);
    expect(game.madeExtensions()).to.eql([[notes, registry]]);

    expect(
      () =>
        new Game(
          {},
          {
            extensions: [
              [notes, registry],
              [notes, new NoteRegistry()],
            ],
          }
        )
    ).to.throw(TypeError, "'test:notes' was given to this game twice");
  });

  it('should give a loaded entity the game`s own in the field it names', (): void => {
    class Holder extends DataObject {
      static readonly transient = ['_id', '_keys', '_noteRegistry'];
    }

    const game = new Game(),
      entity = Object.create(Holder.prototype);

    game.inject(entity);

    expect(entity._noteRegistry).to.equal(game.extension(notes));
  });

  it('should make none for an entity that names no extension', (): void => {
    class Plain extends DataObject {
      static readonly transient = ['_id', '_keys', '_cityRegistry'];
    }

    const game = new Game();

    game.inject(Object.create(Plain.prototype));

    expect(game.madeExtensions()).to.have.lengthOf(0);
  });

  it('should refuse what is made for a game when it is not what the extension holds', (): void => {
    const map = defineExtension('test:map', {
        create: () => new Map() as unknown as NoteRegistry,
        disposition: 'state',
      }),
      nothing = defineExtension('test:nothing', {
        create: () => undefined as unknown as NoteRegistry,
        disposition: 'classes',
      }),
      game = new Game();

    expect(() => game.extension(map)).to.throw(
      TypeError,
      "'test:map' holds state, so each game's own is a registry, and what was made for this one has no `register`"
    );
    expect(() => game.extension(nothing)).to.throw(
      TypeError,
      'has no `entries`'
    );
    expect(game.madeExtensions()).to.have.lengthOf(0);
    expect(Object.keys(game)).to.not.include('_extensions');
    expect(() => new Game({}, { extensions: [[notes, new Map()]] })).to.throw(
      TypeError,
      'has no `register`'
    );
  });
});
