// DOM Elements
const totalPhrasesCount = document.getElementById('total-phrases-count');
const starredPhrasesCount = document.getElementById('starred-phrases-count');
const favoritesStatus = document.getElementById('favorites-status');
const sectionCountLabel = document.getElementById('section-count-label');
const exerciseMenu = document.getElementById('exercise-menu');
const studyView = document.getElementById('study-view');
const studyTitle = document.getElementById('study-title');
const backToExercises = document.getElementById('back-to-exercises');
const backToExercisesLabel = document.getElementById('back-to-exercises-label');
const shortcutVerbMenu = document.getElementById('shortcut-verb-menu');
const shortcutModeMenu = document.getElementById('shortcut-mode-menu');
const shortcutVerbs = document.getElementById('shortcut-verbs');
const shortcutVerbsTitle = document.getElementById('shortcut-verbs-title');
const shortcutModeTitle = document.getElementById('shortcut-mode-title');
const shortcutOnly = document.getElementById('shortcut-only');
const shortcutWithPhrases = document.getElementById('shortcut-with-phrases');
const connectorModeMenu = document.getElementById('connector-mode-menu');
const connectorModeTitle = document.getElementById('connector-mode-title');
const connectorOnly = document.getElementById('connector-only');
const connectorWithPhrases = document.getElementById('connector-with-phrases');
const sectionButtons = new Map(Array.from(exerciseMenu.querySelectorAll('[data-section]'),
    button => [button.dataset.section, button]));
const homeProgressButton = document.getElementById('home-progress');
const homeCoursesButton = document.getElementById('home-courses');
const courseProgress = document.getElementById('course-progress');
const courseCount = document.getElementById('course-count');
const coursePercentage = document.getElementById('course-percentage');
const homeSectionsTitle = document.getElementById('home-sections-title');
const homeProgressNote = document.getElementById('home-progress-note');
const homeTitle = document.title;
const sectionProgress = document.getElementById('section-progress');
const progressNote = document.getElementById('progress-note');
const restartSection = document.getElementById('restart-section');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const categorySelect = document.getElementById('category-select');
const categoryLabel = document.getElementById('category-label');
const shortcutsGuide = document.getElementById('shortcuts-guide');
const shortcutVerbDescription = document.getElementById('shortcut-verb-description');
const toggleStarredFilter = document.getElementById('toggle-starred-filter');
const starredOnlyBadge = document.getElementById('starred-only-badge');

const voiceSelect = document.getElementById('voice-select');
const spanishVoiceSelect = document.getElementById('spanish-voice-select');
const speedRange = document.getElementById('speed-range');
const speedLabel = document.getElementById('speed-label');
const voiceStatus = document.getElementById('voice-status');
const speechSettingsStatus = document.getElementById('speech-settings-status');

const cardIndexLabel = document.getElementById('card-index-label');
const cardCategoryLabel = document.getElementById('card-category-label');
const starBtn = document.getElementById('star-btn');
const englishText = document.getElementById('english-text');
const spanishCard = document.getElementById('spanish-card');
const spanishText = document.getElementById('spanish-text');
const revealBtn = document.getElementById('reveal-btn');
const englishCard = document.getElementById('english-card');
const questionAnswer = document.getElementById('question-answer');
const answerEnglish = document.getElementById('answer-english');
const answerSpanish = document.getElementById('answer-spanish');
const playAnswerBtn = document.getElementById('play-answer-btn');
const answerLabel = document.getElementById('answer-label');
const shortcutNote = document.getElementById('shortcut-note');
const shortcutSourceContainer = document.getElementById('shortcut-source-container');
const shortcutSource = document.getElementById('shortcut-source');

const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const playEnBtn = document.getElementById('play-en-btn');
const playEsBtn = document.getElementById('play-es-btn');
const shuffleBtn = document.getElementById('shuffle-btn');

const autoplayToggle = document.getElementById('autoplay-toggle');
const autoplayDescription = document.getElementById('autoplay-description');
const autoplaySettings = document.getElementById('autoplay-settings');
const delayEnRange = document.getElementById('delay-en-range');
const delayEsRange = document.getElementById('delay-es-range');
const delayEnLabel = document.getElementById('delay-en-label');
const delayEsLabel = document.getElementById('delay-es-label');

