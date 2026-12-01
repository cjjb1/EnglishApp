(() => {
    const installButton = document.getElementById('install-app');
    const installHelp = document.getElementById('install-help');
    const updateButton = document.getElementById('update-app');
    const offlineStatus = document.getElementById('offline-status');
    const displayMode = window.matchMedia('(display-mode: standalone)');
    let installPrompt = null;
    let reloadForUpdate = false;
    let registration = null;

    function updateInstallButton() {
        const installed = displayMode.matches || navigator.standalone === true;
        installButton.hidden = installed;
        if (installed) installHelp.hidden = true;
    }

    window.addEventListener('beforeinstallprompt', event => {
        event.preventDefault();
        installPrompt = event;
        installHelp.hidden = true;
        updateInstallButton();
    });

    window.addEventListener('appinstalled', () => {
        installPrompt = null;
        installButton.hidden = true;
        installHelp.hidden = true;
    });
    displayMode.addEventListener('change', updateInstallButton);
    updateInstallButton();

    installButton.addEventListener('click', async () => {
        if (!installPrompt) {
            installHelp.hidden = !installHelp.hidden;
            return;
        }
        const prompt = installPrompt;
        installPrompt = null;
        try {
            await prompt.prompt();
            const choice = await prompt.userChoice;
            installHelp.hidden = choice.outcome === 'accepted';
        } catch {
            installHelp.hidden = false;
        }
    });

    updateButton.addEventListener('click', () => {
        if (!registration?.waiting) return;
        reloadForUpdate = true;
        updateButton.disabled = true;
        updateButton.textContent = 'Actualizando…';
        registration.waiting.postMessage({ type: 'ACTIVATE_UPDATE' });
    });

    if (!('serviceWorker' in navigator) || !window.isSecureContext) {
        offlineStatus.textContent = 'Para instalar y guardar las fichas sin conexión, abre la dirección HTTPS de la app en Safari o Chrome.';
        return;
    }

    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloadForUpdate) window.location.reload();
    });

    function showUpdate() {
        if (registration.waiting && navigator.serviceWorker.controller) {
            updateButton.hidden = false;
        }
    }

    async function prepareOffline() {
        try {
            registration = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
            showUpdate();
            registration.addEventListener('updatefound', () => {
                const worker = registration.installing;
                worker?.addEventListener('statechange', () => {
                    if (worker.state === 'installed') showUpdate();
                    if (worker.state === 'redundant' && !navigator.serviceWorker.controller) {
                        offlineStatus.textContent = 'No se ha completado la descarga sin conexión. Vuelve a abrir la app con conexión para reintentarlo.';
                    }
                });
            });
            await navigator.serviceWorker.ready;
            offlineStatus.textContent = 'Fichas disponibles sin conexión. Las voces sin conexión dependen del móvil.';
        } catch {
            offlineStatus.textContent = 'No se ha podido preparar el uso sin conexión. Vuelve a abrir la app con conexión para reintentarlo.';
        }
    }

    prepareOffline();
})();
