importScripts('scanner.js');

const activeScans = new Map();

function updateWarningModal(url, visible) {
    if (window.location.href !== url) return;
    const domain = new URL(url).hostname;
    const previous = document.querySelector('#phishing-detector-modal[data-phishguard-url]');
    if (visible && previous?.dataset.phishguardUrl === url) return;
    if (previous?.dataset.phishguardUrl) previous.remove();
    if (!visible) return;

    const overlay = document.createElement('div');
    overlay.id = 'phishing-detector-modal';
    overlay.dataset.phishguardUrl = url;
    Object.assign(overlay.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(16px) saturate(180%)',
        WebkitBackdropFilter: 'blur(16px) saturate(180%)',
        zIndex: '2147483647',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
    });

    const modal = document.createElement('div');
    Object.assign(modal.style, {
        background: 'rgba(28, 28, 30, 0.85)',
        backdropFilter: 'blur(40px)',
        WebkitBackdropFilter: 'blur(40px)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '24px',
        padding: '40px 32px 32px',
        maxWidth: '400px',
        width: '90%',
        textAlign: 'center',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)',
        color: '#f5f5f7',
        boxSizing: 'border-box'
    });

    const iconContainer = document.createElement('div');
    Object.assign(iconContainer.style, {
        width: '64px', height: '64px', background: 'rgba(255, 59, 48, 0.15)',
        borderRadius: '20px', display: 'flex', alignItems: 'center',
        justifyContent: 'center', margin: '0 auto 24px'
    });

    const svg1 = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg1.setAttribute('style', 'width: 32px; height: 32px; color: #ff3b30;');
    svg1.setAttribute('viewBox', '0 0 24 24');
    svg1.setAttribute('fill', 'none');
    svg1.setAttribute('stroke', 'currentColor');
    svg1.setAttribute('stroke-width', '2');
    svg1.setAttribute('stroke-linecap', 'round');
    svg1.setAttribute('stroke-linejoin', 'round');
    const path1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path1.setAttribute('d', 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z');
    const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line1.setAttribute('x1', '12'); line1.setAttribute('y1', '9'); line1.setAttribute('x2', '12'); line1.setAttribute('y2', '13');
    const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line2.setAttribute('x1', '12'); line2.setAttribute('y1', '17'); line2.setAttribute('x2', '12.01'); line2.setAttribute('y2', '17');
    svg1.append(path1, line1, line2);
    iconContainer.appendChild(svg1);

    const title = document.createElement('h1');
    Object.assign(title.style, {
        margin: '0 0 12px', fontSize: '24px', fontWeight: '600',
        letterSpacing: '-0.01em', color: '#ffffff', lineHeight: '1.2'
    });
    title.textContent = 'Deceptive Site Warning';

    const desc = document.createElement('p');
    Object.assign(desc.style, {
        margin: '0 0 20px', fontSize: '15px', lineHeight: '1.4', color: '#a1a1a6'
    });
    desc.textContent = 'The website at ';
    const domainStrong = document.createElement('strong');
    Object.assign(domainStrong.style, { color: '#ffffff', fontWeight: '600' });
    domainStrong.textContent = domain;
    desc.appendChild(domainStrong);
    desc.appendChild(document.createTextNode(' has been flagged as a potential phishing risk. It may trick you into revealing personal information.'));

    const warningBox = document.createElement('div');
    Object.assign(warningBox.style, {
        background: 'rgba(255, 59, 48, 0.15)', borderRadius: '12px', padding: '12px 16px',
        marginBottom: '32px', textAlign: 'left', display: 'flex', gap: '12px',
        alignItems: 'flex-start', border: '1px solid rgba(255, 59, 48, 0.2)'
    });

    const svg2 = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg2.setAttribute('style', 'width: 20px; height: 20px; color: #ff453a; flex-shrink: 0; margin-top: 2px;');
    svg2.setAttribute('viewBox', '0 0 24 24');
    svg2.setAttribute('fill', 'none');
    svg2.setAttribute('stroke', 'currentColor');
    svg2.setAttribute('stroke-width', '2');
    svg2.setAttribute('stroke-linecap', 'round');
    svg2.setAttribute('stroke-linejoin', 'round');
    const circle1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle1.setAttribute('cx', '12'); circle1.setAttribute('cy', '12'); circle1.setAttribute('r', '10');
    const line3 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line3.setAttribute('x1', '12'); line3.setAttribute('y1', '8'); line3.setAttribute('x2', '12'); line3.setAttribute('y2', '12');
    const line4 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line4.setAttribute('x1', '12'); line4.setAttribute('y1', '16'); line4.setAttribute('x2', '12.01'); line4.setAttribute('y2', '16');
    svg2.append(circle1, line3, line4);
    warningBox.appendChild(svg2);

    const warningText = document.createElement('span');
    Object.assign(warningText.style, {
        fontSize: '13px', color: '#ff453a', lineHeight: '1.4', fontWeight: '500'
    });
    warningText.textContent = 'Our machine learning model may not be correct every time and can make mistakes. Please exercise caution.';
    warningBox.appendChild(warningText);

    const btnContainer = document.createElement('div');
    Object.assign(btnContainer.style, { display: 'flex', flexDirection: 'column', gap: '8px' });

    const btnBack = document.createElement('button');
    btnBack.id = 'phishing-go-back';
    Object.assign(btnBack.style, {
        background: '#ff3b30', color: 'white', border: 'none', padding: '14px 24px',
        borderRadius: '14px', fontWeight: '600', fontSize: '15px', cursor: 'pointer',
        transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)', width: '100%'
    });
    btnBack.textContent = 'Go Back to Safety';

    const btnContinue = document.createElement('button');
    btnContinue.id = 'phishing-continue';
    Object.assign(btnContinue.style, {
        background: 'transparent', color: '#ff453a', border: 'none', padding: '14px 24px',
        borderRadius: '14px', fontWeight: '500', fontSize: '15px', cursor: 'pointer',
        transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)', width: '100%'
    });
    btnContinue.textContent = 'Continue Anyway';

    btnContainer.append(btnBack, btnContinue);
    modal.append(iconContainer, title, desc, warningBox, btnContainer);

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    btnBack.addEventListener('mouseover', function () { this.style.transform = 'scale(0.98)'; this.style.opacity = '0.9'; });
    btnBack.addEventListener('mouseout', function () { this.style.transform = 'scale(1)'; this.style.opacity = '1'; });

    btnContinue.addEventListener('mouseover', function () { this.style.background = 'rgba(255, 59, 48, 0.1)'; });
    btnContinue.addEventListener('mouseout', function () { this.style.background = 'transparent'; });

    btnBack.addEventListener('click', () => {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            window.close(); // If there is no history, just try to close the tab
        }
    });

    btnContinue.addEventListener('click', (event) => {
        if (!event.isTrusted) return;
        overlay.remove();
        // A failed rescan may already have invalidated the session entry.
        void (globalThis.browser ?? globalThis.chrome).runtime.sendMessage({ action: 'dismissWarning' }).catch(() => {});
    });
}

