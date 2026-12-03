"""Hearth's speaker actions (were the integration hearth_queue 1.3.0, addon/hearth_queue; same actions, now hearth_dashboard.*).

HA's Sonos reads a queue (sonos.get_queue), plays from it and removes from it, but cannot move a track: hearth_dashboard.move asks
the speaker's group coordinator to (Sonos's UPnP AVTransport ReorderTracksInQueue). Positions count from 0, as in
sonos.play_queue; to_position is where the track ends up. HA's Sonos sets and clears a sleep timer but does not report
one: hearth_dashboard.sleep answers what is left on each speaker's group ({"left": {entity_id: seconds or null}}).
hearth_dashboard.fav_remove removes a Sonos favorite (soco's favorites.remove, the item id as HA's media browser gives it,
"FV:2/23"). Music Assistant's queue is its own, and HA's music_assistant.get_queue answers only its count, current and
next: hearth_dashboard.ma_queue answers every item, and ma_play, ma_remove and ma_move act on it, through the Music Assistant
client HA already holds (that config entry's runtime_data.mass).

Every action looks the speaker up when it is called (the Sonos integration's runtime_data, keyed by the player's
unique_id): without Sonos or Music Assistant they are still listed, and say so when called. Hearth's card offers them
only for a Sonos speaker, or a player Music Assistant streams to.
"""

from __future__ import annotations

import logging
from typing import Any

import voluptuous as vol

from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import entity_registry as er

from .const import DOMAIN

_LOGGER = logging.getLogger(__name__)

MOVE_SCHEMA = vol.Schema(
    {
        vol.Required("entity_id"): cv.entity_id,
        vol.Required("from_position"): vol.All(vol.Coerce(int), vol.Range(min=0)),
        vol.Required("to_position"): vol.All(vol.Coerce(int), vol.Range(min=0)),
    }
)

SLEEP_SCHEMA = vol.Schema({vol.Required("entity_id"): cv.entity_ids})
MA_QUEUE_SCHEMA = vol.Schema({vol.Required("queue_id"): cv.string})
MA_PLAY_SCHEMA = vol.Schema({vol.Required("queue_id"): cv.string, vol.Required("index"): vol.All(vol.Coerce(int), vol.Range(min=0))})
MA_REMOVE_SCHEMA = vol.Schema({vol.Required("queue_id"): cv.string, vol.Required("item_id"): cv.string})
FAV_REMOVE_SCHEMA = vol.Schema({vol.Required("entity_id"): cv.entity_id, vol.Required("item_id"): vol.All(cv.string, vol.Match(r"^FV:2/\d+$"))})
MA_MOVE_SCHEMA = vol.Schema({vol.Required("queue_id"): cv.string, vol.Required("item_id"): cv.string, vol.Required("shift"): vol.Coerce(int)})


def _mass(hass: HomeAssistant) -> Any:
    """The Music Assistant client HA's music_assistant integration holds."""
    for entry in hass.config_entries.async_entries("music_assistant"):
        mass = getattr(getattr(entry, "runtime_data", None), "mass", None)
        if mass is not None:
            return mass
    raise HomeAssistantError("Music Assistant is not loaded")


def _ma_item(item: Any) -> dict[str, Any]:
    """One queue item as Hearth's playlist draws it."""
    media = getattr(item, "media_item", None)
    artists = ", ".join(a.name for a in (getattr(media, "artists", None) or []) if getattr(a, "name", None))
    return {"id": item.queue_item_id, "title": getattr(media, "name", None) or item.name, "artist": artists, "uri": getattr(media, "uri", None) or ""}


def _soco(hass: HomeAssistant, entity_id: str) -> Any:
    """The SoCo object of the Sonos speaker behind a media player."""
    entry = er.async_get(hass).async_get(entity_id)
    if entry is None or entry.platform != "sonos":
        raise ServiceValidationError(f"{entity_id} is not a Sonos player")
    for sonos in hass.config_entries.async_entries("sonos"):
        data = getattr(sonos, "runtime_data", None)
        speaker = getattr(data, "discovered", {}).get(entry.unique_id) if data is not None else None
        if speaker is not None:
            return speaker.soco
    raise HomeAssistantError(f"Sonos does not know a speaker for {entity_id}")


