# Inhalte ändern

Texte, Links und Teammitglieder liegen in diesem Ordner. Nach einem Push auf `main` baut GitHub Pages die Seite neu.

Keine Programmierkenntnisse nötig. JSON-Syntax beachten: Anführungszeichen, Kommas, keine Kommentare.

## Texte ändern

Datei: `copy.json`

- `de` = deutsch (Standardsprache)
- `en` = englisch

Beispiel: Slogan auf der Startseite steht unter `home.intent`.

## Discord, X, Instagram, Team-E-Mail

Datei: `site.json`

```json
"socials": {
  "discord": "https://discord.gg/xgAwd7eTT6",
  "x": "",
  "instagram": ""
},
"email": "team@example.com"
```

Nur `https://`-Links zu Discord, X, Instagram, YouTube, Twitch oder TikTok. Leere Felder werden ausgeblendet. Die Team-E-Mail erscheint nur unter Hinweise / Impressum.

## Teammitglied hinzufügen

1. Foto nach `public/media/` legen, z. B. `public/media/player-nova.png`.
   Erlaubt: `png`, `jpg`, `jpeg`, `webp`, `avif`. Dateiname nur Buchstaben, Zahlen, `.`, `_`, `-`.
2. In `team.json` einen Block anhängen (Komma nach dem vorherigen Eintrag):

```json
{
  "id": "nova",
  "ign": "Nova",
  "name": "",
  "role": { "de": "Support", "en": "Support" },
  "country": { "de": "Altmark", "en": "Altmark" },
  "countryCode": "DE",
  "image": "media/player-nova.png",
  "featured": false,
  "quote": { "de": "Kurzes Zitat.", "en": "Short quote." },
  "bio": { "de": "Kurze Beschreibung.", "en": "Short bio." },
  "socials": {
    "x": "",
    "discord": "",
    "instagram": "",
    "twitch": "",
    "youtube": "",
    "tiktok": ""
  },
  "stats": [
    { "label": { "de": "Rolle", "en": "Role" }, "value": { "de": "Support", "en": "Support" } }
  ]
}
```

3. Speichern, committen, auf `main` pushen.

Hinweise:

- `id` ist die URL (`/roster/nova`). Nur Kleinbuchstaben, Zahlen, Bindestrich.
- `featured: true` zeigt die Person groß auf der Startseite.
- `name` ist optional. Klarnamen nur mit Einverständnis.
- `quote` ist die Überschrift im Profil, `bio` der Kurztext darunter.
- `stats.value` hat wie die Labels `de` und `en`, damit der Sprachschalter greift.
- `socials` sind optional. Leere Links werden nicht angezeigt.
- Die Mitgliederzahl auf der Startseite zählt automatisch die Einträge in `team.json`.

## Matches und Community-Events

Datei: `matches.json`

Wöchentliche Termine stehen mit `"repeat": "weekly"`, `"weekday"` (1 = Montag … 7 = Sonntag) und `"time"` (`HH:MM`, Europe/Berlin).

`"until": "2027-01-01"` beendet die Serie: ab diesem Kalendertag erscheint sie nicht mehr unter Anstehend. Unter Vergangen bleibt der letzte Slot vor diesem Tag.

`"status": "past"` nimmt einen wöchentlichen Termin ebenfalls aus Anstehend.

## Games

Datei: `site.json` → `games`. `"soon": true` markiert Titel als „Ab Release“.

## Studio und Manga

Datei: `studio.json`

Der Bereich `/studio` listet Projekte. Der Manga bleibt gesperrt, bis `releaseAt` erreicht ist. Seitenbilder gehören erst nach dem jeweiligen X-Post nach `public/media/manga/epXX/` und in `pages`. Vorher bleibt `pages` leer, damit unveröffentlichte Seiten nicht im öffentlichen Repo liegen.

`xUrl` immer auf den konkreten X-Post setzen, sobald er live ist. Bis dahin darf der Profil-Link stehen.

## Skin Friday

Datei: `skins.json`

Neue Umfrage oben anhängen. Pflicht: `id`, `date` (`YYYY-MM-DD`), `winner`, `pollUrl`. `resultUrl` nur setzen, wenn es einen eigenen Ergebnis-Post gibt. Vorschaubild nach `public/media/skins/` legen und als `image` eintragen, zum Beispiel `media/skins/toxic-bloom.webp`.

## Sicherheit beim Editieren

- Nur Fotos und Texte mit Einverständnis der Person.
- Keine private E-Mail, Telefonnummer, Adresse, Discord-ID, Geburtsdatum oder Minderjährige. Die Club-Kontaktmail gehört nur nach `site.json` → `email`.
- Keine API-Keys, Tokens oder `.env`-Dateien ins Repo.
- Keine fremden Bilder per `http://`-URL — nur Dateien unter `public/media/` oder `public/brand/`.
