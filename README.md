# Buchungstool für GitHub

Ein einfaches Desk- und Parkplatz-Buchungssystem als Next.js-Projekt, das du direkt in ein GitHub-Repository hochladen kannst.

## Funktionen

- Buchung von Schreibtischen
- Buchung von Parkplätzen
- Tages- und Wochenansicht
- Verhinderung von Doppelbuchungen
- Stornierung durch Mitarbeiter
- Admin-Demo zum Sperren und Anlegen von Ressourcen
- Responsive Darstellung für Desktop und Smartphone

## Hinweis

Diese Version speichert Daten lokal im Browser (`localStorage`). Das ist ideal als Demo, MVP oder GitHub-Starterprojekt.

Für echte interne Teamnutzung solltest du als Nächstes eine gemeinsame Datenbank und Anmeldung ergänzen, zum Beispiel mit:

- Supabase
- Clerk
- Auth.js
- Azure AD / Microsoft Login
- Google Workspace Login

## Start lokal

```bash
npm install
npm run dev
```

Danach im Browser öffnen:

```bash
http://localhost:3000
```

## GitHub nutzen

1. Neues privates Repository in GitHub anlegen
2. Projektdateien hochladen
3. Optional mit Vercel verbinden

## Vercel Deployment

1. Repository nach GitHub pushen
2. In Vercel importieren
3. Deploy klicken

Da dieses Projekt keine Umgebungsvariablen braucht, läuft es direkt.

## Nächster sinnvoller Ausbau

- Zentrale Datenbank statt localStorage
- Echte Logins
- Reporting als Diagramme
- Rechteverwaltung mit Admins
- E-Mail-Bestätigungen
