import { StudioProject } from '../types/podcast';

export const DEFAULT_STUDIO_PROJECT: StudioProject = {
  settings: {
    stationName: 'Radio Onda Studio',
    stationTagline: 'Voci, appunti di regia e racconti sonori indipendenti',
    frequency: '104.5 MHz',
    hostName: 'A cura di Marco Bellini',
    theme: 'oceano',
    accentColor: '#9E3B2B',
    sidebarPosition: 'right',
    showVuMeter: true,
    showSpeedControl: true,
    showDownloadButton: true,
    showSearchTranscript: true,
    defaultTab: 'all',
  },
  episodes: [
    {
      id: 'ep-01',
      number: 'EP. 01',
      title: 'La voce dietro il vetro: microfoni, silenzi e ritmo radiofonico',
      subtitle:
        'Come nasce un programma parlato indipendente tra acustica domestica, pause curate e scrittura per l’ascolto.',
      date: '14 Marzo 2026',
      durationLabel: '24:18',
      mp3Url: '',
      coverUrl: '/src/assets/images/cover_studio_microfono_1796919804928.jpg',
      storyText:
        'Scrivere per la voce non significa leggere ad alta voce un articolo pensato per la pagina stampata. Quando si chiude la porta dello studio e resta soltanto la luce calda del banco di regia, ogni frase deve reggersi sul proprio ritmo respiratorio.\n\nIn questa puntata ripercorriamo le scelte concrete dietro la nascita di questo spazio: dal posizionamento del microfono dinamico per ridurre i rientri della stanza fino al modo in cui una pausa di due secondi può cambiare il peso di un intero racconto.',
      notes:
        '• Catena di ripresa usata in puntata: microfono dinamico cardioide a 12 cm con filtro antipop in metallo.\n• Approfondimento: perché registrare in ambienti non trattati richiede meno guadagno e una distanza ravvicinata.\n• Riferimenti citati: gli archivi storici delle trasmissioni notturne europee anni ’70 e le tecniche di montaggio su nastro.\n• Risorsa extra: prova a leggere il tuo testo ad alta voce segnando in rosso le pause prima di andare in registrazione.',
      transcript: `[00:00] Marco Bellini: Benvenuti in questa prima puntata registrata dal vivo nel nostro piccolo studio.
[00:06] Marco Bellini: Oggi parliamo del momento esatto in cui la spia rossa si accende e la stanza cambia temperatura.
[00:13] Marco Bellini: Molti pensano che servano sale insonorizzate costose, ma la differenza reale la fanno la distanza dal microfono e la cura dei silenzi.
[00:22] Ospite in studio: Quando togli le frasi superflue, anche una semplice intervista di dieci minuti acquista profondità.`,
    },
    {
      id: 'ep-02',
      number: 'EP. 02',
      title: 'Archivi sonori e memorie su nastro delle radio libere',
      subtitle:
        'Viaggio tra vecchie bobine, jingle artigianali e trasmissioni notturne recuperate dai mercatini.',
      date: '21 Marzo 2026',
      durationLabel: '31:45',
      mp3Url: '',
      coverUrl: '/src/assets/images/cover_onde_radio_1796919805034.jpg',
      storyText:
        'Negli scatoloni di cartone delle vecchie emittenti locali sopravvivono bobine magnetiche da un quarto di pollice incise oltre quarant’anni fa.\n\nAscoltandole oggi colpisce l’assenza di fretta: brani lasciati scorrere per intero, annunci improvvisati sul filo della mezzanotte e segnali orari costruiti con oscillatori fatti in casa.',
      notes:
        '• Reperti analizzati: bobine Scotch 207 da 7 pollici registrate a 19 cm/s.\n• Nota tecnica: il recupero dei nastri appiccicosi tramite essiccazione controllata a bassa temperatura.\n• Collegamenti utili: catalogazione cronologica per fascia oraria (notturni, dediche, bollettini).\n• Ascolto consigliato: presta attenzione al fruscio di fondo tra il minuto 00:06 e 00:15.',
      transcript: `[00:00] Marco Bellini: Questa sera sul tavolo abbiamo tre bobine originali provenienti da un’emittente cittadina del 1979.
[00:08] Marco Bellini: Ascoltate il fruscio caldo del nastro prima che parta il primo annuncio della mezzanotte.
[00:17] Archivio sonoro: "Siete sintonizzati sulle frequenze libere della città, restate con noi fino all’alba."`,
    },
    {
      id: 'ep-03',
      number: 'EP. 03',
      title: 'Paesaggi urbani alle tre di notte: registrare la città che dorme',
      subtitle:
        'Field recording con registratore portatile tra stazioni vuote, tram notturni e pioggia sui lampioni.',
      date: '28 Marzo 2026',
      durationLabel: '19:52',
      mp3Url: '',
      coverUrl: '/src/assets/images/cover_notte_fm_1796919805298.jpg',
      storyText:
        'Quando il traffico giornaliero si spegne, l’architettura sonora della città cambia completamente: emergono i ronzii dei trasformatori, gli scambi ferroviari a chilometri di distanza e il riverbero dei passi sotto i portici.\n\nPortare un paio di capsule stereofoniche fuori dallo studio significa ascoltare luoghi familiari come se fossero inediti.',
      notes:
        '• Attrezzatura da campo: registratore portatile a 24 bit / 48 kHz con coppia XY e protezione antivento.\n• Mappa delle riprese: 03:10 piazza della stazione, 03:45 passaggio del tram di servizio, 04:15 prima pioggia.\n• Consiglio pratico: indossa sempre cuffie chiuse durante le riprese esterne per accorgerti subito di vibrazioni o vento.',
      transcript: `[00:00] Marco Bellini: Siamo usciti dallo studio alle tre del mattino con un registratore stereo e un paio di cuffie chiuse.
[00:09] Marco Bellini: In assenza del traffico diurno si distinguono dettagli invisibili, come i trasformatori elettrici e l’eco dei portici.
[00:18] Marco Bellini: Questo tappeto ambientale diventa la colonna sonora naturale per chiudere la nostra trilogia di marzo.`,
    },
  ],
};
