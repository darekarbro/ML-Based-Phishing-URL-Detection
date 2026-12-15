import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mock, test } from 'node:test';
import vm from 'node:vm';

import { analyzeUrl } from '../frontend/src/api.js';

const fixtures = (name) => readFileSync(new URL('../' + name, import.meta.url), 'utf8');

test('web client sends the requested mode and rejects invalid API responses', async (t) => {
    t.mock.method(globalThis, 'fetch', async (url, options) => {
        assert.match(url, /\/predict$/);
        assert.deepEqual(JSON.parse(options.body), { url: 'https://example.com', mode: 'fast' });
        assert.equal(options.redirect, 'error');
        return Response.json({ probability: 42, features: { url_length: { value: 20 } } });
    });
    assert.deepEqual(await analyzeUrl('https://example.com', 'fast'), { probability: 42, features: null });
    fetch.mock.mockImplementation(async () => Response.json({ detail: [] }, { status: 422 }));
    await assert.rejects(analyzeUrl('https://example.com'), /HTTP 422/);
    fetch.mock.mockImplementation(async () => Response.json({ probability: '42' }));
    await assert.rejects(analyzeUrl('https://example.com'), /invalid score/);
    fetch.mock.mockImplementation(async () => Response.json({ probability: 42, features: { url_length: { value: 20 } } }));
    await assert.rejects(analyzeUrl('https://example.com'), /invalid feature values/);
    fetch.mock.mockImplementation(async () => Response.json({ probability: 42, features: { url_length: 20 } }));
    assert.deepEqual((await analyzeUrl('https://example.com')).features, { url_length: 20 });
});

function extension(folder) {
    let url = 'https://example.test/start';
    let automaticScanning = false;
    let granted = false;
    const session = {};
    const callbacks = {};
    const fetch = mock.fn(async () => Response.json({ probability: 20, features: { path_depth: 1 } }));
    const inject = mock.fn(async () => {});
    const setBadgeText = mock.fn(async () => {});
    const api = {
        action: { setBadgeBackgroundColor: async () => {}, setBadgeText },
        permissions: { contains: async () => granted },
        runtime: {
            getURL: (path) => 'extension://example/' + path,
            onMessage: { addListener: (fn) => { callbacks.message = fn; } },
        },
        scripting: { executeScript: inject },
        storage: {
            local: { get: async () => ({ automaticScanning }) },
            session: {
                get: async (key) => ({ [key]: session[key] }),
                set: async (value) => Object.assign(session, value),
                remove: async (key) => delete session[key],
            },
        },
        tabs: {
            get: async () => ({ url, id: 1 }),
            onUpdated: { addListener: (fn) => { callbacks.updated = fn; } },
            onRemoved: { addListener: (fn) => { callbacks.removed = fn; } },
        },
    };
    const globals = { URL, AbortSignal, TextEncoder, crypto, fetch };
    globals[folder === 'firefox-extension' ? 'browser' : 'chrome'] = api;
    const context = vm.createContext(globals);
    globals.importScripts = context.importScripts = (file) => {
        vm.runInContext(fixtures(folder + '/' + file), context);
    };
    if (folder === 'firefox-extension') globals.importScripts('scanner.js');
    vm.runInContext(fixtures(folder + '/background.js'), context);
    const popup = { url: api.runtime.getURL('popup.html') };
    return {
        fetch, session, inject, setBadgeText, url: (value) => { url = value; },
        enabled: () => { automaticScanning = granted = true; },
        tabUpdated: (changeInfo = { status: 'complete' }) => callbacks.updated(1, changeInfo, { url, status: 'complete' }),
        direct: (code) => vm.runInContext(code, context),
        message: (body, sender = popup) => new Promise((resolve) => {
            callbacks.message({ tabId: 1, ...body }, sender, resolve);
        }),
    };
}

