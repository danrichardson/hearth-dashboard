"""Hearth is added once from Settings > Devices and services; one question: a dashboard in the sidebar or not."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlowWithReload
from homeassistant.core import callback

from .const import CONF_DASHBOARD, DOMAIN

SCHEMA = vol.Schema({vol.Required(CONF_DASHBOARD, default=True): bool})


class HearthFlow(ConfigFlow, domain=DOMAIN):
    """One step."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if user_input is None:
            return self.async_show_form(step_id="user", data_schema=SCHEMA)
        return self.async_create_entry(title="Hearth", data={}, options={CONF_DASHBOARD: user_input[CONF_DASHBOARD]})

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> HearthOptions:
        return HearthOptions()


class HearthOptions(OptionsFlowWithReload):
    """The same question, later (the entry reloads with the answer)."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(data=user_input)
        return self.async_show_form(step_id="init", data_schema=self.add_suggested_values_to_schema(SCHEMA, self.config_entry.options))
