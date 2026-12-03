(() => {
    const sessionDisplays = document.querySelectorAll('[data-usage-session]');
    const totalDisplays = document.querySelectorAll('[data-usage-total]');
    const notes = document.querySelectorAll('[data-usage-note]');
    const legacyPrefix = 'englishapp_usage_session_';
    const saveInterval = 15_000;
    let database;
    let channel;
    let sessionMilliseconds = 0;
    let savedSessionMilliseconds = 0;
    let savedTotalMilliseconds = 0;
    let lastTick = performance.now();
    let lastSync = lastTick;
    let pageActive = true;
    let autoplayActive = false;
    let counting = !document.hidden;
    let syncing = false;
    let syncQueued = false;
    let scanLegacyOnOpen = true;
    const changedLegacyKeys = new Set();

    function formatTime(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        return [
            Math.floor(seconds / 3600),
            Math.floor(seconds / 60) % 60,
            seconds % 60,
        ].map(value => String(value).padStart(2, '0')).join(':');
    }

    function render() {
        const session = formatTime(sessionMilliseconds);
        const total = formatTime(
            savedTotalMilliseconds + sessionMilliseconds - savedSessionMilliseconds
        );
        for (const display of sessionDisplays) display.textContent = session;
        for (const display of totalDisplays) display.textContent = total;
    }

    function storageFailed() {
        channel?.close();
        channel = undefined;
        database?.close();
        database = undefined;
        for (const note of notes) {
            note.textContent = 'El navegador no permite guardar el tiempo. El tiempo sin guardar se conserva mientras esta página siga abierta.';
        }
    }

    function readLegacySessions(keys, scanAll) {
        const sessions = new Map();
        try {
            if (scanAll) {
                for (let index = 0; index < localStorage.length; index++) {
                    const key = localStorage.key(index);
                    if (key?.startsWith(legacyPrefix)) keys.add(key);
                }
            }
            for (const key of keys) {
                const value = localStorage.getItem(key);
                if (value !== null) sessions.set(key, value);
            }
        } catch {
            // IndexedDB can still save new sessions if localStorage is unavailable.
        }
        return sessions;
    }

    function removeLegacySessions(sessions) {
        try {
            for (const [key, value] of sessions) {
                if (localStorage.getItem(key) === value) localStorage.removeItem(key);
            }
        } catch {
            // The archive is already committed and will not be imported again.
        }
    }

    function refreshTotal() {
        if (!database) return;
        const request = database.transaction('usage').objectStore('usage').get('total');
        request.onsuccess = () => {
            savedTotalMilliseconds = Math.max(savedTotalMilliseconds, request.result ?? 0);
            render();
        };
    }

    function syncTotal(force = false) {
        if (!database) return;
        const snapshot = Math.floor(sessionMilliseconds);
        const delta = snapshot - savedSessionMilliseconds;
        if (!force && delta < saveInterval
            && (!changedLegacyKeys.size || lastTick - lastSync < saveInterval)) return;
        if (syncing) {
            if (force) syncQueued = true;
            return;
        }

        // A read/write transaction serializes increments from multiple tabs.
        const transaction = database.transaction('usage', 'readwrite');
        const store = transaction.objectStore('usage');
        const getTotal = store.get('total');
        const scanAll = scanLegacyOnOpen;
        const legacyKeys = new Set(changedLegacyKeys);
        changedLegacyKeys.clear();
        scanLegacyOnOpen = false;
        lastSync = lastTick;
        let total;
        let legacySessions;
        let legacyDelta = 0;
        syncing = true;
        getTotal.onsuccess = () => {
            total = (getTotal.result ?? 0) + delta;
            if (delta || getTotal.result === undefined) store.put(total, 'total');
            if (scanAll || legacyKeys.size) {
                legacySessions = readLegacySessions(legacyKeys, scanAll);
                if (legacySessions.size) {
                    // An open copy of the previous PWA version can write the same old key again.
                    const getOffsets = store.get('legacyOffsets');
                    getOffsets.onsuccess = () => {
                        const offsets = getOffsets.result ?? new Map();
                        for (const [key, value] of legacySessions) {
                            const elapsed = Number(value);
                            const imported = offsets.get(key) ?? 0;
                            if (!Number.isSafeInteger(elapsed) || elapsed <= imported) continue;
                            legacyDelta += elapsed - imported;
                            offsets.set(key, elapsed);
                        }
                        if (legacyDelta) {
                            total += legacyDelta;
                            store.put(total, 'total');
                            store.put(offsets, 'legacyOffsets');
                        }
                    };
                }
            }
        };
        transaction.oncomplete = () => {
            savedSessionMilliseconds = snapshot;
            savedTotalMilliseconds = total;
            syncing = false;
            if (legacySessions) removeLegacySessions(legacySessions);
            if (delta || legacyDelta) channel?.postMessage('total-changed');
            render();
            if (syncQueued) {
                syncQueued = false;
                syncTotal(true);
            }
        };
        transaction.onabort = storageFailed;
    }

    function update(force = false) {
        const now = performance.now();
        if (counting) sessionMilliseconds += Math.max(0, now - lastTick);
        lastTick = now;
        counting = pageActive && (!document.hidden || autoplayActive);
        render();
        syncTotal(force);
    }

    document.addEventListener('visibilitychange', () => update(true));
    window.addEventListener('usage-activity-change', event => {
        autoplayActive = event.detail === true;
        update();
    });
    window.addEventListener('pagehide', () => {
        pageActive = false;
        update(true);
    });
    window.addEventListener('pageshow', () => {
        pageActive = true;
        update(true);
    });
    window.addEventListener('storage', event => {
        if (event.newValue !== null && event.key?.startsWith(legacyPrefix)) {
            changedLegacyKeys.add(event.key);
        }
    });

    try {
        const request = indexedDB.open('connect-english', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('usage');
        request.onerror = storageFailed;
        request.onsuccess = () => {
            database = request.result;
            database.onversionchange = storageFailed;
            try {
                if (typeof BroadcastChannel === 'function') {
                    channel = new BroadcastChannel('englishapp-usage');
                    channel.onmessage = refreshTotal;
                }
            } catch {
                // Without a channel, the total still refreshes on visibility changes.
            }
            syncTotal(true);
        };
    } catch {
        storageFailed();
    }

    render();
    setInterval(update, 1000);
})();
