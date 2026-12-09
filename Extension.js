"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.extensionFilling = exports.extensionNamed = exports.assertHolds = exports.defineExtension = exports.Extension = void 0;
const transientFields_1 = require("./transientFields");
/**
 * A piece of a game that a package outside the core owns: a registry the game has one of, which the package defines
 * once, as it is imported, and asks any game for with `game.extension(handle)`.
 *
 * The handle carries the type, so asking needs no cast. Only a handle `defineExtension` made is one: a game refuses
 * any other, and `extensionNamed` finds the handle a save's name stands for.
 */
class Extension {
    /** @internal Made by `defineExtension` only: one made any other way is no definition, and no game will take it. */
    constructor(name, options) {
        var _a;
        this.name = name;
        this.disposition = options.disposition;
        this.collaborator = (_a = options.collaborator) !== null && _a !== void 0 ? _a : null;
        this.create = options.create;
    }
}
exports.Extension = Extension;
const definitions = new Map(), 
// By the transient field each fills, for those that fill one.
collaborators = new Map();
function defineExtension(name, options) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*:[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) {
        throw new TypeError(`An extension is named '<owner>:<what>', in lower case, digits and hyphens, and '${name}' isn't.`);
    }
    if (definitions.has(name)) {
        throw new TypeError(`The extension '${name}' is already defined. Is the package that defines it installed twice?`);
    }
    if (options.disposition !== 'state' && options.disposition !== 'classes') {
        throw new TypeError(`The extension '${name}' must hold 'state' or 'classes', not '${String(options.disposition)}'.`);
    }
    const { collaborator } = options;
    if (collaborator !== undefined) {
        if (!/^_[a-z][A-Za-z0-9]*Registry$/.test(collaborator)) {
            throw new TypeError(`The extension '${name}' can't fill '${collaborator}': the field is named for what it holds, as ` +
                "'_cityReligionRegistry' is.");
        }
        if ((0, transientFields_1.filledByGame)(collaborator)) {
            throw new TypeError(`The extension '${name}' can't fill '${collaborator}': the game fills that field itself.`);
        }
        const taken = collaborators.get(collaborator);
        if (taken !== undefined) {
            throw new TypeError(`The extension '${name}' can't fill '${collaborator}': '${taken.name}' fills it already.`);
        }
    }
    const extension = new Extension(name, options);
    definitions.set(name, extension);
    if (collaborator !== undefined) {
        collaborators.set(collaborator, extension);
    }
    return extension;
}
exports.defineExtension = defineExtension;
/**
 * @internal For `Game` alone.
 *
 * Refuses a value that isn't what its extension's disposition says it is, when a game makes or is given it: found
 * here, a mistake is an error where the plugin is written, and not a game that can't be saved.
 */
const assertHolds = (extension, value) => {
    const wanted = extension.disposition === 'state' ? ['entries', 'register'] : ['entries'], 
    // An object with the methods: a function that has them is no registry to the code that saves it.
    missing = wanted.filter((method) => typeof value !== 'object' ||
        value === null ||
        typeof value[method] !== 'function');
    if (missing.length > 0) {
        throw new TypeError(`The extension '${extension.name}' holds ${extension.disposition}, so each game's own is a registry, and ` +
            `what was made for this one has no \`${missing.join('` or `')}\`.`);
    }
};
exports.assertHolds = assertHolds;
/** The extension defined as `name`, for a save that names it: none, when nothing imported defines it. */
const extensionNamed = (name) => { var _a; return (_a = definitions.get(name)) !== null && _a !== void 0 ? _a : null; };
exports.extensionNamed = extensionNamed;
/** @internal For `Game` alone: the extension that fills the transient field `field` of a loaded entity, if one does. */
const extensionFilling = (field) => { var _a; return (_a = collaborators.get(field)) !== null && _a !== void 0 ? _a : null; };
exports.extensionFilling = extensionFilling;
exports.default = defineExtension;
//# sourceMappingURL=Extension.js.map