const sections = {
    phrases: { cards: PHRASES_DATA, countLabel: 'Frases', itemLabel: 'Frase', search: 'Buscar frase…' },
    construction: { cards: MANUAL_DATA.construction, countLabel: 'Frases', itemLabel: 'Frase', search: 'Buscar frase…' },
    tenses: { cards: MANUAL_DATA.tenses, countLabel: 'Ejemplos', itemLabel: 'Ejemplo', search: 'Buscar ejemplo…' },
    vocabulary: { cards: MANUAL_DATA.vocabulary, countLabel: 'Palabras', itemLabel: 'Palabra', search: 'Buscar palabra…' },
    questions: { cards: MANUAL_DATA.questions, countLabel: 'Preguntas', itemLabel: 'Pregunta', search: 'Buscar pregunta o respuesta…' },
    shortcuts: { cards: SHORTCUTS_DATA, countLabel: 'Atajos', itemLabel: 'Atajo', search: 'Buscar atajo, significado o ejemplo…' },
    connectors: { cards: CONNECTORS_DATA, countLabel: 'Conectores', itemLabel: 'Conector', search: 'Buscar conector o significado…' },
};
const speech = window.speechSynthesis;
let activeSection = null;
let activeShortcutVerb = null;
let activeShortcutMode = null;
let activeConnectorMode = null;
let currentPhrasesList = []; // Active list matching current filters
let currentIndex = 0;
let starredPhrases = new Set();
let starredOnly = false;
let isAutoplayRunning = false;
let autoplayTimeout = null;
let autoplayRun = 0;
const sectionPositions = new Map();
const positionPrefix = 'englishapp_progress_';
const visitPrefix = 'englishapp_seen_';
const visitedCards = new Set();
const courseCards = new Map();
const courseTotals = new Map();
const courseStats = new Map();
const courseNumber = new Intl.NumberFormat('es-ES');
const coursePercent = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1, style: 'percent' });

const speechSettingsKey = 'englishapp_speech_settings';
const speechRanges = [
    { key: 'speed', input: speedRange, label: speedLabel, suffix: 'x' },
    { key: 'delayEn', input: delayEnRange, label: delayEnLabel, suffix: 's' },
    { key: 'delayEs', input: delayEsRange, label: delayEsLabel, suffix: 's' },
];
let preferredEnglish = 'auto';
let preferredSpanish = 'auto';
let englishVoices = [];
let spanishVoices = [];

// Initialize App
window.addEventListener('DOMContentLoaded', () => {
    // Load Starred set from localStorage
    try {
        const savedStars = JSON.parse(localStorage.getItem('starred_phrases'));
        if (Array.isArray(savedStars)) {
            starredPhrases = new Set(savedStars.filter(isCardId));
        }
    } catch {
        favoritesStatus.hidden = false;
    }
    loadSpeechSettings();
    initCourseProgress();
    const section = history.state?.exercise;
    if (sectionButtons.has(section)) showExercise(section, history.state.verb, history.state.mode);
    else showHomeTab(history.state?.home);

    // Load voices
    if (speech) {
        initVoices();
        speech.addEventListener('voiceschanged', initVoices);
    } else {
        showVoiceStatus('Este navegador no permite la pronunciación de las fichas.');
    }
});

function showExercise(section, verb = null, mode = null) {
    stopAutoplay();
    activeSection = section;
    activeShortcutVerb = section === 'shortcuts' && Object.hasOwn(SHORTCUT_GROUPS, verb) ? verb : null;
    activeShortcutMode = activeShortcutVerb && ['shortcuts', 'phrases'].includes(mode) ? mode : null;
    activeConnectorMode = section === 'connectors' && ['connectors', 'phrases'].includes(mode) ? mode : null;
    exerciseMenu.hidden = true;
    studyView.hidden = true;
    shortcutVerbMenu.hidden = true;
    shortcutModeMenu.hidden = true;
    connectorModeMenu.hidden = true;

    if (section === 'shortcuts' && !activeShortcutMode) {
        document.title = 'Atajos · Connect English';
        if (activeShortcutVerb) {
            shortcutModeTitle.textContent = activeShortcutVerb;
            shortcutOnly.querySelector('span').textContent = 'Atajos de ' + activeShortcutVerb;
            shortcutWithPhrases.querySelector('span').textContent = 'Frases de atajos de ' + activeShortcutVerb;
            shortcutModeMenu.hidden = false;
            shortcutModeTitle.focus({ preventScroll: true });
        } else {
            shortcutVerbMenu.hidden = false;
            shortcutVerbsTitle.focus({ preventScroll: true });
        }
        window.scrollTo(0, 0);
        return;
    }

    if (section === 'connectors' && !activeConnectorMode) {
        document.title = 'Conectores · Connect English';
        connectorModeMenu.hidden = false;
        connectorModeTitle.focus({ preventScroll: true });
        window.scrollTo(0, 0);
        return;
    }

    let title = sectionButtons.get(section).querySelector('.course-name').textContent;
    if (section === 'shortcuts') {
        sections.shortcuts.cards = expressionPracticeCards(
            SHORTCUTS_DATA.filter(card => card.category === activeShortcutVerb), activeShortcutMode === 'phrases');
        title = activeShortcutMode === 'shortcuts'
            ? 'Atajos de ' + activeShortcutVerb
            : 'Frases de atajos de ' + activeShortcutVerb;
        sections.shortcuts.countLabel = activeShortcutMode === 'shortcuts' ? 'Atajos' : 'Prácticas';
        sections.shortcuts.itemLabel = activeShortcutMode === 'shortcuts' ? 'Atajo' : 'Práctica';
        sections.shortcuts.search = activeShortcutMode === 'shortcuts'
            ? 'Buscar atajo o significado…' : 'Buscar atajo, significado o frase…';
    }
    if (section === 'connectors') {
        sections.connectors.cards = expressionPracticeCards(CONNECTORS_DATA, activeConnectorMode === 'phrases');
        title = activeConnectorMode === 'connectors' ? 'Conectores' : 'Frases de Conectores';
        sections.connectors.countLabel = activeConnectorMode === 'connectors' ? 'Conectores' : 'Prácticas';
        sections.connectors.itemLabel = activeConnectorMode === 'connectors' ? 'Conector' : 'Práctica';
        sections.connectors.search = activeConnectorMode === 'connectors'
            ? 'Buscar conector o significado…' : 'Buscar conector, significado o frase…';
    }
    selectSection(section);
    backToExercisesLabel.textContent = section === 'shortcuts' ? activeShortcutVerb
        : section === 'connectors' ? 'Conectores' : 'Ejercicios';
    studyTitle.textContent = title;
    document.title = `${title} · Connect English`;
    exerciseMenu.hidden = true;
    studyView.hidden = false;
    studyTitle.focus({ preventScroll: true });
    window.scrollTo(0, 0);
}

