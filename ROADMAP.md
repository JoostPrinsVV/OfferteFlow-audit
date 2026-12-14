# Roadmap Opmaat

Hier staan de features die we later willen bouwen. Wat al gebouwd is, staat in de [README](README.md).
Nieuwe ideeën komen onderaan bij "Ideeën"; zodra we er een oppakken, verhuist die naar "Gepland".

## Gepland

### Benchmark op historische offertes (Audit)

Een prijsvoorstel onderbouwen met vergelijkbare offertes uit 2025 en 2026.

- Vergelijkbare offertes selecteren op branche, omvang, type controle, verslaggevingsstelsel, groepsstructuur en scope.
- Recente en beter vergelijkbare offertes wegen zwaarder.
- Tonen: de fee-range, de gehanteerde aannames, waarom de voorgestelde prijs past, en de bronoffertes.
- De app geeft aan hoe betrouwbaar de vergelijking is. Bij weinig vergelijkbare offertes volgt een bandbreedte met een waarschuwing en geen prijsadvies.
- De benchmark vergelijkt prijs en scope; teksten uit oude offertes worden niet hergebruikt.
- Selecteren en wegen gaat met rekenregels, zonder AI. Dat is uit te leggen en voorkomt schijnnauwkeurigheid.
- Later: geaccepteerde fees en gerealiseerde uren koppelen.

Nodig: een geanonimiseerde dataset met per offerte de fee, uren, branche, omvang, type controle, stelsel, groepsstructuur en scope. Offertes zijn klantgegevens en horen in een beveiligde opslag met toegangsrechten, niet in deze repository.

### Prospect scanner

Een AI-analyse van mogelijke klanten voor een bepaalde discipline of dienst in een bepaalde regio.

- Invoer: discipline of dienst (bijvoorbeeld wettelijke controle), regio of vestiging, en eventueel branche en omvang.
- Uitvoer: een lijst mogelijke klanten met per bedrijf waarom het past, en een directe stap naar een lead in Opmaat.

Nog uit te zoeken: welke bronnen we mogen gebruiken (bijvoorbeeld KvK-gegevens en openbare jaarrekeningen), de AVG-kant van het verwerken van bedrijfs- en contactgegevens, en welke AI-dienst. Dit vraagt een server; zie "Architectuur".

## Wacht op de architectuurkeuze

Deze onderdelen kunnen niet in een losse webpagina. Ze vragen een server, een AI-dienst en afspraken over klantdata.

- **Documenten inlezen**: jaarrekeningen, RFP's, organogrammen en correspondentie; gegevens automatisch overnemen en ontbrekende informatie gericht uitvragen.
- **AI-verwerking van het klantgesprek**: werkte alleen binnen de Claude-artifact.
- **Export naar Word of PowerPoint** vanuit het centrale V&V-sjabloon. Nu is er alleen PDF via afdrukken.
- **Gedeelde opslag**: nu bewaart elke browser zijn eigen gegevens; testers zien elkaars werk niet.
- **AFAS-koppeling**: klant aanmaken en de workflow rond de opdrachtbevestiging zijn nu gesimuleerd.
- **Inloggen met het V&V-account** in plaats van het pincodeslot.

## Ideeën

- Rendementsanalyse: begrote uren en fee naast gerealiseerde uren.
- Pricing engine verder uitbouwen op basis van de benchmark.

## Openstaande punten buiten de bouw

- De standaardteksten van de auditofferte (Nederlands en Engels) laten beoordelen door Audit.
- De voorbeeldwaarden voor extra uren bij IFRS, groepscontrole, internationaal en eerstejaars laten vervangen door de regels van Audit.
- Intern nagaan of een eigen app-logo naast het V&V-logo mag, en of de naam Opmaat vrij is voor gebruik richting klanten.