def _move(soco: Any, src: int, dst: int) -> None:
    """Runs in the executor: the queue is the group coordinator's. Sonos counts from 1 and inserts before a place."""
    coordinator = soco.group.coordinator if soco.group is not None else soco
    before = dst + 1 if dst < src else dst + 2
    coordinator.avTransport.ReorderTracksInQueue(
        [
            ("InstanceID", 0),
            ("StartingIndex", src + 1),
            ("NumberOfTracks", 1),
            ("InsertBefore", before),
            ("UpdateID", 0),
        ]
    )


def _fav_remove(soco: Any, item_id: str) -> None:
    """Runs in the executor: Sonos drops the favorite from the household's list."""
    soco.favorites.remove(item_id)


def _left(soco: Any) -> int | None:
    """Runs in the executor: the seconds left on the group's sleep timer (the coordinator keeps it), or None."""
    coordinator = soco.group.coordinator if soco.group is not None else soco
    return coordinator.get_sleep_timer()


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register hearth_dashboard.move, sleep, fav_remove and the Music Assistant queue actions."""

    async def move(call: ServiceCall) -> None:
        src = call.data["from_position"]
        dst = call.data["to_position"]
        if src == dst:
            return
        soco = _soco(hass, call.data["entity_id"])
        try:
            await hass.async_add_executor_job(_move, soco, src, dst)
        except Exception as err:  # SoCo raises its own UPnP and network errors
            raise HomeAssistantError(f"Sonos did not move the track: {err}") from err

    async def fav_remove(call: ServiceCall) -> None:
        soco = _soco(hass, call.data["entity_id"])
        try:
            await hass.async_add_executor_job(_fav_remove, soco, call.data["item_id"])
        except Exception as err:  # SoCo raises its own UPnP and network errors
            raise HomeAssistantError(f"Sonos did not remove the favorite: {err}") from err

    async def sleep(call: ServiceCall) -> ServiceResponse:
        left: dict[str, int | None] = {}
        for entity_id in call.data["entity_id"]:
            try:
                soco = _soco(hass, entity_id)
                left[entity_id] = await hass.async_add_executor_job(_left, soco)
            except Exception as err:  # one speaker not answering leaves only that one out
                _LOGGER.debug("No sleep timer read for %s: %s", entity_id, err)
        return {"left": left}

    async def ma_queue(call: ServiceCall) -> ServiceResponse:
        mass = _mass(hass)
        qid = call.data["queue_id"]
        items = await mass.player_queues.get_queue_items(qid, limit=500, offset=0)
        queue = mass.player_queues.get(qid)
        return {"index": getattr(queue, "current_index", None), "items": [_ma_item(i) for i in items]}

    async def ma_play(call: ServiceCall) -> None:
        await _mass(hass).player_queues.play_index(call.data["queue_id"], call.data["index"])

    async def ma_remove(call: ServiceCall) -> None:
        await _mass(hass).player_queues.delete_item(call.data["queue_id"], call.data["item_id"])

    async def ma_move(call: ServiceCall) -> None:
        await _mass(hass).player_queues.move_item(call.data["queue_id"], call.data["item_id"], call.data["shift"])

    hass.services.async_register(DOMAIN, "ma_queue", ma_queue, schema=MA_QUEUE_SCHEMA, supports_response=SupportsResponse.ONLY)
    hass.services.async_register(DOMAIN, "ma_play", ma_play, schema=MA_PLAY_SCHEMA)
    hass.services.async_register(DOMAIN, "ma_remove", ma_remove, schema=MA_REMOVE_SCHEMA)
    hass.services.async_register(DOMAIN, "ma_move", ma_move, schema=MA_MOVE_SCHEMA)
    hass.services.async_register(DOMAIN, "move", move, schema=MOVE_SCHEMA)
    hass.services.async_register(DOMAIN, "fav_remove", fav_remove, schema=FAV_REMOVE_SCHEMA)
    hass.services.async_register(DOMAIN, "sleep", sleep, schema=SLEEP_SCHEMA, supports_response=SupportsResponse.ONLY)


SERVICES = ("move", "sleep", "fav_remove", "ma_queue", "ma_play", "ma_remove", "ma_move")


@callback
def async_unregister(hass: HomeAssistant) -> None:
    """Remove the actions."""
    for name in SERVICES:
        hass.services.async_remove(DOMAIN, name)
