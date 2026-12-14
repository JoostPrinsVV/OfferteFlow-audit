/* Demogegevens die zowel de disciplines als het beheerdersdashboard gebruiken.
   Wordt vóór app-extra.js geladen. */
const DISCIPLINES=[{k:'accountancy',t:'Accountancy',kort:'AC'},{k:'audit',t:'Audit',kort:'AU'}];   // een nieuwe discipline: hier één regel toevoegen
const KLANT_SEED=['De Groot Advies B.V.','Kwekerij Westland Fresh'];   // klanten die al zijn aangemaakt in AFAS en Ilse
function onbStd(d){return [{t:'Gegevens aangeleverd om onboarding te kunnen starten',s:'Controleer of alle benodigde klantgegevens zijn ontvangen voor de start van het onboardingproces.',wie:'Mark T.',datum:d[0],status:'doing'},
  {t:'Cliëntonderzoek is afgerond',s:'Voer het cliëntonderzoek uit conform de compliance-vereisten en documenteer de resultaten.',wie:'Sophie K.',datum:d[1],status:'open'},
  {t:'AFAS en Ilse entiteiten zijn aangemaakt',s:'Maak de benodigde entiteiten aan in AFAS en Ilse zodat de administratie kan worden gestart.',wie:'Lisa M.',datum:d[2],status:'open'}];}
function ONB_SEED(){return {'Bakkerij van Dijk B.V.':{start:'15 jan 2025',tasks:onbStd(['20 jan 2025','25 jan 2025','28 jan 2025'])},
  'De Groot Advies B.V.':{start:'10 feb 2025',tasks:(()=>{const t=onbStd(['14 feb 2025','20 feb 2025','24 feb 2025']);t[0].status='done';t[1].status='doing';return t;})()}};}