function showExerciseMenu() {
    const previousButton = sectionButtons.get(activeSection);
    stopAutoplay();
    activeSection = null;
    activeShortcutVerb = null;
    activeShortcutMode = null;
    activeConnectorMode = null;
    document.title = homeTitle;
    studyView.hidden = true;
    shortcutVerbMenu.hidden = true;
    shortcutModeMenu.hidden = true;
    connectorModeMenu.hidden = true;
    exerciseMenu.hidden = false;
    showHomeTab(history.state?.home);
    previousButton?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
}

function showHomeTab(tab) {
    const showCourses = tab === 'courses';
    homeProgressButton.setAttribute('aria-pressed', String(!showCourses));
    homeCoursesButton.setAttribute('aria-pressed', String(showCourses));
    courseProgress.hidden = showCourses;
    homeSectionsTitle.textContent = showCourses ? 'Prácticas disponibles' : 'Ejercicios por sección';
    renderCourseProgress();
}

function visitKey(section, id) {
    return visitPrefix + section + ':' + id;
}

function initCourseProgress() {
    // Both expression modes share the expression itself. Example sentences are separate practices.
    const practiceGroups = [];
    for (const [section, { cards }] of Object.entries(sections)) {
        if (section === 'shortcuts' || section === 'connectors') continue;
        practiceGroups.push({ section, key: section, cards });
    }
    for (const verb of Object.keys(SHORTCUT_GROUPS)) {
        const cards = expressionPracticeCards(SHORTCUTS_DATA.filter(card => card.category === verb), true);
        const key = 'shortcuts_' + verb.toLowerCase();
        practiceGroups.push(
            { section: 'shortcuts', key: key + '_phrases', cards },
            { section: 'shortcuts', key: key + '_shortcuts', cards: cards.filter(card => card.practiceType === 'shortcut') },
        );
    }
    const connectorCards = expressionPracticeCards(CONNECTORS_DATA, true);
    practiceGroups.push(
        { section: 'connectors', key: 'connectors_phrases', cards: connectorCards },
        { section: 'connectors', key: 'connectors_connectors', cards: connectorCards.filter(card => card.practiceType === 'connector') },
    );
    for (const { section, cards } of practiceGroups) {
        for (const { id } of cards) courseCards.set(visitKey(section, id), section);
    }
    for (const section of courseCards.values()) {
        courseTotals.set(section, (courseTotals.get(section) ?? 0) + 1);
    }
    for (const [section, button] of sectionButtons) {
        const bar = document.createElement('progress');
        bar.max = courseTotals.get(section);
        bar.setAttribute('aria-hidden', 'true');
        const stats = document.createElement('span');
        stats.className = 'course-card-stats';
        const count = document.createElement('span');
        const percentage = document.createElement('span');
        stats.append(count, percentage);
        button.append(bar, stats);
        courseStats.set(section, { bar, count, percentage });
    }

    try {
        for (let index = 0; index < localStorage.length; index++) {
            const key = localStorage.key(index);
            if (courseCards.has(key)) visitedCards.add(key);
        }
    } catch {
        progressStorageFailed();
    }
    // Earlier releases recorded only a last position for each practice.
    for (const { section, key, cards } of practiceGroups) {
        const id = readSectionPosition(key);
        if (id !== null && cards.some(card => card.id === id)) recordVisit(section, id);
    }
    const legacyShortcut = readSectionPosition('shortcuts');
    if (SHORTCUTS_DATA.some(card => card.id === legacyShortcut)) recordVisit('shortcuts', legacyShortcut);
}

