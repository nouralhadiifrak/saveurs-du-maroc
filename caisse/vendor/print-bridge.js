/*!
 * Universal Print Bridge - browser client (no dependencies)
 *
 * <script src="print-bridge.js"></script>
 * <script>
 *   const bridge = new PrintBridge({ appName: 'My POS' });
 *   await bridge.print({
 *     content: [
 *       { type: 'text', text: 'MY SHOP', align: 'center', size: 'xlarge', bold: true },
 *       { type: 'row', left: '2 x Coffee', right: '30.00' },
 *       { type: 'divider' },
 *       { type: 'row', left: 'TOTAL', right: '30.00', bold: true },
 *     ],
 *     options: { cut: true, openCashDrawer: false },
 *   });
 * </script>
 *
 * The first print asks the person at the computer to approve this website
 * in Universal Print Bridge; the key it receives is remembered in this browser.
 */
(function (global) {
  'use strict';

  var DEFAULT_URL = 'http://127.0.0.1:17777';

  var MESSAGES = {
    BRIDGE_NOT_RUNNING: 'Universal Print Bridge is not running on this computer. Start it and try again.',
    NOT_PAIRED: 'This website is not allowed to print yet. Approve it in Universal Print Bridge.',
  };

  function PrintBridgeError(code, message, status, details) {
    var err = new Error(message);
    err.name = 'PrintBridgeError';
    err.code = code;
    err.status = status || 0;
    err.details = details || {};
    return err;
  }

  /**
   * @param {object} [options]
   * @param {string} [options.appName]  shown to the user when asking permission
   * @param {string} [options.url]      default http://127.0.0.1:17777
   * @param {boolean} [options.autoPair] pair automatically on first print (default true)
   * @param {Storage} [options.storage] default localStorage
   */
  function PrintBridge(options) {
    options = options || {};
    this.url = (options.url || DEFAULT_URL).replace(/\/+$/, '');
    this.appName = options.appName || document.title || location.host;
    this.autoPair = options.autoPair !== false;
    this.storage = options.storage || global.localStorage;
    this.storageKey = 'upb-token:' + this.url;
    this._pairing = null;
  }

  PrintBridge.prototype.getToken = function () {
    try { return this.storage.getItem(this.storageKey); } catch (e) { return null; }
  };

  PrintBridge.prototype._setToken = function (token) {
    try {
      if (token) this.storage.setItem(this.storageKey, token);
      else this.storage.removeItem(this.storageKey);
    } catch (e) { /* storage disabled */ }
  };

  PrintBridge.prototype._request = function (method, path, body, opts) {
    opts = opts || {};
    var headers = {};
    var token = this.getToken();
    if (token && !opts.noAuth) headers.Authorization = 'Bearer ' + token;
    if (body !== undefined) headers['Content-Type'] = 'application/json';

    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, opts.timeoutMs || 60000) : null;

    return fetch(this.url + path, {
      method: method,
      headers: headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      mode: 'cors',
      credentials: 'omit',
      cache: 'no-store',
      signal: controller ? controller.signal : undefined,
      // No targetAddressSpace hint: a wrong value makes Chrome block the request,
      // and Chrome detects 127.0.0.1 (loopback) by itself.
    }).then(function (res) {
      if (timer) clearTimeout(timer);
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (res.ok && data.ok !== false) return data;
        var e = data.error || {};
        throw PrintBridgeError(e.code || 'HTTP_' + res.status, e.message || 'Request failed (' + res.status + ')', res.status, e.details);
      });
    }, function (err) {
      if (timer) clearTimeout(timer);
      if (err && err.name === 'AbortError') throw PrintBridgeError('TIMEOUT', 'Universal Print Bridge did not answer in time.');
      throw PrintBridgeError('BRIDGE_NOT_RUNNING', MESSAGES.BRIDGE_NOT_RUNNING);
    });
  };

  /** { ok, name, version, apiVersion, paired }. Rejects with BRIDGE_NOT_RUNNING if the app is closed. */
  PrintBridge.prototype.status = function () {
    return this._request('GET', '/v1/status');
  };

  /** Ask permission (the user clicks Allow in the desktop app). Waits up to ~2 minutes. */
  PrintBridge.prototype.pair = function () {
    var self = this;
    if (this._pairing) return this._pairing;
    this._pairing = this._request('POST', '/v1/pair', { appName: this.appName }, { noAuth: true, timeoutMs: 150000 })
      .then(function (data) {
        self._setToken(data.token);
        return data.app;
      })
      .finally(function () { self._pairing = null; });
    return this._pairing;
  };

  /** Pair only if needed. */
  PrintBridge.prototype.connect = function () {
    var self = this;
    return this.status().then(function (s) {
      return s.paired ? true : self.pair().then(function () { return true; });
    });
  };

  /** Printers set up in the desktop app. */
  PrintBridge.prototype.printers = function () {
    return this._withPairing(function (self) { return self._request('GET', '/v1/printers'); });
  };

  /**
   * Print a receipt. Resolves with { jobId, status, printer, mode, warnings }.
   * Rejects with a PrintBridgeError whose .code tells what happened
   * (PRINTER_OFFLINE, PRINTER_PAPER_OUT, NO_RECEIPT_PRINTER, INVALID_RECEIPT...).
   * @param {object} receipt
   * @param {{printerId?: string}} [options]
   */
  PrintBridge.prototype.print = function (receipt, options) {
    var body = { receipt: receipt };
    if (options && options.printerId) body.printerId = options.printerId;
    return this._withPairing(function (self) {
      return self._request('POST', '/v1/print', body, { timeoutMs: 90000 });
    });
  };

  /** Remove this website's access. */
  PrintBridge.prototype.disconnect = function () {
    var self = this;
    if (!this.getToken()) return Promise.resolve(true);
    return this._request('DELETE', '/v1/pair').then(
      function () { self._setToken(null); return true; },
      function (err) { if (err.code === 'UNAUTHORIZED') { self._setToken(null); return true; } throw err; },
    );
  };

  /** Run fn; if not paired (or access was removed), pair once and retry. */
  PrintBridge.prototype._withPairing = function (fn) {
    var self = this;
    var run = function () { return fn(self); };
    var pairThenRun = function () {
      if (!self.autoPair) throw PrintBridgeError('NOT_PAIRED', MESSAGES.NOT_PAIRED, 401);
      return self.pair().then(run);
    };
    if (!this.getToken()) return pairThenRun();
    return run().catch(function (err) {
      if (err.code === 'UNAUTHORIZED') {
        self._setToken(null);
        return pairThenRun();
      }
      throw err;
    });
  };

  PrintBridge.PrintBridgeError = PrintBridgeError;
  PrintBridge.DEFAULT_URL = DEFAULT_URL;

  if (typeof module === 'object' && module.exports) module.exports = PrintBridge;
  else global.PrintBridge = PrintBridge;
}(typeof window !== 'undefined' ? window : globalThis));
