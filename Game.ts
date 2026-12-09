import { AIClientRegistry } from '@civ-clone/core-ai-client/AIClientRegistry';
import { AdditionalDataRegistry } from '@civ-clone/core-data-object/AdditionalDataRegistry';
import { ClassRegistry } from '@civ-clone/core-data-object/ClassRegistry';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { AdvanceRegistry } from '@civ-clone/core-science/AdvanceRegistry';
import { AttributeRegistry } from '@civ-clone/core-civilization/AttributeRegistry';
import { AvailableCityBuildItemsRegistry } from '@civ-clone/core-city-build/AvailableCityBuildItemsRegistry';
import { AvailableDifficultyRegistry } from '@civ-clone/core-difficulty/AvailableDifficultyRegistry';
import { AvailableGovernmentRegistry } from '@civ-clone/core-government/AvailableGovernmentRegistry';
import { AvailableTerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/AvailableTerrainFeatureRegistry';
import { AvailableTileImprovementRegistry } from '@civ-clone/core-tile-improvement/AvailableTileImprovementRegistry';
import { AvailableUnitImprovementRegistry } from '@civ-clone/core-unit-improvement/AvailableUnitImprovementRegistry';
import { AvailableTradeRateRegistry } from '@civ-clone/core-trade-rate/AvailableTradeRateRegistry';
import { CityBuildRegistry } from '@civ-clone/core-city-build/CityBuildRegistry';
import { CityGrowthRegistry } from '@civ-clone/core-city-growth/CityGrowthRegistry';
import { CityImprovementRegistry } from '@civ-clone/core-city-improvement/CityImprovementRegistry';
import { CityNameRegistry } from '@civ-clone/core-civilization/CityNameRegistry';
import { CityRegistry } from '@civ-clone/core-city/CityRegistry';
import { CivilizationRegistry } from '@civ-clone/core-civilization/CivilizationRegistry';
import { ClientRegistry } from '@civ-clone/core-client/ClientRegistry';
import { CurrentPlayerRegistry } from '@civ-clone/core-player/CurrentPlayerRegistry';
import { GameDifficultyRegistry } from '@civ-clone/core-difficulty/GameDifficultyRegistry';
import { GameResultRegistry } from '@civ-clone/core-turn-based-game/GameResultRegistry';
import { GeneratorRegistry } from '@civ-clone/core-world-generator/GeneratorRegistry';
import { GoodyHutRegistry } from '@civ-clone/core-goody-hut/GoodyHutRegistry';
import { Engine } from '@civ-clone/core-engine/Engine';
import {
  Extension,
  assertHolds,
  extensionFilling,
  extensionNamed,
} from './Extension';
import { CACHES, COLLABORATORS, DERIVED, Saveable } from './transientFields';
import { IRng, createRng } from '@civ-clone/core-random';
import { InteractionRegistry } from '@civ-clone/core-diplomacy/InteractionRegistry';
import { LandMassRegistry } from '@civ-clone/core-world/LandMassRegistry';
import { LayoutRegistry } from '@civ-clone/core-spaceship/LayoutRegistry';
import { LeaderRegistry } from '@civ-clone/core-civilization/LeaderRegistry';
import { PathFinderRegistry } from '@civ-clone/core-world-path/PathFinderRegistry';
import { PendingEffectRegistry } from '@civ-clone/core-pending-effect';
import { PlayerGovernmentRegistry } from '@civ-clone/core-government/PlayerGovernmentRegistry';
import { PlayerRegistry } from '@civ-clone/core-player/PlayerRegistry';
import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { PlayerTradeRatesRegistry } from '@civ-clone/core-trade-rate/PlayerTradeRatesRegistry';
import { PlayerTreasuryRegistry } from '@civ-clone/core-treasury/PlayerTreasuryRegistry';
import { PlayerWorldRegistry } from '@civ-clone/core-player-world/PlayerWorldRegistry';
import { RequirementRegistry } from '@civ-clone/core-requirement/RequirementRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import { RuleSetRegistry } from '@civ-clone/core-rule/RuleSetRegistry';
import { SpaceshipRegistry } from '@civ-clone/core-spaceship/SpaceshipRegistry';
import { StrategyNoteRegistry } from '@civ-clone/core-strategy/StrategyNoteRegistry';
import { StrategyRegistry } from '@civ-clone/core-strategy/StrategyRegistry';
import { TerrainFeatureRegistry } from '@civ-clone/core-terrain-feature/TerrainFeatureRegistry';
import { TerrainRegistry } from '@civ-clone/core-terrain/TerrainRegistry';
import { TileImprovementRegistry } from '@civ-clone/core-tile-improvement/TileImprovementRegistry';
import { TraitRegistry } from '@civ-clone/core-civilization/TraitRegistry';
import { TransportRegistry } from '@civ-clone/core-unit-transport/TransportRegistry';
import { Turn } from '@civ-clone/core-turn-based-game/Turn';
import { UnitImprovementRegistry } from '@civ-clone/core-unit-improvement/UnitImprovementRegistry';
import { UnitLossRegistry } from '@civ-clone/core-unit/UnitLossRegistry';
import { UnitRegistry } from '@civ-clone/core-unit/UnitRegistry';
import { WonderRegistry } from '@civ-clone/core-wonder/WonderRegistry';
import { WorkedTileRegistry } from '@civ-clone/core-city/WorkedTileRegistry';
import { WorldPeaceRegistry } from '@civ-clone/core-score/WorldPeaceRegistry';
import { AvailableSpecialistRegistry } from '@civ-clone/core-city/AvailableSpecialistRegistry';
import { SpecialistRegistry } from '@civ-clone/core-city/SpecialistRegistry';
import { TradeRouteRegistry } from '@civ-clone/core-city/TradeRouteRegistry';
import { Year } from '@civ-clone/core-game-year/Year';
import { YieldRegistry } from '@civ-clone/core-yield/YieldRegistry';

/**
 * Everything one game owns. Every slot is a registry or a piece of per-game
 * state that until now existed as a module-level singleton.
 *
 * Singletons are why two games cannot run in one process: they would share
 * every registry and interleave their state. They are also why tests need a
 * `beforeEach` reset, and why loading a save means mutating the running game
 * rather than building a new one beside it.
 *
 * The injection this depends on already existed — every class and every rule
 * factory in the engine already takes its registries as constructor parameters
 * with singleton defaults. What was missing was something to pass.
 */
export type GameSlots = {
  additionalData: AdditionalDataRegistry;
  advances: AdvanceRegistry;
  classes: ClassRegistry;
  aiClients: AIClientRegistry;
  attributes: AttributeRegistry;
  availableCityBuildItems: AvailableCityBuildItemsRegistry;
  availableDifficulties: AvailableDifficultyRegistry;
  availableGovernments: AvailableGovernmentRegistry;
  availableSpecialists: AvailableSpecialistRegistry;
  availableTerrainFeatures: AvailableTerrainFeatureRegistry;
  availableTileImprovements: AvailableTileImprovementRegistry;
  availableTradeRates: AvailableTradeRateRegistry;
  availableUnitImprovements: AvailableUnitImprovementRegistry;
  cities: CityRegistry;
  cityBuilds: CityBuildRegistry;
  cityGrowth: CityGrowthRegistry;
  cityImprovements: CityImprovementRegistry;
  cityNames: CityNameRegistry;
  civilizations: CivilizationRegistry;
  clients: ClientRegistry;
  currentPlayers: CurrentPlayerRegistry;
  difficulty: GameDifficultyRegistry;
  gameResult: GameResultRegistry;
  generators: GeneratorRegistry;
  goodyHuts: GoodyHutRegistry;
  interactions: InteractionRegistry;
  landMasses: LandMassRegistry;
  layouts: LayoutRegistry;
  leaders: LeaderRegistry;
  pathFinders: PathFinderRegistry;
  pendingEffects: PendingEffectRegistry;
  playerGovernments: PlayerGovernmentRegistry;
  playerResearch: PlayerResearchRegistry;
  players: PlayerRegistry;
  playerTradeRates: PlayerTradeRatesRegistry;
  playerTreasuries: PlayerTreasuryRegistry;
  playerWorlds: PlayerWorldRegistry;
  requirements: RequirementRegistry;
  rules: RuleRegistry;
  ruleSets: RuleSetRegistry;
  spaceships: SpaceshipRegistry;
  specialists: SpecialistRegistry;
  strategies: StrategyRegistry;
  strategyNotes: StrategyNoteRegistry;
  terrainFeatures: TerrainFeatureRegistry;
  terrains: TerrainRegistry;
  tileImprovements: TileImprovementRegistry;
  tradeRoutes: TradeRouteRegistry;
  traits: TraitRegistry;
  transports: TransportRegistry;
  unitImprovements: UnitImprovementRegistry;
  unitLosses: UnitLossRegistry;
  units: UnitRegistry;
  wonders: WonderRegistry;
  workedTiles: WorkedTileRegistry;
  worldPeace: WorldPeaceRegistry;
  yields: YieldRegistry;
  engine: Engine;
  rng: IRng;
  turn: Turn;
  year: Year;
};

export class Game {
  readonly additionalData: AdditionalDataRegistry;
  readonly advances: AdvanceRegistry;
  readonly classes: ClassRegistry;
  readonly aiClients: AIClientRegistry;
  readonly attributes: AttributeRegistry;
  readonly availableCityBuildItems: AvailableCityBuildItemsRegistry;
  readonly availableDifficulties: AvailableDifficultyRegistry;
  readonly availableGovernments: AvailableGovernmentRegistry;
  readonly availableSpecialists: AvailableSpecialistRegistry;
  readonly availableTerrainFeatures: AvailableTerrainFeatureRegistry;
  readonly availableTileImprovements: AvailableTileImprovementRegistry;
  readonly availableTradeRates: AvailableTradeRateRegistry;
  readonly availableUnitImprovements: AvailableUnitImprovementRegistry;
  readonly cities: CityRegistry;
  readonly cityBuilds: CityBuildRegistry;
  readonly cityGrowth: CityGrowthRegistry;
  readonly cityImprovements: CityImprovementRegistry;
  readonly cityNames: CityNameRegistry;
  readonly civilizations: CivilizationRegistry;
  readonly clients: ClientRegistry;
  readonly currentPlayers: CurrentPlayerRegistry;
  readonly difficulty: GameDifficultyRegistry;
  readonly gameResult: GameResultRegistry;
  readonly generators: GeneratorRegistry;
  readonly goodyHuts: GoodyHutRegistry;
  readonly interactions: InteractionRegistry;
  readonly landMasses: LandMassRegistry;
  readonly layouts: LayoutRegistry;
  readonly leaders: LeaderRegistry;
  readonly pathFinders: PathFinderRegistry;
  readonly pendingEffects: PendingEffectRegistry;
  readonly playerGovernments: PlayerGovernmentRegistry;
  readonly playerResearch: PlayerResearchRegistry;
  readonly players: PlayerRegistry;
  readonly playerTradeRates: PlayerTradeRatesRegistry;
  readonly playerTreasuries: PlayerTreasuryRegistry;
  readonly playerWorlds: PlayerWorldRegistry;
  readonly requirements: RequirementRegistry;
  readonly rules: RuleRegistry;
  readonly ruleSets: RuleSetRegistry;
  readonly spaceships: SpaceshipRegistry;
  readonly specialists: SpecialistRegistry;
  readonly strategies: StrategyRegistry;
  readonly strategyNotes: StrategyNoteRegistry;
  readonly terrainFeatures: TerrainFeatureRegistry;
  readonly terrains: TerrainRegistry;
  readonly tileImprovements: TileImprovementRegistry;
  readonly tradeRoutes: TradeRouteRegistry;
  readonly traits: TraitRegistry;
  readonly transports: TransportRegistry;
  readonly unitImprovements: UnitImprovementRegistry;
  readonly unitLosses: UnitLossRegistry;
  readonly units: UnitRegistry;
  readonly wonders: WonderRegistry;
  readonly workedTiles: WorkedTileRegistry;
  readonly worldPeace: WorldPeaceRegistry;
  readonly yields: YieldRegistry;
  readonly engine: Engine;
  readonly rng: IRng;
  readonly turn: Turn;
  readonly year: Year;

  // The extensions this game has made its own of (`extension`), by name.
  private readonly _extensions = new Map<string, unknown>();

  /**
   * `adopted` lets a game take ownership of registries that already exist,
   * which is what `defaultGame` uses to wrap the module singletons. Without it
   * the two worlds would diverge: code still importing `instance` and code
   * using `game.cities` would be looking at different registries, and the
   * migration could not be done a package at a time.
   *
   * Constructed with no argument, a game gets its own of everything — which is
   * the point of the exercise.
   *
   * `options.extensions` does for extensions what `adopted` does for slots:
   * each pair is a definition and the registry this game is to have for it, in
   * place of one of its own, as `madeExtensions()` lists them. A game made to
   * load a save into takes the `classes` extensions of the game it is made from
   * this way (`gameForLoad`). Slots alone carry no extension: a game made from
   * `{ ...defaultSlots }` starts with every extension its own, and empty.
   */
  constructor(
    adopted: Partial<GameSlots> = {},
    options: {
      extensions?: Iterable<readonly [Extension<any>, unknown]>;
    } = {}
  ) {
    // `Engine` is per-game too: it carries the event stream a game runs on, so
    // two games sharing one would each see the other's turns start.
    this.engine = adopted.engine ?? new Engine();
    this.rng = adopted.rng ?? createRng(Date.now());
    this.turn = adopted.turn ?? new Turn();

    // `rules` and `rng` are assigned before the registries that take them.
    this.rules = adopted.rules ?? new RuleRegistry();

    // On the game's own turn and rules, so the year a ruleset registers (`Year`, `YearKey`) is the one it answers with
    //  (civ-clone/web-renderer#248).
    this.year = adopted.year ?? new Year(this.turn, this.rules);

    this.additionalData =
      adopted.additionalData ?? new AdditionalDataRegistry();
    this.advances = adopted.advances ?? new AdvanceRegistry();
    this.aiClients = adopted.aiClients ?? new AIClientRegistry();
    this.classes = adopted.classes ?? new ClassRegistry();
    this.attributes = adopted.attributes ?? new AttributeRegistry();
    this.availableCityBuildItems =
      adopted.availableCityBuildItems ?? new AvailableCityBuildItemsRegistry();
    this.availableDifficulties =
      adopted.availableDifficulties ?? new AvailableDifficultyRegistry();
    this.availableGovernments =
      adopted.availableGovernments ?? new AvailableGovernmentRegistry();
    this.availableSpecialists =
      adopted.availableSpecialists ?? new AvailableSpecialistRegistry();
    this.availableTerrainFeatures =
      adopted.availableTerrainFeatures ?? new AvailableTerrainFeatureRegistry();
    this.availableTileImprovements =
      adopted.availableTileImprovements ??
      new AvailableTileImprovementRegistry();
    this.availableUnitImprovements =
      adopted.availableUnitImprovements ??
      new AvailableUnitImprovementRegistry();
    this.availableTradeRates =
      adopted.availableTradeRates ?? new AvailableTradeRateRegistry();
    this.cities = adopted.cities ?? new CityRegistry();
    this.cityBuilds = adopted.cityBuilds ?? new CityBuildRegistry();
    this.cityGrowth = adopted.cityGrowth ?? new CityGrowthRegistry();
    this.cityImprovements =
      adopted.cityImprovements ?? new CityImprovementRegistry();
    this.cityNames = adopted.cityNames ?? new CityNameRegistry(this.rng);
    this.civilizations = adopted.civilizations ?? new CivilizationRegistry();
    this.clients = adopted.clients ?? new ClientRegistry();
    this.currentPlayers = adopted.currentPlayers ?? new CurrentPlayerRegistry();
    this.difficulty = adopted.difficulty ?? new GameDifficultyRegistry();
    this.gameResult = adopted.gameResult ?? new GameResultRegistry();
    this.generators = adopted.generators ?? new GeneratorRegistry();
    this.goodyHuts = adopted.goodyHuts ?? new GoodyHutRegistry();
    this.interactions = adopted.interactions ?? new InteractionRegistry();
    this.landMasses = adopted.landMasses ?? new LandMassRegistry();
    this.layouts = adopted.layouts ?? new LayoutRegistry();
    this.leaders = adopted.leaders ?? new LeaderRegistry();
    this.pathFinders = adopted.pathFinders ?? new PathFinderRegistry();
    this.pendingEffects = adopted.pendingEffects ?? new PendingEffectRegistry();
    this.playerGovernments =
      adopted.playerGovernments ?? new PlayerGovernmentRegistry();
    this.playerResearch =
      adopted.playerResearch ?? new PlayerResearchRegistry();
    this.players = adopted.players ?? new PlayerRegistry();
    this.playerTradeRates =
      adopted.playerTradeRates ?? new PlayerTradeRatesRegistry();
    this.playerTreasuries =
      adopted.playerTreasuries ?? new PlayerTreasuryRegistry();
    this.playerWorlds = adopted.playerWorlds ?? new PlayerWorldRegistry();
    // Its entries' rules go into this game's rules, so the two always belong to the same game: an adopted pair is
    //  adopted together (see `defaultGame`), a fresh game gets a fresh pair, and one adopted without its rules is
    //  refused, as it would make another game's rules (civ-clone/web-renderer#37).
    this.requirements =
      adopted.requirements ?? new RequirementRegistry(this.rules);

    if (this.requirements.ruleRegistry() !== this.rules) {
      throw new Error(
        "A game's requirements must make its own rules: adopt `requirements` together with the `rules` it was built with."
      );
    }

    // The named groups of this game's rules, and what has been chosen in them (civ-clone/web-renderer#158). It switches
    //  the rules it was built with, so the pair belongs together, as `requirements` does: given `rules` alone, a game
    //  takes the rule sets those rules already have (`of`), and not an empty registry of its own beside them, which
    //  would know none of the sets the packages registered.
    this.ruleSets = adopted.ruleSets ?? RuleSetRegistry.of(this.rules);

    if (this.ruleSets.ruleRegistry() !== this.rules) {
      throw new Error(
        "A game's rule sets must switch its own rules: adopt `ruleSets` together with the `rules` it was built with."
      );
    }

    this.spaceships = adopted.spaceships ?? new SpaceshipRegistry();
    this.specialists = adopted.specialists ?? new SpecialistRegistry();
    this.strategies = adopted.strategies ?? new StrategyRegistry(this.rng);
    this.strategyNotes = adopted.strategyNotes ?? new StrategyNoteRegistry();
    this.terrainFeatures =
      adopted.terrainFeatures ?? new TerrainFeatureRegistry();
    this.terrains = adopted.terrains ?? new TerrainRegistry();
    this.tileImprovements =
      adopted.tileImprovements ?? new TileImprovementRegistry();
    this.tradeRoutes = adopted.tradeRoutes ?? new TradeRouteRegistry();
    this.traits = adopted.traits ?? new TraitRegistry();
    this.transports = adopted.transports ?? new TransportRegistry();
    this.unitImprovements =
      adopted.unitImprovements ?? new UnitImprovementRegistry();
    this.unitLosses = adopted.unitLosses ?? new UnitLossRegistry();
    this.units = adopted.units ?? new UnitRegistry();
    this.wonders = adopted.wonders ?? new WonderRegistry();
    this.workedTiles =
      adopted.workedTiles ?? new WorkedTileRegistry(this.rules);
    this.worldPeace = adopted.worldPeace ?? new WorldPeaceRegistry();
    this.yields = adopted.yields ?? new YieldRegistry();

    // Not one of the game's own keys, which stay exactly its slots for anything that reads or spreads them.
    Object.defineProperty(this, '_extensions', { enumerable: false });

    for (const [extension, value] of options.extensions ?? []) {
      this.assertDefined(extension);
      assertHolds(extension, value);

      if (this._extensions.has(extension.name)) {
        throw new TypeError(
          `The extension '${extension.name}' was given to this game twice.`
        );
      }

      this._extensions.set(extension.name, value);
    }
  }

  /**
   * This game's own of an extension (`defineExtension`): made the first time it is asked for, and the same one every
   * time after. A `new Game()` therefore starts with every extension empty, as it does every slot.
   */
  extension<T>(extension: Extension<T>): T {
    this.assertDefined(extension);

    if (!this._extensions.has(extension.name)) {
      const value = extension.create(this);

      assertHolds(extension, value);

      this._extensions.set(extension.name, value);
    }

    return this._extensions.get(extension.name) as T;
  }

  /**
   * The extensions this game has made its own of, each with it, in the order they were made. One only defined, because
   * some module was imported, isn't here until something asks this game for it: saving reads this, so a game that
   * never used a plugin's state writes none of it.
   */
  madeExtensions(): [extension: Extension<unknown>, value: unknown][] {
    return [...this._extensions.keys()].map((name) => [
      extensionNamed(name) as Extension<unknown>,
      this._extensions.get(name),
    ]);
  }

  private assertDefined(extension: Extension<any>): void {
    if (extensionNamed(extension.name) !== extension) {
      throw new TypeError(
        `'${extension.name}' is not an extension this copy of core-game has defined. An extension is made with ` +
          '`defineExtension`, and a handle from a second installed copy of core-game belongs to that copy.'
      );
    }
  }

  /**
   * Re-attach everything a hydrated entity did not get from the save.
   *
   * `stateKeys()` omits every transient field, so an entity rebuilt with
   * `Object.assign(Object.create(Type.prototype), state)` arrives with those
   * fields *absent* — not null, not empty, `undefined`. Three of the four
   * categories below then misbehave, and one of them does so silently: a
   * `Yield` whose `_valueCache` is `undefined` fails the `=== null` guard that
   * would have recomputed it, so `value()` returns `undefined` and every yield
   * in a loaded game reads empty with no error at all. Measured, and written
   * up in `03-save-format.md`.
   *
   * Blunt tables rather than a clever field-name-to-slot mapping: there are
   * twenty-six fields in total, they are greppable this way, and the
   * assertion at the end is what actually keeps this honest as classes change.
   */
  /**
   * Inject a whole hydration's worth of entities.
   *
   * Three sweeps, not one, because an `onHydrated` hook may read any other
   * entity: `City`'s recomputes its fat cross, which asks the world for
   * surrounding tiles, which needs the world's own injected generator. Injected
   * one at a time, a city reached before its world threw inside the hook —
   * after a load that had otherwise succeeded.
   *
   * The assertion runs last for the same reason: a transient field a hook
   * fills is not missing until every hook has had its turn.
   */
  injectAll(entities: Iterable<DataObject>): void {
    const all = [...entities];

    all.forEach((entity: DataObject): void => this.fill(entity));
    all.forEach((entity: DataObject): void => this.hydrated(entity));
    all.forEach((entity: DataObject): void => this.assertInjected(entity));
  }

  inject(entity: DataObject): void {
    this.fill(entity);
    this.hydrated(entity);
    this.assertInjected(entity);
  }

  private fill(entity: DataObject): void {
    // Typed structurally rather than relying on `DataObject`'s own declaration:
    // this package's `node_modules` can hold an older `core-data-object` than
    // the one the renderer resolves, and the compile should not depend on which.
    const saveable = entity as unknown as Saveable;
    const target = entity as unknown as Record<string, unknown>;

    saveable.allTransient().forEach((field: string) => {
      if (field === '_id' || field === '_keys') {
        return;
      }

      if (field in COLLABORATORS) {
        target[field] = COLLABORATORS[field](this);

        return;
      }

      if (field in CACHES) {
        target[field] = CACHES[field]();

        return;
      }

      if (field in DERIVED) {
        target[field] = DERIVED[field](this, saveable, target);

        return;
      }

      // An extension's own registry, for the entities that hold it: made here if this game hasn't one yet, as loading
      //  into a fresh game is the usual first ask.
      const extension = extensionFilling(field);

      if (extension !== null) {
        target[field] = this.extension(extension);
      }
    });
  }

  /**
   * For what a class has to put back itself.
   *
   * `PlayerTile` installs an accessor per registered `AdditionalData`,
   * non-enumerable, so `stateKeys()` never saw them; `City` recomputes its fat
   * cross; and `World` puts the registry back around its restored tiles,
   * because `encode` writes a registry held as a field as a plain array and
   * the class around a collection is the one thing the format cannot record.
   *
   * Those last two were found by playing a loaded game rather than by
   * comparing its bytes — a save can round-trip perfectly and still restore a
   * world whose `tiles()` returns an array iterator.
   */
  private hydrated(entity: DataObject): void {
    const hook = (entity as unknown as { onHydrated?: () => void }).onHydrated;

    if (typeof hook === 'function') {
      hook.call(entity);
    }
  }

  /**
   * The part that matters more than the tables. A field added to a `transient`
   * declaration and not to this method leaves `undefined` behind, which is a
   * wrong answer rather than an error — see `Yield` above. This turns it into
   * a load failure naming the class and the field.
   */
  private assertInjected(entity: DataObject): void {
    const saveable = entity as unknown as {
      allTransient(): readonly string[];
      constructor: { name: string };
    };
    const target = entity as unknown as Record<string, unknown>;

    const missed = saveable
      .allTransient()
      .filter((field: string) => field !== '_id' && field !== '_keys')
      .filter((field: string) => target[field] === undefined);

    if (missed.length > 0) {
      throw new TypeError(
        `Game.inject left ${saveable.constructor.name}.${missed.join(', ')} ` +
          'undefined. A transient field has no source here, so a loaded game ' +
          'would read it as `undefined` rather than fail. Add it to the ' +
          'collaborator, cache or derived table in `transientFields.ts`, or, for a ' +
          'registry a package outside the core owns, name it as the ' +
          '`collaborator` of its `defineExtension`.'
      );
    }
  }
}

export default Game;