function recordVisit(section, id) {
    const key = visitKey(section, id);
    if (visitedCards.has(key)) return;
    visitedCards.add(key);
    try {
        localStorage.setItem(key, '1');
    } catch {
        progressStorageFailed();
    }
}

function progressPercentage(visited, total) {
    if (!total) return '0%';
    if (visited && visited / total < 0.001) return '<' + coursePercent.format(0.001);
    return coursePercent.format(Math.floor(visited / total * 1000) / 1000);
}

function renderCourseProgress() {
    const counts = new Map();
    for (const key of visitedCards) {
        const section = courseCards.get(key);
        counts.set(section, (counts.get(section) ?? 0) + 1);
    }
    const total = courseCards.size;
    const visited = visitedCards.size;
    const percentage = progressPercentage(visited, total);
    courseCount.textContent = `${courseNumber.format(visited)} de ${courseNumber.format(total)} fichas vistas`;
    coursePercentage.textContent = percentage;
    const ring = coursePercentage.parentElement;
    ring.setAttribute('aria-label', `Progreso general: ${percentage}`);
    ring.style.setProperty('--course-progress', `${visited / total}turn`);
    for (const [section, { bar, count, percentage }] of courseStats) {
        const completed = counts.get(section) ?? 0;
        bar.value = completed;
        count.textContent = `${courseNumber.format(completed)} de ${courseNumber.format(bar.max)} vistas`;
        percentage.textContent = progressPercentage(completed, bar.max);
    }
}

function expressionPracticeCards(cards, includePhrases) {
    return cards.flatMap(card => {
        const type = card.shortcut ? 'shortcut' : 'connector';
        const expressionCard = {
            ...card,
            id: card.id + ':' + type,
            favoriteId: card.id,
            english: card.shortcut ?? card.connector,
            spanish: card.meaning,
            practiceType: type,
        };
        if (!includePhrases) return [expressionCard];
        expressionCard.exampleEnglish = card.english;
        expressionCard.exampleSpanish = card.spanish;
        return [expressionCard, { ...card, practiceType: 'phrase' }];
    });
}

function favoriteId(card) {
    return card.favoriteId ?? card.id;
}

function progressKey(section) {
    if (section === 'connectors') return 'connectors_' + activeConnectorMode;
    return section === 'shortcuts'
        ? `shortcuts_${activeShortcutVerb.toLowerCase()}_${activeShortcutMode}`
        : section;
}

function selectSection(section, restart = false) {
    stopAutoplay();
    activeSection = section;
    const { cards, countLabel, search } = sections[section];
    const nextIndex = restart ? 0 : nextSectionIndex(section);
    sectionCountLabel.textContent = countLabel;
    totalPhrasesCount.textContent = cards.length;
    searchInput.value = '';
    searchInput.placeholder = search;
    setStarredOnly(false);
    const isShortcuts = section === 'shortcuts';
    shortcutsGuide.hidden = !isShortcuts;
    categoryLabel.textContent = isShortcuts ? 'Verbo' : 'Categoría';
    categorySelect.replaceChildren(new Option(isShortcuts ? 'Todos los verbos' : 'Todas las categorías', 'all'));
    const categories = new Set(cards.map(card => card.category).filter(Boolean));
    categories.forEach(category => {
        const label = isShortcuts ? `${category} · ${SHORTCUT_GROUPS[category].entries.length} atajos` : category;
        categorySelect.add(new Option(label, category));
    });
    categoryFilter.hidden = isShortcuts || categories.size === 0;
    revealBtn.textContent = section === 'questions' ? 'Mostrar traducción y respuesta' : 'Mostrar traducción';
    answerLabel.textContent = isShortcuts ? 'Atajo de la frase'
        : section === 'connectors' ? 'Conector de la frase' : 'Respuesta modelo';
    playAnswerBtn.hidden = isShortcuts || section === 'connectors';
    autoplayDescription.textContent = section === 'questions'
        ? 'Reproduce la pregunta, la respuesta y sus traducciones'
        : 'Reproduce el inglés y, si está disponible, la traducción';
    updateStarredCount();
    filterPhrases(nextIndex);
}

function progressStorageFailed() {
    homeProgressNote.hidden = false;
    progressNote.textContent = 'El navegador no permite guardar el avance entre visitas. Se conserva mientras esta página siga abierta.';
}

function readSectionPosition(key) {
    try {
        const saved = JSON.parse(localStorage.getItem(positionPrefix + key));
        if (isCardId(saved)) return saved;
    } catch {
        progressStorageFailed();
    }
    return null;
}

