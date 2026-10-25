# FRITZ!DECT Steckdosen

Firefox-Add-on, das den Status von FRITZ!DECT-Steckdosen anzeigt und sie direkt aus der Browser-Symbolleiste ein- und ausschaltet.

**[Add-on bei Mozilla installieren](https://addons.mozilla.org/de/firefox/addon/fritz-dect-steckdosen/)**

## Funktionen

- Klick auf das Add-on-Symbol öffnet ein Popup mit allen FRITZ!DECT-Steckdosen der FRITZ!Box
- Pro Steckdose: Name, aktueller Verbrauch in Watt und ein Schieberegler zum Ein- und Ausschalten
- Nicht erreichbare Steckdosen werden ausgegraut
- Das Popup zeigt beim erneuten Öffnen sofort den zuletzt bekannten Zustand und aktualisiert ihn im Hintergrund
- Einstellungsseite für FRITZ!Box-Adresse, Benutzername und Passwort, erreichbar über das Zahnrad im Popup

## Einrichtung

1. Add-on installieren (siehe Link oben).
2. In der FRITZ!Box unter *System → FRITZ!Box-Benutzer* einen eigenen Benutzer anlegen, der nur die Berechtigung **Smart Home** besitzt.
3. Auf das Add-on-Symbol klicken, das Zahnrad öffnen und Adresse (z. B. `http://fritz.box`), Benutzername und Passwort eintragen.
4. Speichern und die angefragte Berechtigung für die FRITZ!Box-Adresse bestätigen. Mit „Verbindung testen“ lässt sich der Login prüfen.

## Hinweise zu Sicherheit und Datenschutz

- Adresse, Benutzername und Passwort liegen **unverschlüsselt** im lokalen Add-on-Speicher (`browser.storage.local`) im Firefox-Profil. Andere Add-ons und Webseiten kommen nicht heran, Schadsoftware mit Zugriff auf dein Benutzerkonto aber grundsätzlich schon. Verwende deshalb einen eigenen FRITZ!Box-Benutzer nur mit dem Recht „Smart Home“.
- Das Add-on spricht ausschließlich die von dir eingetragene FRITZ!Box an und sendet keine Daten an Dritte.
- Die Host-Berechtigung wird zur Laufzeit nur für die eingetragene Adresse angefragt, nicht für alle Webseiten.
- Im Heimnetz funktioniert das Add-on direkt. Von unterwegs geht es nur über einen FRITZ!Box-Fernzugriff (z. B. MyFRITZ!-Adresse mit gültigem Zertifikat) oder per VPN. Der FRITZ!Box-Benutzer braucht dafür zusätzlich die Berechtigung „Zugriff auch aus dem Internet“.

## Technik

- Manifest V3, Firefox ab Version 128
- Login über `login_sid.lua` (PBKDF2-Challenge-Response, für FRITZ!OS vor 7.24 mit MD5-Fallback)
- Abfragen und Schalten über die AVM-Schnittstelle `homeautoswitch.lua` (Home Automation HTTP Interface)
- Die Session-ID wird in `browser.storage.session` zwischengespeichert, der zuletzt bekannte Steckdosenstatus in `browser.storage.local`
- Kein Build-Schritt, keine Abhängigkeiten: Der Code im Repository ist exakt das ausgelieferte Add-on

## Entwicklung

Add-on temporär laden: In Firefox `about:debugging#/runtime/this-firefox` öffnen, „Temporäres Add-on laden“ wählen und die `manifest.json` auswählen.

Prüfen und Paket bauen mit [web-ext](https://github.com/mozilla/web-ext):

```bash
npx web-ext lint --source-dir .
npx web-ext build --source-dir . --artifacts-dir web-ext-artifacts
```

Projektstruktur:

| Pfad | Inhalt |
| --- | --- |
| `manifest.json` | Manifest des Add-ons |
| `popup/` | Popup mit Steckdosenliste und Schiebereglern |
| `options/` | Einstellungsseite |
| `shared/aha.js` | Login und Zugriff auf die FRITZ!Box-Schnittstelle, Caching |
| `shared/md5.js` | MD5 nur für den Login älterer FRITZ!OS-Versionen |
| `icons/` | Add-on-Icons (`icons/source/` enthält das Original-Paket) |

## Haftungsausschluss

Dieses Projekt steht in keiner Verbindung zu AVM. FRITZ!, FRITZ!Box und FRITZ!DECT sind Marken der AVM GmbH.

## Lizenz

[MIT](LICENSE)

## Kontakt

Fragen und Fehlermeldungen gerne als [Issue auf GitHub](https://github.com/UlliGT/Fritz-DECT-Steckdose/issues) oder per E-Mail an [414@gmx.net](mailto:414@gmx.net).
