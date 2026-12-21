import {
  withSession,
  getSwitchList,
  getSwitchInfo,
  setSwitch,
  getSwitchCache,
  setSwitchCache,
  AhaError,
} from "../shared/aha.js";

const contentEl = document.getElementById("content");
const refreshBtn = document.getElementById("refresh-btn");
const refreshIcon = document.getElementById("refresh-icon");
const settingsBtn = document.getElementById("settings-btn");
const warningEl = document.getElementById("warning");
const rowTemplate = document.getElementById("switch-row-template");

function renderMessage(message, { withOptionsLink = false } = {}) {
  contentEl.innerHTML = "";
  const p = document.createElement("p");
  p.className = "error";
  p.textContent = message;
  contentEl.appendChild(p);

  if (withOptionsLink) {
    const btn = document.createElement("button");
    btn.className = "link-btn";
    btn.textContent = "Einstellungen öffnen";
    btn.addEventListener("click", () => browser.runtime.openOptionsPage());
    contentEl.appendChild(btn);
  }
}

function renderSwitches(switches, { onToggle }) {
  contentEl.innerHTML = "";
  if (switches.length === 0) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = "Keine FRITZ!DECT Steckdosen gefunden.";
    contentEl.appendChild(p);
    return;
  }

  for (const info of switches) {
    const node = rowTemplate.content.cloneNode(true);
    const row = node.querySelector(".switch-row");
    const nameEl = node.querySelector(".switch-name");
    const powerEl = node.querySelector(".switch-power");
    const checkbox = node.querySelector("input");

    nameEl.textContent = info.name;
    checkbox.checked = info.on;

    if (!info.present) {
      row.classList.add("offline");
      powerEl.textContent = "nicht erreichbar";
      checkbox.disabled = true;
    } else {
      powerEl.textContent = info.powerWatts != null ? `${info.powerWatts.toFixed(1)} W` : "";
    }

    checkbox.addEventListener("change", async () => {
      const desired = checkbox.checked;
      checkbox.disabled = true;
      try {
        await onToggle(info, desired, checkbox);
      } finally {
        checkbox.disabled = false;
      }
    });

    contentEl.appendChild(node);
  }
}

function setWarning(message) {
  warningEl.textContent = message ?? "";
  warningEl.hidden = !message;
}

function setRefreshing(active) {
  refreshIcon.classList.toggle("spinning", active);
}

async function loadAndRender() {
  setWarning(null);
  const { address, username, password } = await browser.storage.local.get([
    "address",
    "username",
    "password",
  ]);

  if (!address || !username || !password) {
    renderMessage("Bitte zuerst die FRITZ!Box-Zugangsdaten konfigurieren.", {
      withOptionsLink: true,
    });
    return;
  }

  // Keeps the currently-rendered switch list so a toggle can patch it and
  // the background refresh below can replace it once fresh data arrives.
  let currentSwitches = await getSwitchCache(address);

  const onToggle = async (info, desired, checkbox) => {
    try {
      await withSession(address, username, password, (sid) =>
        setSwitch(address, sid, info.ain, desired)
      );
      if (currentSwitches) {
        const entry = currentSwitches.find((s) => s.ain === info.ain);
        if (entry) entry.on = desired;
        await setSwitchCache(address, currentSwitches);
      }
    } catch (err) {
      checkbox.checked = !desired;
      renderMessage(err instanceof AhaError ? err.message : `Fehler: ${err.message}`);
    }
  };

  if (currentSwitches) {
    // Show the last known state instantly instead of a blank loading state.
    renderSwitches(currentSwitches, { onToggle });
  } else {
    contentEl.innerHTML = '<p class="hint">Lade …</p>';
  }

  try {
    const origin = new URL(/^https?:\/\//i.test(address) ? address : `http://${address}`).origin;
    const hasPermission = await browser.permissions.contains({ origins: [`${origin}/*`] });
    if (!hasPermission) {
      renderMessage(
        "Berechtigung für die FRITZ!Box-Adresse fehlt. Bitte in den Einstellungen erneut speichern.",
        { withOptionsLink: true }
      );
      return;
    }

    setRefreshing(true);
    const switches = await withSession(address, username, password, async (sid) => {
      const ains = await getSwitchList(address, sid);
      return Promise.all(ains.map((ain) => getSwitchInfo(address, sid, ain)));
    });

    currentSwitches = switches;
    renderSwitches(switches, { onToggle });
    await setSwitchCache(address, switches);
  } catch (err) {
    const message = err instanceof AhaError ? err.message : `Fehler: ${err.message}`;
    if (currentSwitches) {
      // Keep the cached list but make clear that it may be out of date.
      setWarning(`${message} Angezeigt wird der zuletzt bekannte Zustand.`);
    } else {
      renderMessage(message, { withOptionsLink: err instanceof AhaError });
    }
  } finally {
    setRefreshing(false);
  }
}

refreshBtn.addEventListener("click", loadAndRender);
settingsBtn.addEventListener("click", () => browser.runtime.openOptionsPage());

loadAndRender();