function nextSectionIndex(section) {
    const key = progressKey(section);
    let lastId = readSectionPosition(key) ?? sectionPositions.get(key) ?? null;
    if (section === 'shortcuts' && lastId === null) {
        const legacy = readSectionPosition('shortcuts');
        if (SHORTCUTS_DATA.some(card => card.id === legacy && card.category === activeShortcutVerb)) {
            lastId = activeShortcutMode === 'shortcuts' ? legacy + ':shortcut' : legacy;
        }
    }
    const cards = sections[section].cards;
    const lastIndex = cards.findIndex(card => card.id === lastId);
    return (lastIndex + 1) % cards.length;
}

function saveSectionPosition(card) {
    const key = progressKey(activeSection);
    sectionPositions.set(key, card.id);
    try {
        localStorage.setItem(positionPrefix + key, JSON.stringify(card.id));
    } catch {
        progressStorageFailed();
    }
    recordVisit(activeSection, card.id);
}

function isCardId(value) {
    return (Number.isSafeInteger(value) && value > 0) || (typeof value === 'string' && value.length > 0);
}

function loadSpeechSettings() {
    try {
        const settings = JSON.parse(localStorage.getItem(speechSettingsKey));
        if (!settings || typeof settings !== 'object' || Array.isArray(settings)) return;
        if (typeof settings.english === 'string') preferredEnglish = settings.english;
        if (typeof settings.spanish === 'string') preferredSpanish = settings.spanish;
        for (const { key, input, label, suffix } of speechRanges) {
            const value = settings[key];
            if (Number.isFinite(value) && value >= Number(input.min) && value <= Number(input.max)) {
                input.value = String(value);
            }
            label.textContent = `${Number(input.value).toFixed(1)}${suffix}`;
        }
    } catch {
        // Keep the defaults if the saved settings cannot be read.
    }
}

function saveSpeechSettings() {
    const settings = { english: preferredEnglish, spanish: preferredSpanish };
    for (const { key, input } of speechRanges) settings[key] = Number(input.value);
    try {
        localStorage.setItem(speechSettingsKey, JSON.stringify(settings));
        speechSettingsStatus.hidden = true;
    } catch {
        speechSettingsStatus.hidden = false;
    }
}

function voiceLanguage(voice) {
    return voice.lang.replaceAll('_', '-').toLowerCase();
}

function populateVoiceSelect(select, voices, preferred, automaticLabel) {
    select.replaceChildren(new Option(automaticLabel, 'auto'));
    for (const voice of voices) {
        select.add(new Option(`${voice.name} (${voice.lang})`, voice.voiceURI));
    }
    select.value = voices.some(voice => voice.voiceURI === preferred) ? preferred : 'auto';
    select.disabled = voices.length === 0;
}

function showVoiceStatus(message) {
    voiceStatus.textContent = message;
    voiceStatus.hidden = !message;
}

function initVoices() {
    const voices = speech.getVoices();
    englishVoices = voices.filter(voice => voiceLanguage(voice).split('-')[0] === 'en');
    spanishVoices = voices.filter(voice => voiceLanguage(voice).split('-')[0] === 'es');
    populateVoiceSelect(voiceSelect, englishVoices, preferredEnglish, 'Selección Automática (US/UK)');
    populateVoiceSelect(spanishVoiceSelect, spanishVoices, preferredSpanish, 'Selección Automática (ES)');
    showVoiceAvailability();
}

function showVoiceAvailability() {
    if (!englishVoices.length && !spanishVoices.length) {
        showVoiceStatus('El navegador aún no indica voces disponibles. Si no oyes la pronunciación, revisa las voces del dispositivo.');
    } else if (!englishVoices.length || !spanishVoices.length) {
        const language = englishVoices.length ? 'español' : 'inglés';
        showVoiceStatus(`El navegador no indica voces en ${language}. Revisa las voces del dispositivo si falla la pronunciación.`);
    } else {
        showVoiceStatus('');
    }
}

function selectVoice(voices, preferred, primary, secondary, names) {
    const primaryVoices = voices.filter(voice => voiceLanguage(voice) === primary);
    return (preferred !== 'auto' && voices.find(voice => voice.voiceURI === preferred))
        || primaryVoices.find(voice => voice.name.includes(names[0]))
        || primaryVoices.find(voice => voice.name.includes(names[1]))
        || primaryVoices[0]
        || voices.find(voice => voiceLanguage(voice) === secondary)
        || voices[0];
}