for (const folder of ['firefox-extension', 'phishing-extension']) {
    test(folder + ' uses restricted permissions and valid manifest entry points', () => {
        const manifest = JSON.parse(fixtures(folder + '/manifest.json'));
        assert.equal(manifest.manifest_version, 3);
        assert.deepEqual(manifest.permissions, ['activeTab', 'storage', 'scripting']);
        assert.deepEqual(manifest.optional_host_permissions, ['http://*/*', 'https://*/*']);
        for (const file of [...Object.values(manifest.icons), manifest.action.default_popup,
            ...(manifest.background.scripts ?? [manifest.background.service_worker])]) {
            assert.ok(fixtures(folder + '/' + file).length > 0);
        }
        new vm.Script(fixtures(folder + '/popup.js'));
    });

    test(folder + ' isolates URL scores and retries service failures', async () => {
        const ext = extension(folder);
        assert.equal(await ext.direct('automaticScanningEnabled()'), false);
        ext.enabled();
        assert.equal(await ext.direct('automaticScanningEnabled()'), true);
        const first = await ext.message({ action: 'manualScan', mode: 'fast' });
        assert.equal(first.result.data.probability, 20);
        assert.doesNotMatch(JSON.stringify(ext.session), /example\.test/);
        ext.url('https://example.test/another-page');
        assert.equal((await ext.message({ action: 'cachedScan' })).result, null);
        ext.fetch.mock.mockImplementationOnce(async () => Response.json({ detail: 'try again' }, { status: 503 }));
        assert.equal((await ext.message({ action: 'manualScan', mode: 'fast' })).ok, false);
        ext.fetch.mock.mockImplementationOnce(async () => Response.json({ probability: 20, features: [] }));
        assert.equal((await ext.message({ action: 'manualScan', mode: 'detailed' })).ok, false);
        assert.equal((await ext.message({ action: 'manualScan', mode: 'detailed' })).result.data.features.path_depth, 1);
        ext.url('about:blank');
        assert.equal((await ext.message({ action: 'manualScan', mode: 'fast' })).unsupported, true);
        ext.url('https://demo:placeholder@example.test/');
        assert.equal((await ext.message({ action: 'manualScan', mode: 'fast' })).unsupported, true);
        assert.equal(ext.fetch.mock.callCount(), 4);
    });

    test(folder + ' ignores scan results after the tab navigates', async () => {
        const ext = extension(folder);
        ext.fetch.mock.mockImplementation(async () => {
            ext.url('https://example.test/changed');
            return Response.json({ probability: 90 });
        });
        assert.equal((await ext.message({ action: 'manualScan', mode: 'fast' })).ok, false);
        assert.equal(Object.keys(ext.session).length, 0);
        assert.equal(ext.inject.mock.callCount(), 0);
    });

    test(folder + ' only scans automatically after opt-in and dismisses a warning for one tab URL', async () => {
        const ext = extension(folder);
        ext.fetch.mock.mockImplementation(async () => Response.json({ probability: 90 }));
        await ext.tabUpdated();
        assert.equal(ext.fetch.mock.callCount(), 0);
        ext.enabled();
        await ext.tabUpdated();
        assert.equal(ext.fetch.mock.callCount(), 1);
        assert.equal(ext.inject.mock.callCount(), 1);

        const dismissal = await ext.message({ action: 'dismissWarning' }, {
            frameId: 0, tab: { id: 1 }, url: 'https://example.test/start',
        });
        assert.equal(dismissal.ok, true);
        await ext.tabUpdated();
        assert.equal(ext.inject.mock.callCount(), 1);
        ext.url('https://example.test/new');
        await ext.tabUpdated();
        assert.equal(ext.fetch.mock.callCount(), 2);
        assert.equal(ext.inject.mock.callCount(), 2);
    });

    test(folder + ' clears a previous warning and badge on a same-document URL change', async () => {
        const ext = extension(folder);
        ext.enabled();
        ext.fetch.mock.mockImplementation(async () => Response.json({ probability: 90 }));
        await ext.tabUpdated();
        assert.equal(ext.inject.mock.calls[0].arguments[0].args[1], true);
        assert.equal(ext.setBadgeText.mock.calls.at(-1).arguments[0].text, '!');

        const nextUrl = 'https://example.test/another-page';
        ext.url(nextUrl);
        await ext.tabUpdated({ url: nextUrl });
        assert.equal(ext.fetch.mock.callCount(), 1);
        assert.equal(ext.setBadgeText.mock.calls.at(-1).arguments[0].text, '');
        assert.deepEqual(Array.from(ext.inject.mock.calls[1].arguments[0].args), [nextUrl, false]);
        assert.equal((await ext.message({ action: 'cachedScan' })).result, null);
    });

    test(folder + ' keeps a manual detailed result when an older automatic scan finishes later', async () => {
        const ext = extension(folder);
        ext.enabled();
        const started = Promise.withResolvers();
        const pending = Promise.withResolvers();
        ext.fetch.mock.mockImplementationOnce(() => {
            started.resolve();
            return pending.promise;
        });
        const automatic = ext.tabUpdated();
        await started.promise;
        assert.equal((await ext.message({ action: 'manualScan', mode: 'detailed' })).ok, true);
        pending.resolve(Response.json({ probability: 90 }));
        await automatic;
        assert.equal(ext.session['1'].data.features.path_depth, 1);
        assert.equal(ext.setBadgeText.mock.calls.at(-1).arguments[0].text, '✓');
        assert.equal(ext.inject.mock.callCount(), 0);
    });
}
