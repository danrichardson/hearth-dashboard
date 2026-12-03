"""Hearth: a dashboard card, the dashboard that holds it, and the speaker actions it uses, from one integration.

Install (HACS): download, restart, Settings > Devices and services > Add integration > Hearth. No YAML, no files to copy.

What it does, and what it gives back when it is removed:
- serves the card and its font from this folder (www/) at /hearth_files/ (async_setup: once per run; HA cannot take a
  static path back, so it stays until the next restart, serving only these files);
- adds the card to every page of the frontend (frontend.add_extra_js_url): no dashboard resource to add by hand;
  taken back on unload;
- adds a "Hearth" dashboard to the sidebar (dashboard.py), unless the user unticks it; taken back on unload, its saved
  card deleted when the integration is removed;
- registers the actions in queue.py (hearth_dashboard.move, sleep, fav_remove, ma_queue, ma_play, ma_remove, ma_move); taken
  back on unload.
"""

from __future__ import annotations

from pathlib import Path

from homeassistant.components import frontend
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration

from . import dashboard, queue
from .const import CONF_DASHBOARD, DOMAIN, URL_BASE

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

WWW = Path(__file__).parent / "www"
DATA_SERVED = f"{DOMAIN}_served"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Serve the card's files (once per run of HA)."""
    if not hass.data.get(DATA_SERVED):
        await hass.http.async_register_static_paths([StaticPathConfig(URL_BASE, str(WWW), cache_headers=True)])
        hass.data[DATA_SERVED] = True
    return True


async def _card_url(hass: HomeAssistant) -> str:
    """The card's URL; the version in it makes a browser fetch a new release."""
    integration = await async_get_integration(hass, DOMAIN)
    return f"{URL_BASE}/hearth.js?v={integration.version}"


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Add the card to the frontend, the dashboard (if wanted) and the actions."""
    frontend.add_extra_js_url(hass, await _card_url(hass))
    if entry.options.get(CONF_DASHBOARD, True):
        if await dashboard.async_add(hass):
            hass.config_entries.async_update_entry(entry, data={**entry.data, "owns_dashboard": True})
    queue.async_register(hass)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Take back the card's script, the dashboard's panel and the actions."""
    url = await _card_url(hass)
    if url in hass.data[frontend.DATA_EXTRA_MODULE_URL].urls:
        frontend.remove_extra_js_url(hass, url)
    dashboard.async_drop(hass)
    queue.async_unregister(hass)
    return True


async def async_remove_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """The integration is removed: delete the dashboard's saved card too."""
    if entry.data.get("owns_dashboard", False):
        await dashboard.async_delete(hass)