function normalizeSearch(text) {
    return text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function filterPhrases(startIndex = 0) {
    if (isAutoplayRunning) stopAutoplay();
    const searchQuery = normalizeSearch(searchInput.value.trim());
    const category = categorySelect.value;
    currentPhrasesList = sections[activeSection].cards.filter(card =>
        (category === 'all' || card.category === category)
        && (!starredOnly || starredPhrases.has(favoriteId(card)))
        && (!searchQuery || [card.english, card.spanish, card.answerEnglish, card.answerSpanish, card.shortcut, card.connector, card.meaning, card.note, card.exampleEnglish, card.exampleSpanish]
            .some(text => text && normalizeSearch(text).includes(searchQuery)))
    );
    currentIndex = Number.isInteger(startIndex) ? startIndex : 0;
    updateDisplay();
}

function updateDisplay() {
    const card = currentPhrasesList[currentIndex];
    const index = card ? currentIndex + 1 : 0;
    const itemLabel = card?.practiceType === 'phrase' ? 'Frase'
        : card?.practiceType === 'shortcut' ? 'Atajo'
        : card?.practiceType === 'connector' ? 'Conector' : sections[activeSection].itemLabel;
    cardIndexLabel.textContent = `${itemLabel} ${index} / ${currentPhrasesList.length}`;
    cardCategoryLabel.textContent = card?.category ?? '';
    cardCategoryLabel.hidden = !card?.category;
    englishText.textContent = card?.english ?? 'Ninguna ficha coincide con los filtros';
    englishText.lang = card ? 'en' : 'es';
    sectionProgress.textContent = card
        ? `${sections[activeSection].itemLabel} ${sections[activeSection].cards.indexOf(card) + 1} de ${sections[activeSection].cards.length}`
        : 'Sin fichas para estos filtros';
    if (card) saveSectionPosition(card);

    const isStarred = Boolean(card && starredPhrases.has(favoriteId(card)));
    starBtn.innerHTML = isStarred
        ? '<i class="fa-solid fa-star text-amber-400"></i>'
        : '<i class="fa-regular fa-star text-slate-300"></i>';
    starBtn.setAttribute('aria-pressed', String(isStarred));
    starBtn.setAttribute('aria-label', isStarred ? 'Quitar de favoritas' : 'Marcar como favorita');
    for (const button of [starBtn, prevBtn, nextBtn, shuffleBtn]) {
        button.disabled = !card;
    }
    playEnBtn.disabled = !speech || !card;
    playEsBtn.disabled = !speech || !card?.spanish;
    playAnswerBtn.disabled = !speech;
    autoplayToggle.disabled = !speech || !card;
    spanishCard.hidden = !card;
    questionAnswer.hidden = true;
    shortcutNote.hidden = true;
    shortcutSourceContainer.hidden = true;
    if (activeSection === 'shortcuts') {
        const verb = activeShortcutVerb;
        shortcutVerbDescription.textContent = verb ? `${verb} · ${SHORTCUT_GROUPS[verb].meaning}` : '';
    }
    spanishText.textContent = card?.spanish ? '' : 'Traducción pendiente';
    revealBtn.hidden = !card?.spanish;
}

function showSpanish() {
    const card = currentPhrasesList[currentIndex];
    if (!card?.spanish) return;
    spanishText.textContent = card.spanish;
    revealBtn.hidden = true;
    if (card.answerEnglish || card.practiceType === 'phrase') {
        answerEnglish.textContent = card.shortcut ?? card.connector ?? card.answerEnglish;
        answerSpanish.textContent = card.meaning ?? card.answerSpanish;
        questionAnswer.hidden = false;
        if (activeSection === 'shortcuts' || activeSection === 'connectors') {
            shortcutNote.textContent = card.note;
            shortcutNote.hidden = !card.note;
            shortcutSource.href = card.source ?? 'https://dictionary.cambridge.org/dictionary/english/' + card.category.toLowerCase();
            shortcutSource.textContent = activeSection === 'connectors'
                ? 'Consultar usos de este conector' : 'Consultar usos en Cambridge Dictionary';
            shortcutSourceContainer.hidden = false;
        }
    }
}

function toggleStar() {
    if (currentPhrasesList.length === 0) return;
    const p = currentPhrasesList[currentIndex];
    const id = favoriteId(p);
    if (starredPhrases.has(id)) {
        starredPhrases.delete(id);
    } else {
        starredPhrases.add(id);
    }
    try {
        localStorage.setItem('starred_phrases', JSON.stringify([...starredPhrases]));
        favoritesStatus.hidden = true;
    } catch {
        favoritesStatus.hidden = false;
    }

    updateStarredCount();
    if (starredOnly && !starredPhrases.has(id)) {
        filterPhrases();
    } else {
        updateDisplay();
    }
}

function updateStarredCount() {
    starredPhrasesCount.textContent = new Set(sections[activeSection].cards
        .filter(card => starredPhrases.has(favoriteId(card)))
        .map(favoriteId)).size;
}

// Speech engine speak wrapper
function speakText(text, isSpanish = false, onFinish) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = parseFloat(speedRange.value);

    const voice = isSpanish
        ? selectVoice(spanishVoices, preferredSpanish, 'es-es', '', ['Helena', 'Sabina'])
        : selectVoice(englishVoices, preferredEnglish, 'en-us', 'en-gb', ['Zira', 'David']);
    if (voice) utterance.voice = voice;
    utterance.lang = voice ? voice.lang.replaceAll('_', '-') : (isSpanish ? 'es-ES' : 'en-US');
    utterance.onstart = showVoiceAvailability;
    utterance.onend = onFinish ?? null;
    utterance.onerror = event => {
        if (event.error === 'canceled' || event.error === 'interrupted') return;
        showVoiceStatus('No se pudo reproducir la pronunciación. Revisa las voces del dispositivo y vuelve a intentarlo.');
        if (isAutoplayRunning) stopAutoplay();
    };
    speech.speak(utterance);
}

