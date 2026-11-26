// =====================================================================
// i18n.mjs — dicionários de UI e helpers de texto bilíngue.
// Inglês ("en") é sempre o fallback e a alternativa do toggle.
// =====================================================================

import { HANZI_UI } from "./hanzi-i18n.mjs";

export const UI = {
  en: { cal: "Calendar", roteiro: "Itinerary", trans: "Transport", places: "Places", map: "Map", stays: "Lodging", food: "Food",
    buyAll: "All", buyTrain: "Trains", buyTour: "Sights", buyShow: "Shows", buySortOpen: "Sale opens", buySortDate: "Trip date", buySortAria: "Sort", buyKindAria: "Filter by type",
    study: "Study", studyIntro: "Flashcards with the phrases from the Phrases tab. Recognise: see the Chinese, recall the meaning. Speak: see the meaning, say it in Chinese. Tap the card for the answer, then mark \"Got it\" or \"Again\" (or swipe: right = got it). Progress stays on this device.", studyRead: "Recognise", studySay: "Speak", studyModeAria: "Study mode", studyAll: "Everything", studyReview: "To review", studyKnow: "Got it", studyAgain: "Again", studyTap: "Tap to see the answer", studyExit: "Back", studyDone: "Round done", studyRetry: "Practise the misses", studyBack: "Back to the list",
    phrases: "Phrases", phrasesIntro: "The basics for getting by. Tap a phrase to show it full screen to the person; 🔊 plays it (if the phone has the Chinese voice).", phraseHint: "Show this screen to the person", listen: "Listen",
    buy: "To buy", buyIntro: "What still needs booking. Many things in China only go on sale close to the date (trains 15 days before). Tap \"Bought\" and it's saved on this device.", buyOnSale: "On sale", buyOpens: "Opens", buyDone: "Bought", buyMark: "Bought", buyLink: "Buy", buyPend: "{n} things left to buy", buyPend1: "1 thing left to buy", buyOpenN: "{n} on sale now",
    trip: "Trip", cards: "Flashcards", more: "More", now: "Now", next: "Next", backToday: "Back to today", tonight: "Sleeping tonight", showDriver: "Show the driver", close: "Close", details: "Details", dayWord: "Day", ofWord: "of", daysLeft: "{n} days to go", daysLeft1: "1 day to go", navAria: "Main navigation", driverHint: "Show this screen to the taxi driver",
    decision: "Decision", decOpen: "open", pick: "Choose", change: "Undo choice", optional: "optional", skip: "Skip", unskip: "Bring back", decOne: "open decision", decMany: "open decisions",
    checkIn: "Check-in", checkOut: "Check-out", conf: "Booking code", price: "Price", phone: "Phone",
    allDays: "All days", dayAria: "Filter by day", prevDay: "Previous day", nextDay: "Next day",
    mkPlace: "places", mkStay: "lodging", mkStayOnly: "Stays only", mkStation: "stations/airports", mkFood: "restaurants",
    showAll: "Show all", highlight: "highlight", move: "transfer", today: "Today", mapApp: "maps app", transfers: "Transfers",
    filterHint: 'Tap a city to see only it (applies to all tabs). "Show all" clears the filter.',
    flights: "Flights", moves: "Transfers along the trip", nights: "nights", base: "base", bases: "bases",
    theme: "Toggle dark mode", fontSize: "Text size", langAria: "Language", tabsAria: "Sections", filterAria: "Filter by city",
    mapFallback: "🗺️ The live map needs internet — with an eSIM/Wi-Fi it works right here, no app needed. For fully offline use, import the my-trip.kml file into a maps app (Organic Maps, Maps.me, OsmAnd…). The other tabs work offline.",
    wd: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    mon: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    wf: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] },
  pt: { cal: "Calendário", roteiro: "Roteiro", trans: "Transportes", places: "Lugares", map: "Mapa", stays: "Hospedagem", food: "Restaurantes",
    buyAll: "Tudo", buyTrain: "Trens", buyTour: "Passeios", buyShow: "Shows", buySortOpen: "Abre primeiro", buySortDate: "Data da viagem", buySortAria: "Ordenar", buyKindAria: "Filtrar por tipo",
    study: "Estudar", studyIntro: "Flashcards com as frases da aba Frases. Reconhecer: vê o chinês e lembra o sentido. Falar: vê a tradução e diz em chinês. Toque na carta para ver a resposta e marque \"Sei\" ou \"Revisar\" (ou arraste: direita = sei). O progresso fica salvo neste aparelho.", studyRead: "Reconhecer", studySay: "Falar", studyModeAria: "Modo de estudo", studyAll: "Tudo", studyReview: "Para revisar", studyKnow: "Sei", studyAgain: "Revisar", studyTap: "Toque para ver a resposta", studyExit: "Voltar", studyDone: "Fim da rodada", studyRetry: "Treinar os que errei", studyBack: "Voltar à lista",
    phrases: "Frases", phrasesIntro: "O básico para se virar. Toque numa frase para mostrar em tela cheia à pessoa; o 🔊 fala a frase (se o celular tiver a voz em chinês).", phraseHint: "Mostre esta tela para a pessoa", listen: "Ouvir",
    buy: "Comprar", buyIntro: "O que ainda falta reservar. Muita coisa na China só vende perto da data (trem: 15 dias antes). Toque em \"Já comprei\" e fica salvo neste aparelho.", buyOnSale: "À venda", buyOpens: "Abre", buyDone: "Comprado", buyMark: "Já comprei", buyLink: "Comprar", buyPend: "{n} compras pendentes", buyPend1: "1 compra pendente", buyOpenN: "{n} já à venda",
    trip: "Viagem", cards: "Flashcards", more: "Mais", now: "Agora", next: "A seguir", backToday: "Voltar para hoje", tonight: "Onde dormir hoje", showDriver: "Mostrar ao taxista", close: "Fechar", details: "Detalhes", dayWord: "Dia", ofWord: "de", daysLeft: "Faltam {n} dias", daysLeft1: "Falta 1 dia", navAria: "Navegação principal", driverHint: "Mostre esta tela ao motorista do táxi",
    decision: "Decisão", decOpen: "em aberto", pick: "Escolher", change: "Desfazer escolha", optional: "opcional", skip: "Pular", unskip: "Incluir de volta", decOne: "decisão em aberto", decMany: "decisões em aberto",
    checkIn: "Check-in", checkOut: "Check-out", conf: "Reserva", price: "Preço", phone: "Telefone",
    allDays: "Todos os dias", dayAria: "Filtrar por dia", prevDay: "Dia anterior", nextDay: "Próximo dia",
    mkPlace: "lugares", mkStay: "hospedagem", mkStayOnly: "Só estadias", mkStation: "estações/aeroportos", mkFood: "restaurantes",
    showAll: "Mostrar tudo", highlight: "destaque", move: "deslocamento", today: "Hoje", mapApp: "app de mapa", transfers: "Deslocamentos",
    filterHint: 'Toque numa cidade para ver só ela (vale pra todas as abas). "Mostrar tudo" limpa o filtro.',
    flights: "Voos", moves: "Deslocamentos no roteiro", nights: "noites", base: "base", bases: "bases",
    theme: "Alternar modo escuro", fontSize: "Tamanho do texto", langAria: "Idioma", tabsAria: "Seções", filterAria: "Filtrar por cidade",
    mapFallback: "🗺️ O mapa ao vivo precisa de internet — com eSIM/Wi-Fi funciona aqui mesmo, sem instalar nada. Só para usar 100% offline, importe o arquivo my-trip.kml num app de mapa (Organic Maps, Maps.me, OsmAnd…). As outras abas funcionam offline.",
    wd: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
    mon: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
    wf: ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"] },
  es: { cal: "Calendario", roteiro: "Itinerario", trans: "Transportes", places: "Lugares", map: "Mapa", stays: "Alojamiento", food: "Comida",
    buyAll: "Todo", buyTrain: "Trenes", buyTour: "Paseos", buyShow: "Shows", buySortOpen: "Abre primero", buySortDate: "Fecha del viaje", buySortAria: "Ordenar", buyKindAria: "Filtrar por tipo",
    study: "Estudiar", studyIntro: "Flashcards con las frases de la pestaña Frases. Reconocer: ves el chino y recuerdas el sentido. Hablar: ves la traducción y lo dices en chino. Toca la carta para ver la respuesta y marca \"Lo sé\" o \"Repasar\" (o desliza: derecha = lo sé). El progreso se guarda en este dispositivo.", studyRead: "Reconocer", studySay: "Hablar", studyModeAria: "Modo de estudio", studyAll: "Todo", studyReview: "Para repasar", studyKnow: "Lo sé", studyAgain: "Repasar", studyTap: "Toca para ver la respuesta", studyExit: "Volver", studyDone: "Fin de la ronda", studyRetry: "Practicar los fallos", studyBack: "Volver a la lista",
    phrases: "Frases", phrasesIntro: "Lo básico para arreglarse. Toca una frase para mostrarla a pantalla completa; el 🔊 la dice (si el móvil tiene la voz en chino).", phraseHint: "Muestra esta pantalla a la persona", listen: "Escuchar",
    buy: "Comprar", buyIntro: "Lo que falta reservar. Mucho en China solo se vende cerca de la fecha (tren: 15 días antes). Toca \"Ya compré\" y queda guardado en este dispositivo.", buyOnSale: "A la venta", buyOpens: "Abre", buyDone: "Comprado", buyMark: "Ya compré", buyLink: "Comprar", buyPend: "{n} compras pendientes", buyPend1: "1 compra pendiente", buyOpenN: "{n} ya a la venta",
    trip: "Viaje", cards: "Tarjetas", more: "Más", now: "Ahora", next: "Después", backToday: "Volver a hoy", tonight: "Dónde dormir hoy", showDriver: "Mostrar al taxista", close: "Cerrar", details: "Detalles", dayWord: "Día", ofWord: "de", daysLeft: "Faltan {n} días", daysLeft1: "Falta 1 día", navAria: "Navegación principal", driverHint: "Muestra esta pantalla al taxista",
    decision: "Decisión", decOpen: "pendiente", pick: "Elegir", change: "Deshacer elección", optional: "opcional", skip: "Saltar", unskip: "Incluir de nuevo", decOne: "decisión pendiente", decMany: "decisiones pendientes",
    checkIn: "Check-in", checkOut: "Check-out", conf: "Reserva", price: "Precio", phone: "Teléfono",
    allDays: "Todos los días", dayAria: "Filtrar por día", prevDay: "Día anterior", nextDay: "Día siguiente",
    mkPlace: "lugares", mkStay: "alojamiento", mkStayOnly: "Solo alojamientos", mkStation: "estaciones/aeropuertos", mkFood: "restaurantes",
    showAll: "Mostrar todo", highlight: "destacado", move: "traslado", today: "Hoy", mapApp: "app de mapas", transfers: "Traslados",
    filterHint: 'Toca una ciudad para ver solo esa (vale para todas las pestañas). "Mostrar todo" limpia el filtro.',
    flights: "Vuelos", moves: "Traslados del viaje", nights: "noches", base: "base", bases: "bases",
    theme: "Alternar modo oscuro", fontSize: "Tamaño del texto", langAria: "Idioma", tabsAria: "Secciones", filterAria: "Filtrar por ciudad",
    mapFallback: "🗺️ El mapa en vivo necesita internet — con eSIM/Wi-Fi funciona aquí mismo, sin instalar nada. Solo para uso 100% sin conexión, importa el archivo my-trip.kml en una app de mapas (Organic Maps, Maps.me, OsmAnd…). Las otras pestañas funcionan sin conexión.",
    wd: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
    mon: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
    wf: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] },
  fr: { trip: "Voyage", cards: "Cartes", cal: "Calendrier", roteiro: "Itinéraire", trans: "Transports", places: "Lieux", map: "Carte", stays: "Hébergement", food: "Restaurants",
    checkIn: "Arrivée", checkOut: "Départ", conf: "Réservation", price: "Prix", phone: "Téléphone",
    allDays: "Tous les jours", dayAria: "Filtrer par jour", prevDay: "Jour précédent", nextDay: "Jour suivant",
    mkPlace: "lieux", mkStay: "hébergement", mkStayOnly: "Hébergements seuls", mkStation: "gares/aéroports", mkFood: "restaurants",
    showAll: "Tout afficher", highlight: "incontournable", move: "trajet", today: "Aujourd’hui", mapApp: "appli de cartes", transfers: "Trajets",
    filterHint: 'Touchez une ville pour ne voir qu’elle (vaut pour tous les onglets). "Tout afficher" réinitialise.',
    flights: "Vols", moves: "Trajets du voyage", nights: "nuits", base: "base", bases: "bases",
    theme: "Basculer le mode sombre", fontSize: "Taille du texte", langAria: "Langue", tabsAria: "Sections", filterAria: "Filtrer par ville",
    mapFallback: "🗺️ La carte en direct a besoin d’internet — avec une eSIM/Wi-Fi elle marche ici même, sans appli. Pour un usage 100% hors ligne, importez le fichier my-trip.kml dans une appli de cartes (Organic Maps, Maps.me, OsmAnd…). Les autres onglets fonctionnent hors ligne.",
    wd: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
    mon: ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"],
    wf: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"] },
  de: { trip: "Reise", cards: "Karteikarten", cal: "Kalender", roteiro: "Reiseplan", trans: "Transport", places: "Orte", map: "Karte", stays: "Unterkunft", food: "Essen",
    checkIn: "Check-in", checkOut: "Check-out", conf: "Buchung", price: "Preis", phone: "Telefon",
    allDays: "Alle Tage", dayAria: "Nach Tag filtern", prevDay: "Vorheriger Tag", nextDay: "Nächster Tag",
    mkPlace: "Orte", mkStay: "Unterkunft", mkStayOnly: "Nur Unterkünfte", mkStation: "Bahnhöfe/Flughäfen", mkFood: "Restaurants",
    showAll: "Alle zeigen", highlight: "Highlight", move: "Transfer", today: "Heute", mapApp: "Karten-App", transfers: "Transfers",
    filterHint: 'Tippe eine Stadt an, um nur sie zu sehen (gilt für alle Tabs). "Alle zeigen" setzt zurück.',
    flights: "Flüge", moves: "Transfers der Reise", nights: "Nächte", base: "Basis", bases: "Basen",
    theme: "Dunkelmodus umschalten", fontSize: "Textgröße", langAria: "Sprache", tabsAria: "Bereiche", filterAria: "Nach Stadt filtern",
    mapFallback: "🗺️ Die Live-Karte braucht Internet — mit eSIM/WLAN funktioniert sie direkt hier, ohne App. Nur für 100% offline importiere die Datei my-trip.kml in eine Karten-App (Organic Maps, Maps.me, OsmAnd…). Die anderen Tabs funktionieren offline.",
    wd: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
    mon: ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"],
    wf: ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"] },
  it: { trip: "Viaggio", cards: "Schede", cal: "Calendario", roteiro: "Itinerario", trans: "Trasporti", places: "Luoghi", map: "Mappa", stays: "Alloggio", food: "Ristoranti",
    checkIn: "Check-in", checkOut: "Check-out", conf: "Prenotazione", price: "Prezzo", phone: "Telefono",
    allDays: "Tutti i giorni", dayAria: "Filtra per giorno", prevDay: "Giorno precedente", nextDay: "Giorno successivo",
    mkPlace: "luoghi", mkStay: "alloggio", mkStayOnly: "Solo alloggi", mkStation: "stazioni/aeroporti", mkFood: "ristoranti",
    showAll: "Mostra tutto", highlight: "imperdibile", move: "spostamento", today: "Oggi", mapApp: "app di mappe", transfers: "Spostamenti",
    filterHint: 'Tocca una città per vedere solo quella (vale per tutte le schede). "Mostra tutto" azzera.',
    flights: "Voli", moves: "Spostamenti del viaggio", nights: "notti", base: "base", bases: "basi",
    theme: "Attiva modalità scura", fontSize: "Dimensione del testo", langAria: "Lingua", tabsAria: "Sezioni", filterAria: "Filtra per città",
    mapFallback: "🗺️ La mappa dal vivo ha bisogno di internet — con eSIM/Wi-Fi funziona qui, senza app. Solo per l’uso 100% offline importa il file my-trip.kml in un’app di mappe (Organic Maps, Maps.me, OsmAnd…). Le altre schede funzionano offline.",
    wd: ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"],
    mon: ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"],
    wf: ["Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato", "Domenica"] },
};

export const LANG_LABEL = { en: "English", pt: "Português", es: "Español", fr: "Français", de: "Deutsch", it: "Italiano", zh: "中文", ja: "日本語" };

// textos do bloco "Google My Maps" da aba Mapa (fallback: en)
export const MAPTOOLS = {
  en: { dl: "Download points (.kml)", my: "Open Google My Maps", tip: "Download the .kml, then in My Maps: Create map → Import → upload the file → all points appear (no app)." },
  pt: { dl: "Baixar pontos (.kml)", my: "Abrir Google My Maps", tip: "Baixe o .kml e, no My Maps: Criar mapa → Importar → suba o arquivo → todos os pontos aparecem (sem app)." },
  es: { dl: "Descargar puntos (.kml)", my: "Abrir Google My Maps", tip: "Descarga el .kml y, en My Maps: Crear mapa → Importar → sube el archivo → aparecen todos los puntos (sin app)." },
  fr: { dl: "Télécharger les points (.kml)", my: "Ouvrir Google My Maps", tip: "Téléchargez le .kml puis, dans My Maps : Créer une carte → Importer → envoyer le fichier → tous les points apparaissent (sans appli)." },
  de: { dl: "Punkte laden (.kml)", my: "Google My Maps öffnen", tip: "Lade die .kml und in My Maps: Karte erstellen → Importieren → Datei hochladen → alle Punkte erscheinen (ohne App)." },
  it: { dl: "Scarica punti (.kml)", my: "Apri Google My Maps", tip: "Scarica il .kml e in My Maps: Crea mappa → Importa → carica il file → compaiono tutti i punti (senza app)." },
};

// Períodos do dia. A ordem aqui é a ordem de render — não reordene.
export const PERIODS = ["morning", "afternoon", "night"];

export const PERIOD_LABEL = {
  en: { morning: "Morning", afternoon: "Afternoon", night: "Night" },
  pt: { morning: "Manhã", afternoon: "Tarde", night: "Noite" },
  es: { morning: "Mañana", afternoon: "Tarde", night: "Noche" },
  fr: { morning: "Matin", afternoon: "Après-midi", night: "Soir" },
  de: { morning: "Morgen", afternoon: "Nachmittag", night: "Abend" },
  it: { morning: "Mattina", afternoon: "Pomeriggio", night: "Sera" },
};

for (const [lang, strings] of Object.entries(HANZI_UI)) Object.assign(UI[lang], strings);

export const PERIOD_ICON = { morning: "☀", afternoon: "◐", night: "☾" };

export const periodStr = (lang, key) => ((PERIOD_LABEL[lang] || PERIOD_LABEL.en)[key] ?? PERIOD_LABEL.en[key]);

export const uiStr = (lang, key) => ((UI[lang] || UI.en)[key] ?? UI.en[key]);
export const mapToolStr = (lang, key) => ((MAPTOOLS[lang] || MAPTOOLS.en)[key] ?? MAPTOOLS.en[key]);

// true quando o valor é um objeto bilíngue { en: "...", pt: "..." }
export const isBi = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);

// pega o texto de um valor (string ou objeto bilíngue) num idioma
export const tx = (v, lang) => (isBi(v) ? (v[lang] ?? v.en ?? Object.values(v)[0] ?? "") : (v ?? ""));

// Faixas de restaurante. A ordem aqui é a ordem de render dentro de cada cidade
// (do mais chique ao mais simples) — não reordene.
export const TIER_ORDER = ["fine", "mid", "local"];

export const TIER_LABEL = {
  en: { fine: "Fine dining", mid: "Mid-range", local: "Local & cheap" },
  pt: { fine: "Alta gastronomia", mid: "Meio-termo", local: "Local e barato" },
  es: { fine: "Alta cocina", mid: "Intermedio", local: "Local y barato" },
  fr: { fine: "Gastronomique", mid: "Intermédiaire", local: "Local & abordable" },
  de: { fine: "Gehobene Küche", mid: "Mittelklasse", local: "Lokal & günstig" },
  it: { fine: "Alta cucina", mid: "Fascia media", local: "Locale & economico" },
};

export const tierStr = (lang, key) => ((TIER_LABEL[lang] || TIER_LABEL.en)[key] ?? TIER_LABEL.en[key]);
