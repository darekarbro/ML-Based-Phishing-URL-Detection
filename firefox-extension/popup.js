function renderScanningUI(resultBox) {
    resultBox.classList.remove("hidden");
    resultBox.className = "result-card loading";

    resultBox.textContent = '';

    const header = document.createElement('div');
    header.className = 'status-header';

    const iconWrapper = document.createElement('div');
    iconWrapper.className = 'status-icon-wrapper';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '12'); circle.setAttribute('cy', '12'); circle.setAttribute('r', '10');
    const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    polyline.setAttribute('points', '12 6 12 12 16 14');
    svg.append(circle, polyline);
    iconWrapper.appendChild(svg);

    const info = document.createElement('div');
    info.className = 'status-info';

    const title = document.createElement('div');
    title.className = 'status-title';
    title.textContent = 'Scanning...';

    const desc = document.createElement('div');
    desc.className = 'status-desc';
    desc.textContent = 'Analyzing website';

    info.append(title, desc);
    header.append(iconWrapper, info);
    resultBox.appendChild(header);
}

function renderErrorUI(resultBox, message = 'Could not get a prediction. Try again.') {
    resultBox.classList.remove("hidden");
    resultBox.className = "result-card danger";

    resultBox.textContent = '';

    const header = document.createElement('div');
    header.className = 'status-header';

    const iconWrapper = document.createElement('div');
    iconWrapper.className = 'status-icon-wrapper';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '12'); circle.setAttribute('cy', '12'); circle.setAttribute('r', '10');
    const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line1.setAttribute('x1', '12'); line1.setAttribute('y1', '8'); line1.setAttribute('x2', '12'); line1.setAttribute('y2', '12');
    const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    line2.setAttribute('x1', '12'); line2.setAttribute('y1', '16'); line2.setAttribute('x2', '12.01'); line2.setAttribute('y2', '16');
    svg.append(circle, line1, line2);
    iconWrapper.appendChild(svg);

    const info = document.createElement('div');
    info.className = 'status-info';

    const title = document.createElement('div');
    title.className = 'status-title';
    title.textContent = 'Scan Unavailable';

    const desc = document.createElement('div');
    desc.className = 'status-desc';
    desc.textContent = message;

    info.append(title, desc);
    header.append(iconWrapper, info);
    resultBox.appendChild(header);
}

function renderSuccessUI(resultBox, data, isDanger, mode) {
    resultBox.classList.remove("hidden");
    resultBox.className = "result-card " + (isDanger ? "danger" : "safe");

    resultBox.textContent = '';

    const header = document.createElement('div');
    header.className = 'status-header';

    const iconWrapper = document.createElement('div');
    iconWrapper.className = 'status-icon-wrapper';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');

    if (isDanger) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z');
        const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line1.setAttribute('x1', '12'); line1.setAttribute('y1', '9'); line1.setAttribute('x2', '12'); line1.setAttribute('y2', '13');
        const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line2.setAttribute('x1', '12'); line2.setAttribute('y1', '17'); line2.setAttribute('x2', '12.01'); line2.setAttribute('y2', '17');
        svg.append(path, line1, line2);
    } else {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M22 11.08V12a10 10 0 1 1-5.93-9.14');
        const polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        polyline.setAttribute('points', '22 4 12 14.01 9 11.01');
        svg.append(path, polyline);
    }
    iconWrapper.appendChild(svg);

    const info = document.createElement('div');
    info.className = 'status-info';

    const title = document.createElement('div');
    title.className = 'status-title';
    title.textContent = isDanger ? "High Phishing Risk" : "Lower Model Score";

    const desc = document.createElement('div');
    desc.className = 'status-desc';
    desc.textContent = `${data.probability}% model score · Advisory result`;

    info.append(title, desc);
    header.append(iconWrapper, info);
    resultBox.appendChild(header);

    if (mode === "detailed" && data.features) {
        const featuresList = document.createElement('div');
        featuresList.className = 'features-list';

        for (const [key, value] of Object.entries(data.features)) {
            const item = document.createElement('div');
            item.className = 'feature-item';

            const nameSpan = document.createElement('span');
            nameSpan.className = 'feature-name';
            nameSpan.textContent = key;

            const valueSpan = document.createElement('span');
            valueSpan.className = 'feature-value';
            valueSpan.textContent = value;

            item.append(nameSpan, valueSpan);
            featuresList.appendChild(item);
        }
        resultBox.appendChild(featuresList);
    }
}

const resultBox = document.getElementById('resultBox');
const automaticToggle = document.getElementById('automaticScan');
const fastButton = document.getElementById('fastScanBtn');
const detailedButton = document.getElementById('detailedScanBtn');

async function currentTabRequest(action, mode) {
    const [tab] = await browserAPI.tabs.query({ active: true, currentWindow: true });
    const target = scanTarget(tab?.url);
    if (tab?.id == null || !target) return { ok: false, unsupported: true };
    const fingerprint = await scanFingerprint(target.href);
    return browserAPI.runtime.sendMessage({ action, tabId: tab.id, mode, fingerprint });
}

async function performScan(mode) {
    fastButton.disabled = detailedButton.disabled = true;
    renderScanningUI(resultBox);
    try {
        const response = await currentTabRequest('manualScan', mode);
        if (!response?.ok) {
            renderErrorUI(resultBox, response?.unsupported ? 'Open an HTTP or HTTPS tab without URL credentials.' : undefined);
            return;
        }
        renderSuccessUI(resultBox, response.result.data, response.result.isDanger, mode);
    } catch {
        renderErrorUI(resultBox);
    } finally {
        fastButton.disabled = detailedButton.disabled = false;
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    try {
        automaticToggle.checked = await automaticScanningEnabled();
        const response = await currentTabRequest('cachedScan');
        if (response?.result && !fastButton.disabled && resultBox.classList.contains('hidden')) {
            const { data, isDanger } = response.result;
            renderSuccessUI(resultBox, data, isDanger, data.features ? 'detailed' : 'fast');
        }
    } catch {
        // Manual scans remain available if the initial cache lookup fails.
    }
});

automaticToggle.addEventListener('change', async () => {
    automaticToggle.disabled = true;
    try {
        if (automaticToggle.checked) {
            const granted = await browserAPI.permissions.request({ origins: SCAN_ORIGINS });
            automaticToggle.checked = granted;
            await browserAPI.storage.local.set({ automaticScanning: granted });
        } else {
            await browserAPI.storage.local.set({ automaticScanning: false });
            await browserAPI.permissions.remove({ origins: SCAN_ORIGINS });
        }
    } catch {
        automaticToggle.checked = await automaticScanningEnabled().catch(() => false);
        renderErrorUI(resultBox, 'Could not update automatic scanning.');
    } finally {
        automaticToggle.disabled = false;
    }
});
fastButton.addEventListener('click', () => performScan('fast'));
detailedButton.addEventListener('click', () => performScan('detailed'));