// Autoplay Cycle Logic
function startAutoplay() {
    if (!speech || currentPhrasesList.length === 0) return;
    speech.cancel();
    isAutoplayRunning = true;
    window.dispatchEvent(new CustomEvent('usage-activity-change', { detail: true }));
    autoplayToggle.textContent = "Detener";
    autoplayToggle.classList.replace('bg-slate-100', 'bg-red-500');
    autoplayToggle.classList.replace('text-slate-700', 'text-white');
    autoplayToggle.classList.replace('border-slate-200', 'border-red-600');
    autoplaySettings.classList.remove('hidden');

    runAutoplayStep();
}

function stopAutoplay() {
    isAutoplayRunning = false;
    window.dispatchEvent(new CustomEvent('usage-activity-change', { detail: false }));
    autoplayRun++;
    clearTimeout(autoplayTimeout);
    autoplayTimeout = null;
    speech?.cancel();
    playEnBtn.classList.remove('ring-4', 'ring-indigo-300');
    playEsBtn.classList.remove('ring-4', 'ring-indigo-100');
    autoplayToggle.textContent = "Activar";
    autoplayToggle.classList.replace('bg-red-500', 'bg-slate-100');
    autoplayToggle.classList.replace('text-white', 'text-slate-700');
    autoplayToggle.classList.replace('border-red-600', 'border-slate-200');
    autoplaySettings.classList.add('hidden');
}

function runAutoplayStep() {
    const card = currentPhrasesList[currentIndex];
    const run = autoplayRun;
    const nextCard = () => {
        if (run !== autoplayRun) return;
        playEsBtn.classList.remove('ring-4', 'ring-indigo-100');
        autoplayTimeout = setTimeout(() => {
            currentIndex = (currentIndex + 1) % currentPhrasesList.length;
            updateDisplay();
            runAutoplayStep();
        }, Number(delayEsRange.value) * 1000);
    };
    const playSpanish = () => {
        if (run !== autoplayRun) return;
        playEsBtn.classList.add('ring-4', 'ring-indigo-100');
        speakText(spanishAudio(card), true, nextCard);
    };

    playEnBtn.classList.add('ring-4', 'ring-indigo-300');
    speakText(card.english, false, () => {
        if (run !== autoplayRun) return;
        playEnBtn.classList.remove('ring-4', 'ring-indigo-300');
        if (!card.spanish) {
            nextCard();
            return;
        }
        autoplayTimeout = setTimeout(() => {
            showSpanish();
            if (card.answerEnglish) {
                speakText(card.answerEnglish, false, playSpanish);
            } else {
                playSpanish();
            }
        }, Number(delayEnRange.value) * 1000);
    });
}

function spanishAudio(card) {
    return card.answerSpanish ? `${card.spanish} ${card.answerSpanish}` : card.spanish;
}

function playCurrentEnglish() {
    const card = currentPhrasesList[currentIndex];
    if (!speech || !card) return;
    stopAutoplay();
    speakText(card.english);
}

