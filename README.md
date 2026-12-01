# Splitskampioen

A playful app for practising **splitsen** (number bonds, part-part-whole) at the level of the 1ste leerjaar in Flanders. The interface is in Dutch.

## Starten

- **Dubbelklik op `start.cmd`** (Windows), of
- **open `index.html`** in Chrome, Edge of Firefox.

Je hebt geen installatie, internet of server nodig. Naam, sterren en bekers blijven bewaard in de browser
(`localStorage`) op deze computer.

## Als app installeren (PWA)

Splitskampioen is een *Progressive Web App*. Zet de map op een website, dan kan je de app installeren
op elke computer, tablet of gsm. Daarna werkt ze ook zonder internet.

1. **Publiceren:** zet de hele map op een gratis statische host. Een server of build is niet nodig.
   - **GitHub Pages:** zet de map in een repository en kies *Settings → Pages → Deploy from branch*.
   - **Netlify Drop:** sleep de map naar <https://app.netlify.com/drop>.
2. **Installeren:**

| Toestel | Hoe |
|---|---|
| Windows | Open de link in Edge of Chrome, kies ⋯ → *Apps* → *Deze site als app installeren* (of klik op het installeericoon in de adresbalk). |
| Android | Open de link in Chrome, kies ⋮ → *App installeren* of *Toevoegen aan startscherm*. |
| iPhone/iPad | Open de link in **Safari**, tik op Delen → *Zet op beginscherm*. |

- De voortgang wordt per toestel bewaard. Ze wordt niet gesynchroniseerd.
- **Een nieuwe versie publiceren?** Gewijzigde bestanden worden automatisch opgehaald bij de volgende start.
  Voeg je bestanden toe of verwijder je er, pas dan de lijst `FILES` aan in `sw.js` en verhoog `VERSION`.

## Leerlijn: veel hulp eerst, daarna steeds minder (scaffolding)

Elke oefening gebruikt een **splitsbeen**: bovenaan het hele getal, onderaan de twee delen.
De kleuren van de stippen horen bij de delen (blauw = linkerdeel, oranje = rechterdeel).

| Stap | Getallen | Hulp |
|---|---|---|
| 1. Kijk en tel | tot 5 | Alle stippen zichtbaar. Tik op de stippen om te tellen. |
| 2. Stippen tot 10 | tot 10 | Tienraam met alle stippen. De som (`7 = 3 + 4`) komt pas na het antwoord. |
| 3. Stippen verdwijnen | tot 10 | De hulp verdwijnt na 2 keer na elkaar juist zonder hulp: eerst alle stippen, dan alleen het bekende deel, dan geen stippen. Na een fout komt de hulp terug. |
| 4. Splitsbeen | tot 10 | Alleen getallen, ook met 0 en ook "hoeveel is het samen?". Met 💡 Hulp verschijnen de stippen. |
| 5. Tot 20 | 11–20 | Vaak via 10 (`14 = 10 + 4`). Hulp met twee tienramen. |

- Bij een nieuwe stap **doet Dino het eerst voor**. Je kan het voorbeeld altijd opnieuw bekijken.
- Bij een fout krijgt het kind gerichte uitleg, bijvoorbeeld *"3 en 2 is 5. Dat moet 7 zijn."*, en ook meer hulp.
  Na twee fouten toont de app de oplossing met getelde stippen.
- Een ronde heeft 6 vragen. Met 10 ⭐ in een stap gaat de volgende stap open.

## Voortgang en thema's

Tijdens een ronde zet het personage van het thema een stap naar zijn doel bij elk antwoord.
Bij een eerste poging juist wordt de steen goud. Na de laatste vraag is het personage bij het doel.

Met sterren speel je nieuwe thema's vrij. Kies een thema in het overzicht.
Een thema verandert de kleuren, de achtergrond, de helper en het spel op de voortgangsbalk.

| Thema | Vrij vanaf | Voortgang |
|---|---|---|
| 🦖 Dino | 0 ⭐ | Dino loopt naar de taart 🎂 |
| 🎾 Tennis | 15 ⭐ | De tennisbal gaat naar de beker 🏆 |
| 🚓 Politie | 30 ⭐ | De politiewagen vangt de boef 🦹 |
| 🚀 Ruimte | 50 ⭐ | De raket vliegt naar de planeet 🪐 (donker thema) |
| 🦸 Spidey | 80 ⭐ | Spidey redt de kat 🐱 |

## Bediening

Werkt op computer, tablet en gsm. Op een gsm staat het cijferklavier onderaan het scherm, zodat het altijd bereikbaar is.

- **Muis**: klik op de cijfers, de stippen en de knoppen.
- **Toetsenbord**:
  - cijfers typen
  - `Backspace`: wissen
  - `Enter`: controleren of verder
  - `H`: hulp
  - `Esc`: terug naar het overzicht
  - `1`–`5`: een stap kiezen in het overzicht

## Voor ouders

- "Opnieuw beginnen" staat onder 🏆 Mijn bekers.
- De tests voor de vraaggenerator staan in `tests/questions.test.html`.

---

**English:** A Dutch (Flemish) number-bond app ("splitsen") for 6-year-olds. It uses instructional scaffolding and is built with
vanilla Web Components, without a build step. Progress is saved in `localStorage`. To start, open `index.html` or run `start.cmd`.
