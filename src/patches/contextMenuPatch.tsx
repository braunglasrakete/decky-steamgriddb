import { afterPatch, findVar, MenuItem, Navigation } from '@decky/ui';

import t from '../utils/i18n';

// Steam's observed render method can be replaced on an instance. Hook the
// per-render menu builder instead so each opening uses its own selection.
const contextMenuPatch = () => {
  try {
    const menu = findVar((value) => {
      const proto = value?.prototype;
      return typeof proto?.BuildManageSubmenu === 'function' && (
        (typeof proto.GetTargetApps === 'function' && typeof proto.GetPrimaryActionMenuItem === 'function') ||
        (typeof proto.AddToFavorites === 'function' && typeof proto.AddToNewCollection === 'function')
      );
    });

    if (!menu) {
      console.warn('[SteamGridDB] Steam game menu unavailable');
      return;
    }

    return afterPatch(menu.prototype, 'BuildManageSubmenu', ([apps], manage) => {
      if (!Array.isArray(apps) || apps.length !== 1) return manage;
      const appid = apps[0]?.appid;
      if (!Number.isSafeInteger(appid) || appid <= 0) return manage;

      // Keep the action beside Manage, outside its submenu.
      return (
        <>
          {manage}
          <MenuItem
            key="sgdb-change-artwork"
            onSelected={() => Navigation.Navigate(`/steamgriddb/${appid}`)}
          >
            {t('ACTION_CHANGE_ARTWORK', 'Change Artwork...')}
          </MenuItem>
        </>
      );
    });
  } catch (error) {
    console.warn('[SteamGridDB] Could not attach to the game menu', error);
    return;
  }
};

export default contextMenuPatch;
