# Overdracht · GNW-vrijwilligersportaal

## Bekijken en verder werken

1. **Zonder toegang:** open `GNW-voorbeeld.html` rechtstreeks in je browser. Bekijk het portaalvoorbeeld, pas de voorbeeldwandeling aan en download je concept als tekstbestand om terug te sturen. Het voorbeeld bevat fictieve gegevens en werkt zonder installatie of account.
2. **In Figma Make:** open het [GNW-project](https://www.figma.com/make/DdfokBbvBz3wvTXLTI79QR). De eigenaar nodigt je via **Delen** op je e-mailadres uit: met kijkrechten om het project te beoordelen, of met bewerkrechten om eraan te werken. Gebruik een aparte werkkopie als wijzigingen niet direct in het bestaande project terecht mogen komen.
3. **In het echte portaal:** Figma-rechten geven geen toegang tot het portaal of Supabase. Stem met de eigenaar af welk afzonderlijk testaccount en welke rol je nodig hebt. Gebruik voor beheer- en e-mailtests een aparte testomgeving, niet de omgeving van vrijwilligers.

## Wat is er al?

- Een SharePoint-achtig vrijwilligersportaal met Home, Wandelingen, Agenda, Kennisbank en Toolkits.
- Huisstijl: Dark Forest Blue `#234B55`, Fresh Nature Green `#D6E066`, Warm Orange `#C64B1B` en Alert Red `#E1002D`; Segoe UI, Inter en Open Sans.
- Supabase Auth voor inloggen. De Edge Function ondersteunt persistente functies en beheerderstoegangsaanvragen. Resend is bedoeld voor e-mailnotificaties via de serverzijdige Supabase-secret `RESEND_API_KEY`.
- De zwevende toegankelijkheidsknop en het paneel zijn verwijderd. KIX Sports valt buiten deze overdracht.

## Aan de slag met de broncode

| Bestand of map | Waarvoor |
| --- | --- |
| `src/app/App.tsx` | Schermen en interacties van het portaal |
| `src/lib/supabase.ts` | Supabase-client en aanroepen naar de Edge Function |
| `supabase/functions/server/` | Broncode van de Edge Function |
| `src/imports/` | GNW-logo, beelden en huisstijlelementen |

Met een broncodekopie en Node.js 22: voer `pnpm install --frozen-lockfile` en daarna `pnpm dev` uit. Open de URL die Vite toont. Gebruik `pnpm build` om de productiebundel te controleren.

**Let op:** de huidige frontend wijst naar een bestaand Supabase-project. Controleer en wijzig in je werkkopie in `src/lib/supabase.ts` de projectinstellingen, publieke clientsleutel en Edge Function-URL naar die van je testomgeving **voordat** je lokaal inlogt, schrijft of e-mails test. De HTML-demo heeft geen koppeling. Neem geen wachtwoorden, geheime sleutels of ledengegevens op in het overdrachtspakket. Controleer bij het delen van het Make-project of de ontvanger geen toegang krijgt tot vertrouwelijke chathistorie; deel bij twijfel eerst alleen deze twee bestanden.

## Eerste voorbeeldopdracht

Open `GNW-voorbeeld.html`, wijzig de titel en verzamelplek van de wandeling en controleer de kaart op een smal scherm. Download het concept en stuur het mee met één opmerking over wat vrijwilligers nodig hebben om de locatie te vinden. Werk de goedgekeurde versie pas daarna uit in de werkkopie.

## Voorbeeldbericht om door te sturen

> Hoi [naam], hierbij draag ik het vrijwilligersportaal van Gezond Natuur Wandelen aan je over. Open eerst `GNW-voorbeeld.html` in je browser: je kunt daar zonder account een voorbeeldwandeling aanpassen en je concept downloaden. In `LEES-MIJ.md` staat hoe je het echte werk in Figma Make kunt bekijken en verder bewerken. Laat me weten welk e-mailadres ik mag uitnodigen en of je wilt meekijken of meewerken.
