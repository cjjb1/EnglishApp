(() => {
    const sessionDisplay = document.getElementById('usage-session');
    const totalDisplay = document.getElementById('usage-total');
    const note = document.getElementById('usage-note');
    const storagePrefix = 'englishapp_usage_session_';
    // Each page writes its own record so concurrent tabs cannot overwrite time.
    const sessionKey = storagePrefix + (
        globalThis.crypto?.randomUUID?.() ?? Date.now() + '_' + Math.random()
    );
    let sessionMilliseconds = 0;
    let otherSessionsMilliseconds = 0;
    let lastTick = performance.now();
    let pageActive = true;
    let counting = shouldCount();
    let storageAvailable = true;

    function shouldCount() {
        return pageActive && (!document.hidden || isAutoplayRunning);
    }

    function formatTime(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        return [
            Math.floor(seconds / 3600),
            Math.floor(seconds / 60) % 60,
            seconds % 60,
        ].map(value => String(value).padStart(2, '0')).join(':');
    }

    function storageFailed() {
        storageAvailable = false;
        note.textContent = 'El navegador no permite guardar el tiempo. El acumulado de esta visita se conserva mientras la página siga abierta.';
    }

    function readOtherSessions() {
        if (!storageAvailable) return;
        try {
            let total = 0;
            for (let index = 0; index < localStorage.length; index++) {
                const key = localStorage.key(index);
                if (!key?.startsWith(storagePrefix) || key === sessionKey) continue;
                const value = Number(localStorage.getItem(key));
                if (Number.isFinite(value) && value >= 0) total += value;
            }
            otherSessionsMilliseconds = total;
        } catch {
            storageFailed();
        }
    }

    function update(persist = true) {
        const now = performance.now();
        if (counting) sessionMilliseconds += Math.max(0, now - lastTick);
        lastTick = now;
        counting = shouldCount();
        sessionDisplay.textContent = formatTime(sessionMilliseconds);
        totalDisplay.textContent = formatTime(otherSessionsMilliseconds + sessionMilliseconds);
        if (storageAvailable && persist) {
            try {
                localStorage.setItem(sessionKey, String(Math.floor(sessionMilliseconds)));
            } catch {
                storageFailed();
            }
        }
    }

    document.addEventListener('visibilitychange', update);
    window.addEventListener('usage-activity-change', update);
    window.addEventListener('pagehide', () => {
        pageActive = false;
        update();
    });
    window.addEventListener('pageshow', () => {
        pageActive = true;
        readOtherSessions();
        update();
    });
    window.addEventListener('storage', event => {
        if (event.key === null || event.key.startsWith(storagePrefix)) {
            readOtherSessions();
            update(false);
        }
    });

    readOtherSessions();
    update();
    setInterval(update, 1000);
})();
