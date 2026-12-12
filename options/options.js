import { login, originPattern, AhaError } from "../shared/aha.js";

const form = document.getElementById("settings-form");
const addressInput = document.getElementById("address");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const statusEl = document.getElementById("status");
const testBtn = document.getElementById("test-btn");

function setStatus(message, kind = "") {
  statusEl.textContent = message;
  statusEl.className = `status ${kind}`;
}

async function loadSettings() {
  const { address, username, password } = await browser.storage.local.get([
    "address",
    "username",
    "password",
  ]);
  if (address) addressInput.value = address;
  if (username) usernameInput.value = username;
  if (password) passwordInput.value = password;
}

function currentValues() {
  return {
    address: addressInput.value.trim(),
    username: usernameInput.value.trim(),
    password: passwordInput.value,
  };
}

async function requestPermission(address) {
  const pattern = originPattern(address);
  const granted = await browser.permissions.request({ origins: [pattern] });
  if (!granted) {
    throw new AhaError(
      "Ohne Berechtigung für diese Adresse kann das Add-on die FRITZ!Box nicht erreichen."
    );
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const values = currentValues();
  setStatus("Speichere …");
  try {
    await requestPermission(values.address);
    await browser.storage.local.set(values);
    setStatus("Gespeichert.", "success");
  } catch (err) {
    setStatus(err instanceof AhaError ? err.message : `Fehler: ${err.message}`, "error");
  }
});

testBtn.addEventListener("click", async () => {
  const values = currentValues();
  setStatus("Teste Verbindung …");
  try {
    await requestPermission(values.address);
    await login(values.address, values.username, values.password);
    setStatus("Verbindung erfolgreich.", "success");
  } catch (err) {
    setStatus(err instanceof AhaError ? err.message : `Fehler: ${err.message}`, "error");
  }
});

document.getElementById("version").textContent = browser.runtime.getManifest().version;
loadSettings();
