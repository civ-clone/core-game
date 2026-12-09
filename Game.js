"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Game = void 0;
const AIClientRegistry_1 = require("@civ-clone/core-ai-client/AIClientRegistry");
const AdditionalDataRegistry_1 = require("@civ-clone/core-data-object/AdditionalDataRegistry");
const ClassRegistry_1 = require("@civ-clone/core-data-object/ClassRegistry");
const AdvanceRegistry_1 = require("@civ-clone/core-science/AdvanceRegistry");
const AttributeRegistry_1 = require("@civ-clone/core-civilization/AttributeRegistry");
const AvailableCityBuildItemsRegistry_1 = require("@civ-clone/core-city-build/AvailableCityBuildItemsRegistry");
const AvailableDifficultyRegistry_1 = require("@civ-clone/core-difficulty/AvailableDifficultyRegistry");
const AvailableGovernmentRegistry_1 = require("@civ-clone/core-government/AvailableGovernmentRegistry");
const AvailableTerrainFeatureRegistry_1 = require("@civ-clone/core-terrain-feature/AvailableTerrainFeatureRegistry");
const AvailableTileImprovementRegistry_1 = require("@civ-clone/core-tile-improvement/AvailableTileImprovementRegistry");
const AvailableUnitImprovementRegistry_1 = require("@civ-clone/core-unit-improvement/AvailableUnitImprovementRegistry");
const AvailableTradeRateRegistry_1 = require("@civ-clone/core-trade-rate/AvailableTradeRateRegistry");
const CityBuildRegistry_1 = require("@civ-clone/core-city-build/CityBuildRegistry");
const CityGrowthRegistry_1 = require("@civ-clone/core-city-growth/CityGrowthRegistry");
const CityImprovementRegistry_1 = require("@civ-clone/core-city-improvement/CityImprovementRegistry");
const CityNameRegistry_1 = require("@civ-clone/core-civilization/CityNameRegistry");
const CityRegistry_1 = require("@civ-clone/core-city/CityRegistry");
const CivilizationRegistry_1 = require("@civ-clone/core-civilization/CivilizationRegistry");
const ClientRegistry_1 = require("@civ-clone/core-client/ClientRegistry");
const CurrentPlayerRegistry_1 = require("@civ-clone/core-player/CurrentPlayerRegistry");
const GameDifficultyRegistry_1 = require("@civ-clone/core-difficulty/GameDifficultyRegistry");
const GameResultRegistry_1 = require("@civ-clone/core-turn-based-game/GameResultRegistry");
const GeneratorRegistry_1 = require("@civ-clone/core-world-generator/GeneratorRegistry");
const GoodyHutRegistry_1 = require("@civ-clone/core-goody-hut/GoodyHutRegistry");
const Engine_1 = require("@civ-clone/core-engine/Engine");
const Extension_1 = require("./Extension");
const transientFields_1 = require("./transientFields");
const core_random_1 = require("@civ-clone/core-random");
const InteractionRegistry_1 = require("@civ-clone/core-diplomacy/InteractionRegistry");
const LandMassRegistry_1 = require("@civ-clone/core-world/LandMassRegistry");
const LayoutRegistry_1 = require("@civ-clone/core-spaceship/LayoutRegistry");
const LeaderRegistry_1 = require("@civ-clone/core-civilization/LeaderRegistry");
const PathFinderRegistry_1 = require("@civ-clone/core-world-path/PathFinderRegistry");
const core_pending_effect_1 = require("@civ-clone/core-pending-effect");
const PlayerGovernmentRegistry_1 = require("@civ-clone/core-government/PlayerGovernmentRegistry");
const PlayerRegistry_1 = require("@civ-clone/core-player/PlayerRegistry");
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const PlayerTradeRatesRegistry_1 = require("@civ-clone/core-trade-rate/PlayerTradeRatesRegistry");
const PlayerTreasuryRegistry_1 = require("@civ-clone/core-treasury/PlayerTreasuryRegistry");
const PlayerWorldRegistry_1 = require("@civ-clone/core-player-world/PlayerWorldRegistry");
const RequirementRegistry_1 = require("@civ-clone/core-requirement/RequirementRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const RuleSetRegistry_1 = require("@civ-clone/core-rule/RuleSetRegistry");
const SpaceshipRegistry_1 = require("@civ-clone/core-spaceship/SpaceshipRegistry");
const StrategyNoteRegistry_1 = require("@civ-clone/core-strategy/StrategyNoteRegistry");
const StrategyRegistry_1 = require("@civ-clone/core-strategy/StrategyRegistry");
const TerrainFeatureRegistry_1 = require("@civ-clone/core-terrain-feature/TerrainFeatureRegistry");
const TerrainRegistry_1 = require("@civ-clone/core-terrain/TerrainRegistry");
const TileImprovementRegistry_1 = require("@civ-clone/core-tile-improvement/TileImprovementRegistry");
const TraitRegistry_1 = require("@civ-clone/core-civilization/TraitRegistry");
const TransportRegistry_1 = require("@civ-clone/core-unit-transport/TransportRegistry");
const Turn_1 = require("@civ-clone/core-turn-based-game/Turn");
const UnitImprovementRegistry_1 = require("@civ-clone/core-unit-improvement/UnitImprovementRegistry");
const UnitLossRegistry_1 = require("@civ-clone/core-unit/UnitLossRegistry");
const UnitRegistry_1 = require("@civ-clone/core-unit/UnitRegistry");
const WonderRegistry_1 = require("@civ-clone/core-wonder/WonderRegistry");
const WorkedTileRegistry_1 = require("@civ-clone/core-city/WorkedTileRegistry");
const WorldPeaceRegistry_1 = require("@civ-clone/core-score/WorldPeaceRegistry");
const AvailableSpecialistRegistry_1 = require("@civ-clone/core-city/AvailableSpecialistRegistry");
const SpecialistRegistry_1 = require("@civ-clone/core-city/SpecialistRegistry");
const TradeRouteRegistry_1 = require("@civ-clone/core-city/TradeRouteRegistry");
const Year_1 = require("@civ-clone/core-game-year/Year");
const YieldRegistry_1 = require("@civ-clone/core-yield/YieldRegistry");
class Game {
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
    constructor(adopted = {}, options = {}) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8, _9, _10, _11, _12, _13, _14, _15, _16, _17, _18, _19, _20, _21, _22, _23, _24, _25, _26, _27, _28, _29, _30, _31, _32, _33, _34, _35, _36, _37;
        // The extensions this game has made its own of (`extension`), by name.
        this._extensions = new Map();
        // `Engine` is per-game too: it carries the event stream a game runs on, so
        // two games sharing one would each see the other's turns start.
        this.engine = (_a = adopted.engine) !== null && _a !== void 0 ? _a : new Engine_1.Engine();
        this.rng = (_b = adopted.rng) !== null && _b !== void 0 ? _b : (0, core_random_1.createRng)(Date.now());
        this.turn = (_c = adopted.turn) !== null && _c !== void 0 ? _c : new Turn_1.Turn();
        // `rules` and `rng` are assigned before the registries that take them.
        this.rules = (_d = adopted.rules) !== null && _d !== void 0 ? _d : new RuleRegistry_1.RuleRegistry();
        // On the game's own turn and rules, so the year a ruleset registers (`Year`, `YearKey`) is the one it answers with
        //  (civ-clone/web-renderer#248).
        this.year = (_e = adopted.year) !== null && _e !== void 0 ? _e : new Year_1.Year(this.turn, this.rules);
        this.additionalData =
            (_f = adopted.additionalData) !== null && _f !== void 0 ? _f : new AdditionalDataRegistry_1.AdditionalDataRegistry();
        this.advances = (_g = adopted.advances) !== null && _g !== void 0 ? _g : new AdvanceRegistry_1.AdvanceRegistry();
        this.aiClients = (_h = adopted.aiClients) !== null && _h !== void 0 ? _h : new AIClientRegistry_1.AIClientRegistry();
        this.classes = (_j = adopted.classes) !== null && _j !== void 0 ? _j : new ClassRegistry_1.ClassRegistry();
        this.attributes = (_k = adopted.attributes) !== null && _k !== void 0 ? _k : new AttributeRegistry_1.AttributeRegistry();
        this.availableCityBuildItems =
            (_l = adopted.availableCityBuildItems) !== null && _l !== void 0 ? _l : new AvailableCityBuildItemsRegistry_1.AvailableCityBuildItemsRegistry();
        this.availableDifficulties =
            (_m = adopted.availableDifficulties) !== null && _m !== void 0 ? _m : new AvailableDifficultyRegistry_1.AvailableDifficultyRegistry();
        this.availableGovernments =
            (_o = adopted.availableGovernments) !== null && _o !== void 0 ? _o : new AvailableGovernmentRegistry_1.AvailableGovernmentRegistry();
        this.availableSpecialists =
            (_p = adopted.availableSpecialists) !== null && _p !== void 0 ? _p : new AvailableSpecialistRegistry_1.AvailableSpecialistRegistry();
        this.availableTerrainFeatures =
            (_q = adopted.availableTerrainFeatures) !== null && _q !== void 0 ? _q : new AvailableTerrainFeatureRegistry_1.AvailableTerrainFeatureRegistry();
        this.availableTileImprovements =
            (_r = adopted.availableTileImprovements) !== null && _r !== void 0 ? _r : new AvailableTileImprovementRegistry_1.AvailableTileImprovementRegistry();
        this.availableUnitImprovements =
            (_s = adopted.availableUnitImprovements) !== null && _s !== void 0 ? _s : new AvailableUnitImprovementRegistry_1.AvailableUnitImprovementRegistry();
        this.availableTradeRates =
            (_t = adopted.availableTradeRates) !== null && _t !== void 0 ? _t : new AvailableTradeRateRegistry_1.AvailableTradeRateRegistry();
        this.cities = (_u = adopted.cities) !== null && _u !== void 0 ? _u : new CityRegistry_1.CityRegistry();
        this.cityBuilds = (_v = adopted.cityBuilds) !== null && _v !== void 0 ? _v : new CityBuildRegistry_1.CityBuildRegistry();
        this.cityGrowth = (_w = adopted.cityGrowth) !== null && _w !== void 0 ? _w : new CityGrowthRegistry_1.CityGrowthRegistry();
        this.cityImprovements =
            (_x = adopted.cityImprovements) !== null && _x !== void 0 ? _x : new CityImprovementRegistry_1.CityImprovementRegistry();
        this.cityNames = (_y = adopted.cityNames) !== null && _y !== void 0 ? _y : new CityNameRegistry_1.CityNameRegistry(this.rng);
        this.civilizations = (_z = adopted.civilizations) !== null && _z !== void 0 ? _z : new CivilizationRegistry_1.CivilizationRegistry();
        this.clients = (_0 = adopted.clients) !== null && _0 !== void 0 ? _0 : new ClientRegistry_1.ClientRegistry();
        this.currentPlayers = (_1 = adopted.currentPlayers) !== null && _1 !== void 0 ? _1 : new CurrentPlayerRegistry_1.CurrentPlayerRegistry();
        this.difficulty = (_2 = adopted.difficulty) !== null && _2 !== void 0 ? _2 : new GameDifficultyRegistry_1.GameDifficultyRegistry();
        this.gameResult = (_3 = adopted.gameResult) !== null && _3 !== void 0 ? _3 : new GameResultRegistry_1.GameResultRegistry();
        this.generators = (_4 = adopted.generators) !== null && _4 !== void 0 ? _4 : new GeneratorRegistry_1.GeneratorRegistry();
        this.goodyHuts = (_5 = adopted.goodyHuts) !== null && _5 !== void 0 ? _5 : new GoodyHutRegistry_1.GoodyHutRegistry();
        this.interactions = (_6 = adopted.interactions) !== null && _6 !== void 0 ? _6 : new InteractionRegistry_1.InteractionRegistry();
        this.landMasses = (_7 = adopted.landMasses) !== null && _7 !== void 0 ? _7 : new LandMassRegistry_1.LandMassRegistry();
        this.layouts = (_8 = adopted.layouts) !== null && _8 !== void 0 ? _8 : new LayoutRegistry_1.LayoutRegistry();
        this.leaders = (_9 = adopted.leaders) !== null && _9 !== void 0 ? _9 : new LeaderRegistry_1.LeaderRegistry();
        this.pathFinders = (_10 = adopted.pathFinders) !== null && _10 !== void 0 ? _10 : new PathFinderRegistry_1.PathFinderRegistry();
        this.pendingEffects = (_11 = adopted.pendingEffects) !== null && _11 !== void 0 ? _11 : new core_pending_effect_1.PendingEffectRegistry();
        this.playerGovernments =
            (_12 = adopted.playerGovernments) !== null && _12 !== void 0 ? _12 : new PlayerGovernmentRegistry_1.PlayerGovernmentRegistry();
        this.playerResearch =
            (_13 = adopted.playerResearch) !== null && _13 !== void 0 ? _13 : new PlayerResearchRegistry_1.PlayerResearchRegistry();
        this.players = (_14 = adopted.players) !== null && _14 !== void 0 ? _14 : new PlayerRegistry_1.PlayerRegistry();
        this.playerTradeRates =
            (_15 = adopted.playerTradeRates) !== null && _15 !== void 0 ? _15 : new PlayerTradeRatesRegistry_1.PlayerTradeRatesRegistry();
        this.playerTreasuries =
            (_16 = adopted.playerTreasuries) !== null && _16 !== void 0 ? _16 : new PlayerTreasuryRegistry_1.PlayerTreasuryRegistry();
        this.playerWorlds = (_17 = adopted.playerWorlds) !== null && _17 !== void 0 ? _17 : new PlayerWorldRegistry_1.PlayerWorldRegistry();
        // Its entries' rules go into this game's rules, so the two always belong to the same game: an adopted pair is
        //  adopted together (see `defaultGame`), a fresh game gets a fresh pair, and one adopted without its rules is
        //  refused, as it would make another game's rules (civ-clone/web-renderer#37).
        this.requirements =
            (_18 = adopted.requirements) !== null && _18 !== void 0 ? _18 : new RequirementRegistry_1.RequirementRegistry(this.rules);
        if (this.requirements.ruleRegistry() !== this.rules) {
            throw new Error("A game's requirements must make its own rules: adopt `requirements` together with the `rules` it was built with.");
        }
        // The named groups of this game's rules, and what has been chosen in them (civ-clone/web-renderer#158). It switches
        //  the rules it was built with, so the pair belongs together, as `requirements` does: given `rules` alone, a game
        //  takes the rule sets those rules already have (`of`), and not an empty registry of its own beside them, which
        //  would know none of the sets the packages registered.
        this.ruleSets = (_19 = adopted.ruleSets) !== null && _19 !== void 0 ? _19 : RuleSetRegistry_1.RuleSetRegistry.of(this.rules);
        if (this.ruleSets.ruleRegistry() !== this.rules) {
            throw new Error("A game's rule sets must switch its own rules: adopt `ruleSets` together with the `rules` it was built with.");
        }
        this.spaceships = (_20 = adopted.spaceships) !== null && _20 !== void 0 ? _20 : new SpaceshipRegistry_1.SpaceshipRegistry();
        this.specialists = (_21 = adopted.specialists) !== null && _21 !== void 0 ? _21 : new SpecialistRegistry_1.SpecialistRegistry();
        this.strategies = (_22 = adopted.strategies) !== null && _22 !== void 0 ? _22 : new StrategyRegistry_1.StrategyRegistry(this.rng);
        this.strategyNotes = (_23 = adopted.strategyNotes) !== null && _23 !== void 0 ? _23 : new StrategyNoteRegistry_1.StrategyNoteRegistry();
        this.terrainFeatures =
            (_24 = adopted.terrainFeatures) !== null && _24 !== void 0 ? _24 : new TerrainFeatureRegistry_1.TerrainFeatureRegistry();
        this.terrains = (_25 = adopted.terrains) !== null && _25 !== void 0 ? _25 : new TerrainRegistry_1.TerrainRegistry();
        this.tileImprovements =
            (_26 = adopted.tileImprovements) !== null && _26 !== void 0 ? _26 : new TileImprovementRegistry_1.TileImprovementRegistry();
        this.tradeRoutes = (_27 = adopted.tradeRoutes) !== null && _27 !== void 0 ? _27 : new TradeRouteRegistry_1.TradeRouteRegistry();
        this.traits = (_28 = adopted.traits) !== null && _28 !== void 0 ? _28 : new TraitRegistry_1.TraitRegistry();
        this.transports = (_29 = adopted.transports) !== null && _29 !== void 0 ? _29 : new TransportRegistry_1.TransportRegistry();
        this.unitImprovements =
            (_30 = adopted.unitImprovements) !== null && _30 !== void 0 ? _30 : new UnitImprovementRegistry_1.UnitImprovementRegistry();
        this.unitLosses = (_31 = adopted.unitLosses) !== null && _31 !== void 0 ? _31 : new UnitLossRegistry_1.UnitLossRegistry();
        this.units = (_32 = adopted.units) !== null && _32 !== void 0 ? _32 : new UnitRegistry_1.UnitRegistry();
        this.wonders = (_33 = adopted.wonders) !== null && _33 !== void 0 ? _33 : new WonderRegistry_1.WonderRegistry();
        this.workedTiles =
            (_34 = adopted.workedTiles) !== null && _34 !== void 0 ? _34 : new WorkedTileRegistry_1.WorkedTileRegistry(this.rules);
        this.worldPeace = (_35 = adopted.worldPeace) !== null && _35 !== void 0 ? _35 : new WorldPeaceRegistry_1.WorldPeaceRegistry();
        this.yields = (_36 = adopted.yields) !== null && _36 !== void 0 ? _36 : new YieldRegistry_1.YieldRegistry();
        // Not one of the game's own keys, which stay exactly its slots for anything that reads or spreads them.
        Object.defineProperty(this, '_extensions', { enumerable: false });
        for (const [extension, value] of (_37 = options.extensions) !== null && _37 !== void 0 ? _37 : []) {
            this.assertDefined(extension);
            (0, Extension_1.assertHolds)(extension, value);
            if (this._extensions.has(extension.name)) {
                throw new TypeError(`The extension '${extension.name}' was given to this game twice.`);
            }
            this._extensions.set(extension.name, value);
        }
    }
    /**
     * This game's own of an extension (`defineExtension`): made the first time it is asked for, and the same one every
     * time after. A `new Game()` therefore starts with every extension empty, as it does every slot.
     */
    extension(extension) {
        this.assertDefined(extension);
        if (!this._extensions.has(extension.name)) {
            const value = extension.create(this);
            (0, Extension_1.assertHolds)(extension, value);
            this._extensions.set(extension.name, value);
        }
        return this._extensions.get(extension.name);
    }
    /**
     * The extensions this game has made its own of, each with it, in the order they were made. One only defined, because
     * some module was imported, isn't here until something asks this game for it: saving reads this, so a game that
     * never used a plugin's state writes none of it.
     */
    madeExtensions() {
        return [...this._extensions.keys()].map((name) => [
            (0, Extension_1.extensionNamed)(name),
            this._extensions.get(name),
        ]);
    }
    assertDefined(extension) {
        if ((0, Extension_1.extensionNamed)(extension.name) !== extension) {
            throw new TypeError(`'${extension.name}' is not an extension this copy of core-game has defined. An extension is made with ` +
                '`defineExtension`, and a handle from a second installed copy of core-game belongs to that copy.');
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
    injectAll(entities) {
        const all = [...entities];
        all.forEach((entity) => this.fill(entity));
        all.forEach((entity) => this.hydrated(entity));
        all.forEach((entity) => this.assertInjected(entity));
    }
    inject(entity) {
        this.fill(entity);
        this.hydrated(entity);
        this.assertInjected(entity);
    }
    fill(entity) {
        // Typed structurally rather than relying on `DataObject`'s own declaration:
        // this package's `node_modules` can hold an older `core-data-object` than
        // the one the renderer resolves, and the compile should not depend on which.
        const saveable = entity;
        const target = entity;
        saveable.allTransient().forEach((field) => {
            if (field === '_id' || field === '_keys') {
                return;
            }
            if (field in transientFields_1.COLLABORATORS) {
                target[field] = transientFields_1.COLLABORATORS[field](this);
                return;
            }
            if (field in transientFields_1.CACHES) {
                target[field] = transientFields_1.CACHES[field]();
                return;
            }
            if (field in transientFields_1.DERIVED) {
                target[field] = transientFields_1.DERIVED[field](this, saveable, target);
                return;
            }
            // An extension's own registry, for the entities that hold it: made here if this game hasn't one yet, as loading
            //  into a fresh game is the usual first ask.
            const extension = (0, Extension_1.extensionFilling)(field);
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
    hydrated(entity) {
        const hook = entity.onHydrated;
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
    assertInjected(entity) {
        const saveable = entity;
        const target = entity;
        const missed = saveable
            .allTransient()
            .filter((field) => field !== '_id' && field !== '_keys')
            .filter((field) => target[field] === undefined);
        if (missed.length > 0) {
            throw new TypeError(`Game.inject left ${saveable.constructor.name}.${missed.join(', ')} ` +
                'undefined. A transient field has no source here, so a loaded game ' +
                'would read it as `undefined` rather than fail. Add it to the ' +
                'collaborator, cache or derived table in `transientFields.ts`, or, for a ' +
                'registry a package outside the core owns, name it as the ' +
                '`collaborator` of its `defineExtension`.');
        }
    }
}
exports.Game = Game;
exports.default = Game;
//# sourceMappingURL=Game.js.map