async function updateBadge(tabId, result) {
    await browserAPI.action.setBadgeBackgroundColor({
        color: result ? (result.isDanger ? '#d32f2f' : '#388e3c') : '#9e9e9e', tabId,
    });
    await browserAPI.action.setBadgeText({ text: result ? (result.isDanger ? '!' : '✓') : '?', tabId });
}

function showTabWarning(tabId, url, visible) {
    // Some browser-protected sites do not allow extension scripts.
    return browserAPI.scripting.executeScript({
        target: { tabId },
        func: updateWarningModal,
        args: [url, visible],
    }).catch(() => {});
}

async function runScan(tabId, tabUrl, mode, automatic) {
    const target = scanTarget(tabUrl);
    if (!target || (automatic && activeScans.get(tabId)?.tabUrl === tabUrl)) return null;

    const scan = { tabUrl };
    activeScans.set(tabId, scan);
    const isCurrent = async () =>
        (await browserAPI.tabs.get(tabId)).url === tabUrl
        && (!automatic || await automaticScanningEnabled())
        && activeScans.get(tabId) === scan;
    const url = target.href;
    const key = String(tabId);
    try {
        const fingerprint = await scanFingerprint(url);
        const { [key]: previous } = await browserAPI.storage.session.get(key);
        let result = automatic && previous?.fingerprint === fingerprint ? previous : null;

        if (!await isCurrent()) return null;
        if (!result) {
            let data;
            try {
                data = await fetchPrediction(url, mode);
            } catch {
                if (await isCurrent()) {
                    await browserAPI.storage.session.remove(key);
                    if (await isCurrent()) await updateBadge(tabId, null);
                    if (previous?.isDanger && previous.fingerprint === fingerprint && await isCurrent()) {
                        await showTabWarning(tabId, url, false);
                    }
                }
                throw new Error('Prediction unavailable');
            }
            const { [key]: latest } = await browserAPI.storage.session.get(key);
            if (!await isCurrent()) return null;
            const ignored = latest?.fingerprint === fingerprint && latest.ignored;
            result = { fingerprint, data, isDanger: data.probability > 50, ignored: Boolean(ignored) };
            await browserAPI.storage.session.set({ [key]: result });
        }

        if (!await isCurrent()) return null;
        await updateBadge(tabId, result);
        if (automatic && result.isDanger && !result.ignored && await isCurrent()) {
            await showTabWarning(tabId, url, true);
        } else if (!result.isDanger && previous?.isDanger && previous.fingerprint === fingerprint
            && await isCurrent()) {
            await showTabWarning(tabId, url, false);
        }
        return await isCurrent() ? result : null;
    } finally {
        if (activeScans.get(tabId) === scan) activeScans.delete(tabId);
    }
}

