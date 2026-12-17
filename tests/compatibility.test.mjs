import assert from 'node:assert/strict';
import test from 'node:test';
import { afterPatch } from '@decky/ui/dist/utils/patcher.js';

// Run the built plugin with Decky's patcher and stand-ins for the Steam host.
const routes = new Set();
const visits = [];
const manage = { key: 'manage' };
class GameMenu {
  GetTargetApps() {}
  GetPrimaryActionMenuItem() {}
  BuildManageSubmenu() { return manage; }
}
const original = GameMenu.prototype.BuildManageSubmenu;
const identity = (value) => value;
globalThis.window = globalThis;
globalThis.SP_REACT = {
  createElement: (type, props, ...children) => ({ type, props, children }),
  createContext: identity, forwardRef: identity, memo: identity, Fragment: Symbol(),
};
globalThis.LocalizationManager = { m_rgLocalesToUse: ['en'], m_mapTokens: new Map(), m_mapFallbackTokens: new Map() };
globalThis.document = { getElementById: () => null, createElement: () => ({}) };
globalThis.DFL = {
  afterPatch, definePlugin: identity, MenuItem: Symbol(),
  findSP: () => window, findClassModule: () => undefined,
  findVar: (filter) => [GameMenu].find(filter),
  Navigation: { Navigate: (path) => visits.push(path) },
};
window.__DECKY_SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED_deckyLoaderAPIInit = {
  connect: (_version) => ({
    _version,
    call: async (_method, _key, fallback) => fallback,
    routerHook: {
      addRoute: (path) => routes.add(path),
      removeRoute: (path) => routes.delete(path),
    },
  }),
};

const { default: load } = await import('../dist/index.js');

test('each menu uses the current single selection and unload restores Steam', () => {
  const plugin = load();
  const menu = new GameMenu();
  for (const appid of [70, 4000000000, 70]) {
    const result = menu.BuildManageSubmenu([{ appid }]);
    assert.equal(result.children[0], manage);
    const item = result.children[1];
    assert.equal(item.type, DFL.MenuItem);
    item.props.onSelected();
    assert.equal(visits.at(-1), '/steamgriddb/' + appid);
  }
  for (const selection of [undefined, [], [{}], [{ appid: 0 }], [{ appid: 1 }, { appid: 2 }]]) {
    assert.equal(menu.BuildManageSubmenu(selection), manage);
  }
  plugin.onDismount();
  assert.equal(GameMenu.prototype.BuildManageSubmenu, original);
  assert.equal(routes.size, 0);
});

test('missing Steam components leave the artwork route available', async () => {
  DFL.findVar = () => undefined;
  const plugin = load();
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(routes.has('/steamgriddb/:appid/:assetType?'));
  plugin.onDismount();
  assert.equal(routes.size, 0);
});
