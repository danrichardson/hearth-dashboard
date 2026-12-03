"""The "Hearth" dashboard: one panel view holding the card, in the sidebar.

Home Assistant 2026.11 keeps its dashboards in hass.data[LOVELACE_DATA].dashboards (url path -> LovelaceConfig) and
shows each through a built-in "lovelace" panel. lovelace/__init__.py does exactly this for a YAML dashboard
(async_setup: LovelaceYAML, then _register_panel -> frontend.async_register_built_in_panel). Here the config is a
LovelaceStorage (lovelace/dashboard.py), so the card is saved in .storage/lovelace.hearth and the user can edit it in
HA's own editor; the frontend reads and saves it by url path (lovelace/websocket.py). It is not an item of the UI's
dashboards collection, so Settings > Dashboards does not list it: the integration owns it, and removing the
integration removes it.
"""

from __future__ import annotations

import logging
from typing import Any

from homeassistant.components import frontend
from homeassistant.components.lovelace import dashboard as lovelace_dashboard
from homeassistant.components.lovelace.const import LOVELACE_DATA, MODE_STORAGE
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)

URL_PATH = "hearth"
DATA_DASHBOARD = f"{DOMAIN}_dashboard"
TITLE = "Hearth"
ICON = "mdi:fire"
ITEM: dict[str, Any] = {
    "id": URL_PATH,
    "url_path": URL_PATH,
    "title": TITLE,
    "icon": ICON,
    "show_in_sidebar": True,
    "require_admin": False,
    "mode": MODE_STORAGE,
}
# what a new dashboard holds: the card alone, filling the view; it finds the house itself
FIRST = {"views": [{"title": TITLE, "path": "home", "type": "panel", "cards": [{"type": "custom:hearth-card"}]}]}


async def async_add(hass: HomeAssistant) -> bool:
    """Show the dashboard in the sidebar; the first time, save the card in it."""
    data = hass.data.get(LOVELACE_DATA)
    if data is None:
        _LOGGER.warning("Lovelace is not loaded: no Hearth dashboard")
        return False
    if URL_PATH in data.dashboards or frontend.async_panel_exists(hass, URL_PATH):
        _LOGGER.warning("Something else already uses /%s: no Hearth dashboard", URL_PATH)
        return False
    store = lovelace_dashboard.LovelaceStorage(hass, dict(ITEM))
    if (await store.async_get_info()).get("mode") == "auto-gen":
        await store.async_save(FIRST)
    data.dashboards[URL_PATH] = store
    hass.data[DATA_DASHBOARD] = store
    frontend.async_register_built_in_panel(
        hass,
        "lovelace",
        sidebar_title=TITLE,
        sidebar_icon=ICON,
        frontend_url_path=URL_PATH,
        config={"mode": MODE_STORAGE},
        require_admin=False,
    )
    return True


@callback
def async_drop(hass: HomeAssistant) -> None:
    """Take the dashboard out of the sidebar (its saved card stays until the integration is removed)."""
    data = hass.data.get(LOVELACE_DATA)
    owned = hass.data.pop(DATA_DASHBOARD, None)
    if data is None or owned is None or data.dashboards.get(URL_PATH) is not owned:
        return
    data.dashboards.pop(URL_PATH)
    frontend.async_remove_panel(hass, URL_PATH, warn_if_unknown=False)


async def async_delete(hass: HomeAssistant) -> None:
    """Delete the dashboard's saved card (.storage/lovelace.hearth)."""
    async_drop(hass)
    data = hass.data.get(LOVELACE_DATA)
    if data is not None and URL_PATH in data.dashboards:
        return  # Another dashboard now occupies the path; it does not belong to this entry.
    await lovelace_dashboard.LovelaceStorage(hass, dict(ITEM)).async_delete()