async function handleTabUpdate(tabId, changeInfo, tab) {
    if (changeInfo.url || changeInfo.status === 'loading') {
        activeScans.delete(tabId);
        await browserAPI.action.setBadgeText({ text: '', tabId });
    }
    const changedInPage = changeInfo.url && tab.status === 'complete' && !changeInfo.status;
    if (!tab.url || (changeInfo.status !== 'complete' && !changedInPage)) return;
    if (!await automaticScanningEnabled()) return;

    const target = scanTarget(tab.url);
    if (!target) return;
    if (changedInPage) {
        await showTabWarning(tabId, target.href, false);
        return;
    }
    await runScan(tabId, tab.url, 'fast', true);
}

browserAPI.tabs.onUpdated.addListener((...args) => handleTabUpdate(...args).catch(() => {}));
browserAPI.tabs.onRemoved.addListener(tabId => {
    activeScans.delete(tabId);
    void browserAPI.storage.session.remove(String(tabId)).catch(() => {});
});

async function handleMessage(message, sender) {
    if (message.action === 'dismissWarning') {
        if (sender.frameId !== 0 || !sender.tab || !sender.url) return { ok: false };
        const key = String(sender.tab.id);
        const target = scanTarget(sender.url);
        const { [key]: result } = await browserAPI.storage.session.get(key);
        if (!target || !result || result.fingerprint !== await scanFingerprint(target.href)) return { ok: false };
        await browserAPI.storage.session.set({ [key]: { ...result, ignored: true } });
        return { ok: true };
    }

    if (sender.url !== browserAPI.runtime.getURL('popup.html')) return { ok: false };
    const tab = await browserAPI.tabs.get(message.tabId);
    const target = scanTarget(tab.url);
    if (!target) return { ok: false, unsupported: true };
    // A navigation between the popup click and this lookup must not submit a different URL.
    if (message.fingerprint !== await scanFingerprint(target.href)) return { ok: false };
    if (message.action === 'cachedScan') {
        const key = String(tab.id);
        const { [key]: result } = await browserAPI.storage.session.get(key);
        return { ok: true, result: result?.fingerprint === message.fingerprint ? result : null };
    }
    if (message.action === 'manualScan' && ['fast', 'detailed'].includes(message.mode)) {
        const result = await runScan(tab.id, tab.url, message.mode, false);
        return { ok: Boolean(result), result };
    }
    return { ok: false };
}

browserAPI.runtime.onMessage.addListener((message, sender, sendResponse) => {
    void handleMessage(message, sender).then(sendResponse, () => sendResponse({ ok: false }));
    return true;
});
