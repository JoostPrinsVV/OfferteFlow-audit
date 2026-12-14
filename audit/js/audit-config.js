/* Audit & Assurance: instellingen voor Opmaat Audit.
   Wordt vóór app.js geladen, zodat de standaardcalculatie bij het opstarten deze waarden al kan gebruiken. */
const AUD_ROLLEN={acc:'Accountant',man:'Manager',sr:'Senior assistent',as:'Assistent',jr:'Junior assistent'};
const AUD_KORT={acc:'Acc',man:'Man',sr:'Sr',as:'Ass',jr:'Jr'};
const AUD_SOORT={wettelijk:'Wettelijke controle',vrijwillig:'Vrijwillige controle',beoordeling:'Beoordelingsopdracht',assurance:'Overige assurance-opdracht'};
const AUD_GAAP={nl:'Dutch GAAP (BW2 Titel 9 / RJ)',ifrs:'IFRS (EU)',overig:'Ander stelsel / specifieke voorwaarden'};
const AUD_TAAL={nl:'Nederlands',en:'Engels'};
const AUD_STRUCTUUR={enkel:'Enkelvoudige controle',groep:'Groepscontrole'};

/* Centrale standaardtarieven Audit (Voorcalculatie 2026, prijspeil 1-9-2026 t/m 31-8-2027). Beheer kan ze aanpassen. */
const AUD_TARIEF_DEF={acc:310,man:165,sr:115,as:105,jr:80};

/* ===== Value based pricing (opzet Audit, "Value drivers pricing" 2026) =====
   Modelprijs = basisfee + (som van score × gewicht) × waarde per gewogen punt,
   afgerond op de afronding. Rond de modelprijs ligt een governance-bandbreedte. */
const AUD_VB_PARAMS={basisfee:20000,puntwaarde:750,afronding:2500,band:10};

/* Categorieën van waardedrijvers, met standaardgewicht (1-3) en een hulptekst.
   Per opdracht beschrijf je de concrete drijver, score, onderbouwing en randvoorwaarde. */
const AUD_VB_CATS=[
 {cat:'Assurance-output',g:3,hint:'Welke verklaringen en rapportages levert de opdracht op?'},
 {cat:'Markt en verplichting',g:2,hint:'Wettelijke of vrijwillige controle; wat is de zekerheid de klant waard?'},
 {cat:'Klantwaarde',g:2,hint:'Waarde van de verklaring voor aandeelhouders, financiers of investeerders'},
 {cat:'Omvang',g:2,hint:'Omvang, groei en transactievolume van de onderneming'},
 {cat:'Structuur',g:3,hint:'Groepsstructuur, consolidatie, intercompany en eliminaties'},
 {cat:'Geografie',g:2,hint:'Buitenlandse activiteiten, lokale verslaggeving en vreemde valuta'},
 {cat:'Bedrijfsmodel',g:1,hint:'Eenvoud of complexiteit van de transactieketen'},
 {cat:'Data en systemen',g:2,hint:'Beschikbaarheid en kwaliteit van brondata en koppelingen'},
 {cat:'Technologie',g:2,hint:'Inzet van data-analyse en AI in de controle'},
 {cat:'Risico',g:3,hint:'Significante risico\'s, bijvoorbeeld omzet, voorraad of schattingen'},
 {cat:'Eerste jaar',g:2,hint:'Cliëntacceptatie, initiële systeemkennis, walkthroughs en openingsbalans'},
 {cat:'Proceskwaliteit',g:2,hint:'Controleklare oplevering, aansluitingen en herstelwerk'},
 {cat:'Planning en capaciteit',g:1,hint:'Uitvoering in of buiten het piekseizoen'},
 {cat:'Transactiestromen',g:1,hint:'Aantal en concentratie van inkoop- en verkoopstromen'},
 {cat:'Verslaggeving',g:2,hint:'Stelsel, toelichtingen, vreemde valuta en fiscale posities'},
 {cat:'Governance',g:1,hint:'Finance team en managementrespons'},
 {cat:'Relatie en strategie',g:1,hint:'Strategisch belang en leerwaarde van de klant'},
 {cat:'Benchmark',g:1,hint:'Positie ten opzichte van vergelijkbare opdrachten'},
 {cat:'Overig',g:3,hint:'Overige factoren, bijvoorbeeld snelle groei of een veranderende organisatie'}
];

/* Score guidance en governance */
const AUD_VB_SCORES=[
 {s:-2,t:'Sterk eenvoudiger / hoge efficiency',druk:'Sterk neerwaarts',vb:'Volledig gestandaardiseerde en gevalideerde data',eis:'Objectief bewijs en concrete randvoorwaarde'},
 {s:-1,t:'Beperkt eenvoudiger',druk:'Neerwaarts',vb:'Q2, één hoofdleverancier of controleklare oplevering',eis:'Korte motivering'},
 {s:0,t:'Normaal / basis',druk:'Neutraal',vb:'Geen bijzondere afwijking van basisprofiel',eis:'Geen afwijking van basisprofiel'},
 {s:1,t:'Beperkt complexer / hogere waarde',druk:'Opwaarts',vb:'Internationale component of verslaggevingscomplexiteit',eis:'Korte motivering'},
 {s:2,t:'Sterk complexer / hoge klantwaarde',druk:'Sterk opwaarts',vb:'Meerdere landen, complexe stromen of transactiecontext',eis:'Objectief bewijs en concrete scope-impact'}
];
const AUD_VB_GEWICHTEN=[
 {g:1,t:'Secundaire factor',vb:'Planning Q2 of één leverancier',gov:'Mag niet zelfstandig domineren'},
 {g:2,t:'Belangrijke factor',vb:'Data readiness of internationale activiteit',gov:'Reviewer controleert consistentie'},
 {g:3,t:'Kernfactor assurance-risico/waarde',vb:'Omzet, voorraad, consolidatie',gov:'Verplichte partnerbeoordeling'}
];
const AUD_VB_REGELS=[
 'Model is prijsanker, niet automatische offertegenerator.',
 'Per score minimaal één feit en randvoorwaarde documenteren.',
 'Afwijking buiten ±10% vereist directiegoedkeuring.',
 'Jaarlijks kalibreren met fees, delivery cost en marktdata.',
 'Uren en AI-efficiency intern meten, niet extern als prijsgrondslag gebruiken.'
];

/* Doorwerking van de basiskeuzes in de urenbegroting: een toeslag in procenten op uren en bedrag.
   VOORBEELDWAARDEN, te vervangen door de regels van Audit. Aan te passen onder Beheer. */
const AUD_UREN_REGELS={ifrs:12,groep:8,comp:3,intl:6,eerste:15};
const AUD_UREN_LABELS={ifrs:'IFRS als verslaggevingsstelsel',groep:'Groepscontrole (consolidatie en groepsinstructies)',comp:'Per significant component',intl:'Internationale componenten',eerste:'Voorstel initiële kosten eerste jaar'};