// Event Listeners
for (const [button, tab] of [[homeProgressButton, 'progress'], [homeCoursesButton, 'courses']]) {
    button.addEventListener('click', () => {
        history.replaceState({ home: tab }, '');
        showHomeTab(tab);
    });
}
window.addEventListener('storage', event => {
    if (event.storageArea !== localStorage) return;
    if (event.key === null) {
        visitedCards.clear();
        sectionPositions.clear();
    } else if (courseCards.has(event.key)) {
        if (event.newValue === null) visitedCards.delete(event.key);
        else visitedCards.add(event.key);
    } else {
        return;
    }
    if (!exerciseMenu.hidden) renderCourseProgress();
});
for (const verb of Object.keys(SHORTCUT_GROUPS)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.shortcutVerb = verb;
    button.textContent = verb;
    button.addEventListener('click', () => {
        history.pushState({ exercise: 'shortcuts', verb }, '');
        showExercise('shortcuts', verb);
    });
    shortcutVerbs.appendChild(button);
}
for (const [button, mode] of [[shortcutOnly, 'shortcuts'], [shortcutWithPhrases, 'phrases']]) {
    button.addEventListener('click', () => {
        const verb = activeShortcutVerb;
        history.pushState({ exercise: 'shortcuts', verb, mode }, '');
        showExercise('shortcuts', verb, mode);
    });
}
for (const [button, mode] of [[connectorOnly, 'connectors'], [connectorWithPhrases, 'phrases']]) {
    button.addEventListener('click', () => {
        history.pushState({ exercise: 'connectors', mode }, '');
        showExercise('connectors', null, mode);
    });
}
document.getElementById('connectors-back-to-exercises').addEventListener('click', () => history.back());
document.getElementById('shortcuts-back-to-exercises').addEventListener('click', () => history.back());
document.getElementById('shortcuts-back-to-verbs').addEventListener('click', () => history.back());
sectionButtons.forEach((button, section) => {
    button.addEventListener('click', () => {
        history.pushState({ exercise: section }, '');
        showExercise(section);
    });
});
backToExercises.addEventListener('click', () => history.back());
window.addEventListener('popstate', event => {
    const section = event.state?.exercise;
    if (sectionButtons.has(section)) showExercise(section, event.state.verb, event.state.mode);
    else showExerciseMenu();
});
searchInput.addEventListener('input', filterPhrases);
categorySelect.addEventListener('change', filterPhrases);

function setStarredOnly(enabled) {
    starredOnly = enabled;
    if (starredOnly) {
        starredOnlyBadge.textContent = "ON";
        starredOnlyBadge.classList.replace('bg-slate-200', 'bg-amber-400');
        starredOnlyBadge.classList.replace('text-slate-600', 'text-white');
    } else {
        starredOnlyBadge.textContent = "OFF";
        starredOnlyBadge.classList.replace('bg-amber-400', 'bg-slate-200');
        starredOnlyBadge.classList.replace('text-white', 'text-slate-600');
    }
}

restartSection.addEventListener('click', () => selectSection(activeSection, true));

toggleStarredFilter.addEventListener('click', () => {
    setStarredOnly(!starredOnly);
    filterPhrases();
});

voiceSelect.addEventListener('change', () => {
    preferredEnglish = voiceSelect.value;
    saveSpeechSettings();
});
spanishVoiceSelect.addEventListener('change', () => {
    preferredSpanish = spanishVoiceSelect.value;
    saveSpeechSettings();
});
for (const { input, label, suffix } of speechRanges) {
    input.addEventListener('input', () => {
        label.textContent = `${Number(input.value).toFixed(1)}${suffix}`;
    });
    input.addEventListener('change', saveSpeechSettings);
}

starBtn.addEventListener('click', toggleStar);

englishCard.addEventListener('click', playCurrentEnglish);
playEnBtn.addEventListener('click', playCurrentEnglish);

playEsBtn.addEventListener('click', () => {
    const card = currentPhrasesList[currentIndex];
    if (!speech || !card?.spanish) return;
    stopAutoplay();
    showSpanish();
    speakText(spanishAudio(card), true);
});

playAnswerBtn.addEventListener('click', () => {
    const card = currentPhrasesList[currentIndex];
    if (!speech || !card?.answerEnglish) return;
    stopAutoplay();
    speakText(card.answerEnglish);
});

revealBtn.addEventListener('click', showSpanish);
spanishText.addEventListener('click', showSpanish);

// Previous Phrase
prevBtn.addEventListener('click', () => {
    if (isAutoplayRunning) stopAutoplay();
    if (currentPhrasesList.length === 0) return;
    if (currentIndex > 0) {
        currentIndex--;
    } else {
        currentIndex = currentPhrasesList.length - 1;
    }
    updateDisplay();
});

// Next Phrase
nextBtn.addEventListener('click', () => {
    if (isAutoplayRunning) stopAutoplay();
    if (currentPhrasesList.length === 0) return;
    if (currentIndex < currentPhrasesList.length - 1) {
        currentIndex++;
    } else {
        currentIndex = 0;
    }
    updateDisplay();
});

// Shuffle List
shuffleBtn.addEventListener('click', () => {
    if (isAutoplayRunning) stopAutoplay();
    if (currentPhrasesList.length === 0) return;
    // Shuffle complete expression/phrase pairs so their practice order stays intact.
    const groups = new Map();
    for (const card of currentPhrasesList) {
        const id = favoriteId(card);
        if (!groups.has(id)) groups.set(id, []);
        groups.get(id).push(card);
    }
    const units = [...groups.values()];
    for (let i = units.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [units[i], units[j]] = [units[j], units[i]];
    }
    currentPhrasesList = units.flat();
    currentIndex = 0;
    updateDisplay();
});

// Autoplay Toggle Event
autoplayToggle.addEventListener('click', () => {
    if (isAutoplayRunning) {
        stopAutoplay();
    } else {
        startAutoplay();
    }
});

