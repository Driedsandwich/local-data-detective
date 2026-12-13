// Generated from app/lesson.mjs by npm run build.
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/papaparse/papaparse.min.js
var require_papaparse_min = __commonJS({
  "node_modules/papaparse/papaparse.min.js"(exports, module) {
    ((e, t) => {
      "function" == typeof define && define.amd ? define([], t) : "object" == typeof module && "undefined" != typeof exports ? module.exports = t() : e.Papa = t();
    })(exports, function r() {
      var n = "undefined" != typeof self ? self : "undefined" != typeof window ? window : void 0 !== n ? n : {};
      var d, s = !n.document && !!n.postMessage, a = n.IS_PAPA_WORKER || false, o = {}, h = 0, v = {};
      function u(e) {
        this._handle = null, this._finished = false, this._completed = false, this._halted = false, this._input = null, this._baseIndex = 0, this._partialLine = "", this._rowCount = 0, this._start = 0, this._nextChunk = null, this.isFirstChunk = true, this._completeResults = { data: [], errors: [], meta: {} }, function(e2) {
          var t = b(e2);
          t.chunkSize = parseInt(t.chunkSize), e2.step || e2.chunk || (t.chunkSize = null);
          this._handle = new i(t), (this._handle.streamer = this)._config = t;
        }.call(this, e), this.parseChunk = function(t, e2) {
          var i2 = parseInt(this._config.skipFirstNLines) || 0;
          if (this.isFirstChunk && 0 < i2) {
            let e3 = this._config.newline;
            e3 || (r2 = this._config.quoteChar || '"', e3 = this._handle.guessLineEndings(t, r2)), t = [...t.split(e3).slice(i2)].join(e3);
          }
          this.isFirstChunk && U(this._config.beforeFirstChunk) && void 0 !== (r2 = this._config.beforeFirstChunk(t)) && (t = r2), this.isFirstChunk = false, this._halted = false;
          var i2 = this._partialLine + t, r2 = (this._partialLine = "", this._handle.parse(i2, this._baseIndex, !this._finished));
          if (!this._handle.paused() && !this._handle.aborted()) {
            t = r2.meta.cursor, i2 = (this._finished || (this._partialLine = i2.substring(t - this._baseIndex), this._baseIndex = t), r2 && r2.data && (this._rowCount += r2.data.length), this._finished || this._config.preview && this._rowCount >= this._config.preview);
            if (a) n.postMessage({ results: r2, workerId: v.WORKER_ID, finished: i2 });
            else if (U(this._config.chunk) && !e2) {
              if (this._config.chunk(r2, this._handle), this._handle.paused() || this._handle.aborted()) return void (this._halted = true);
              this._completeResults = r2 = void 0;
            }
            return this._config.step || this._config.chunk || (this._completeResults.data = this._completeResults.data.concat(r2.data), this._completeResults.errors = this._completeResults.errors.concat(r2.errors), this._completeResults.meta = r2.meta), this._completed || !i2 || !U(this._config.complete) || r2 && r2.meta.aborted || (this._config.complete(this._completeResults, this._input), this._completed = true), i2 || r2 && r2.meta.paused || this._nextChunk(), r2;
          }
          this._halted = true;
        }, this._sendError = function(e2) {
          U(this._config.error) ? this._config.error(e2) : a && this._config.error && n.postMessage({ workerId: v.WORKER_ID, error: e2, finished: false });
        };
      }
      function f(e) {
        var r2;
        (e = e || {}).chunkSize || (e.chunkSize = v.RemoteChunkSize), u.call(this, e), this._nextChunk = s ? function() {
          this._readChunk(), this._chunkLoaded();
        } : function() {
          this._readChunk();
        }, this.stream = function(e2) {
          this._input = e2, this._nextChunk();
        }, this._readChunk = function() {
          if (this._finished) this._chunkLoaded();
          else {
            if (r2 = new XMLHttpRequest(), this._config.withCredentials && (r2.withCredentials = this._config.withCredentials), s || (r2.onload = y(this._chunkLoaded, this), r2.onerror = y(this._chunkError, this)), r2.open(this._config.downloadRequestBody ? "POST" : "GET", this._input, !s), this._config.downloadRequestHeaders) {
              var e2, t = this._config.downloadRequestHeaders;
              for (e2 in t) r2.setRequestHeader(e2, t[e2]);
            }
            var i2;
            this._config.chunkSize && (i2 = this._start + this._config.chunkSize - 1, r2.setRequestHeader("Range", "bytes=" + this._start + "-" + i2));
            try {
              r2.send(this._config.downloadRequestBody);
            } catch (e3) {
              this._chunkError(e3.message);
            }
            s && 0 === r2.status && this._chunkError();
          }
        }, this._chunkLoaded = function() {
          4 === r2.readyState && (r2.status < 200 || 400 <= r2.status ? this._chunkError() : (this._start += this._config.chunkSize || r2.responseText.length, this._finished = !this._config.chunkSize || this._start >= ((e2) => null !== (e2 = e2.getResponseHeader("Content-Range")) ? parseInt(e2.substring(e2.lastIndexOf("/") + 1)) : -1)(r2), this.parseChunk(r2.responseText)));
        }, this._chunkError = function(e2) {
          e2 = r2.statusText || e2;
          this._sendError(new Error(e2));
        };
      }
      function l(e) {
        (e = e || {}).chunkSize || (e.chunkSize = v.LocalChunkSize), u.call(this, e);
        var i2, r2, n2 = "undefined" != typeof FileReader;
        this.stream = function(e2) {
          this._input = e2, r2 = e2.slice || e2.webkitSlice || e2.mozSlice, n2 ? ((i2 = new FileReader()).onload = y(this._chunkLoaded, this), i2.onerror = y(this._chunkError, this)) : i2 = new FileReaderSync(), this._nextChunk();
        }, this._nextChunk = function() {
          this._finished || this._config.preview && !(this._rowCount < this._config.preview) || this._readChunk();
        }, this._readChunk = function() {
          var e2 = this._input, t = (this._config.chunkSize && (t = Math.min(this._start + this._config.chunkSize, this._input.size), e2 = r2.call(e2, this._start, t)), i2.readAsText(e2, this._config.encoding));
          n2 || this._chunkLoaded({ target: { result: t } });
        }, this._chunkLoaded = function(e2) {
          this._start += this._config.chunkSize, this._finished = !this._config.chunkSize || this._start >= this._input.size, this.parseChunk(e2.target.result);
        }, this._chunkError = function() {
          this._sendError(i2.error);
        };
      }
      function c(e) {
        var i2;
        u.call(this, e = e || {}), this.stream = function(e2) {
          return i2 = e2, this._nextChunk();
        }, this._nextChunk = function() {
          var e2, t;
          if (!this._finished) return e2 = this._config.chunkSize, i2 = e2 ? (t = i2.substring(0, e2), i2.substring(e2)) : (t = i2, ""), this._finished = !i2, this.parseChunk(t);
        };
      }
      function p(e) {
        u.call(this, e = e || {});
        var t = [], i2 = true, r2 = false;
        this.pause = function() {
          u.prototype.pause.apply(this, arguments), this._input.pause();
        }, this.resume = function() {
          u.prototype.resume.apply(this, arguments), this._input.resume();
        }, this.stream = function(e2) {
          this._input = e2, this._input.on("data", this._streamData), this._input.on("end", this._streamEnd), this._input.on("error", this._streamError);
        }, this._checkIsFinished = function() {
          r2 && 1 === t.length && (this._finished = true);
        }, this._nextChunk = function() {
          this._checkIsFinished(), t.length ? this.parseChunk(t.shift()) : i2 = true;
        }, this._streamData = y(function(e2) {
          try {
            t.push("string" == typeof e2 ? e2 : e2.toString(this._config.encoding)), i2 && (i2 = false, this._checkIsFinished(), this.parseChunk(t.shift()));
          } catch (e3) {
            this._streamError(e3);
          }
        }, this), this._streamError = y(function(e2) {
          this._streamCleanUp(), this._sendError(e2);
        }, this), this._streamEnd = y(function() {
          this._streamCleanUp(), r2 = true, this._streamData("");
        }, this), this._streamCleanUp = y(function() {
          this._input.removeListener("data", this._streamData), this._input.removeListener("end", this._streamEnd), this._input.removeListener("error", this._streamError);
        }, this);
      }
      function i(m2) {
        var n2, s2, a2, t, o2 = Math.pow(2, 53), h2 = -o2, u2 = /^\s*-?(\d+\.?|\.\d+|\d+\.\d+)([eE][-+]?\d+)?\s*$/, d2 = /^((\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d\.\d+([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z))|(\d{4}-[01]\d-[0-3]\dT[0-2]\d:[0-5]\d([+-][0-2]\d:[0-5]\d|Z)))$/, i2 = this, r2 = 0, f2 = 0, l2 = false, e = false, c2 = [], p2 = { data: [], errors: [], meta: {} };
        function y2(e2) {
          return "greedy" === m2.skipEmptyLines ? "" === e2.join("").trim() : 1 === e2.length && 0 === e2[0].length;
        }
        function g2() {
          if (p2 && a2 && (k("Delimiter", "UndetectableDelimiter", "Unable to auto-detect delimiting character; defaulted to '" + v.DefaultDelimiter + "'"), a2 = false), m2.skipEmptyLines && (p2.data = p2.data.filter(function(e3) {
            return !y2(e3);
          })), _2()) {
            let t3 = function(e3, t4) {
              U(m2.transformHeader) && (e3 = m2.transformHeader(e3, t4)), c2.push(e3);
            };
            var t2 = t3;
            if (p2) if (Array.isArray(p2.data[0])) {
              for (var e2 = 0; _2() && e2 < p2.data.length; e2++) p2.data[e2].forEach(t3);
              p2.data.splice(0, 1);
            } else p2.data.forEach(t3);
          }
          function i3(e3, t3) {
            for (var i4 = m2.header ? {} : [], r4 = 0; r4 < e3.length; r4++) {
              var n3 = r4, s3 = e3[r4], s3 = ((e4, t4) => ((e5) => (m2.dynamicTypingFunction && void 0 === m2.dynamicTyping[e5] && (m2.dynamicTyping[e5] = m2.dynamicTypingFunction(e5)), true === (m2.dynamicTyping[e5] || m2.dynamicTyping)))(e4) ? "true" === t4 || "TRUE" === t4 || "false" !== t4 && "FALSE" !== t4 && (((e5) => {
                if (u2.test(e5)) {
                  e5 = parseFloat(e5);
                  if (h2 < e5 && e5 < o2) return 1;
                }
              })(t4) ? parseFloat(t4) : d2.test(t4) ? new Date(t4) : "" === t4 ? null : t4) : t4)(n3 = m2.header ? r4 >= c2.length ? "__parsed_extra" : c2[r4] : n3, s3 = m2.transform ? m2.transform(s3, n3) : s3);
              "__parsed_extra" === n3 ? (i4[n3] = i4[n3] || [], i4[n3].push(s3)) : i4[n3] = s3;
            }
            return m2.header && (r4 > c2.length ? k("FieldMismatch", "TooManyFields", "Too many fields: expected " + c2.length + " fields but parsed " + r4, f2 + t3) : r4 < c2.length && k("FieldMismatch", "TooFewFields", "Too few fields: expected " + c2.length + " fields but parsed " + r4, f2 + t3)), i4;
          }
          var r3;
          p2 && (m2.header || m2.dynamicTyping || m2.transform) && (r3 = 1, !p2.data.length || Array.isArray(p2.data[0]) ? (p2.data = p2.data.map(i3), r3 = p2.data.length) : p2.data = i3(p2.data, 0), m2.header && p2.meta && (p2.meta.fields = c2), f2 += r3);
        }
        function _2() {
          return m2.header && 0 === c2.length;
        }
        function k(e2, t2, i3, r3) {
          e2 = { type: e2, code: t2, message: i3 };
          void 0 !== r3 && (e2.row = r3), p2.errors.push(e2);
        }
        U(m2.step) && (t = m2.step, m2.step = function(e2) {
          p2 = e2, _2() ? g2() : (g2(), 0 !== p2.data.length && (r2 += e2.data.length, m2.preview && r2 > m2.preview ? s2.abort() : (p2.data = p2.data[0], t(p2, i2))));
        }), this.parse = function(e2, t2, i3) {
          var r3 = m2.quoteChar || '"', r3 = (m2.newline || (m2.newline = this.guessLineEndings(e2, r3)), a2 = false, m2.delimiter ? U(m2.delimiter) && (m2.delimiter = m2.delimiter(e2), p2.meta.delimiter = m2.delimiter) : ((r3 = ((e3, t3, i4, r4, n3) => {
            var s3, a3, o3, h3;
            n3 = n3 || [",", "	", "|", ";", v.RECORD_SEP, v.UNIT_SEP];
            for (var u3 = 0; u3 < n3.length; u3++) {
              for (var d3, f3 = n3[u3], l3 = 0, c3 = 0, p3 = 0, g3 = (o3 = void 0, new E({ comments: r4, delimiter: f3, newline: t3, preview: 10 }).parse(e3)), _3 = 0; _3 < g3.data.length; _3++) i4 && y2(g3.data[_3]) ? p3++ : (d3 = g3.data[_3].length, c3 += d3, void 0 === o3 ? o3 = d3 : 0 < d3 && (l3 += Math.abs(d3 - o3), o3 = d3));
              0 < g3.data.length && (c3 /= g3.data.length - p3), (void 0 === a3 || l3 <= a3) && (void 0 === h3 || h3 < c3) && 1.99 < c3 && (a3 = l3, s3 = f3, h3 = c3);
            }
            return { successful: !!(m2.delimiter = s3), bestDelimiter: s3 };
          })(e2, m2.newline, m2.skipEmptyLines, m2.comments, m2.delimitersToGuess)).successful ? m2.delimiter = r3.bestDelimiter : (a2 = true, m2.delimiter = v.DefaultDelimiter), p2.meta.delimiter = m2.delimiter), b(m2));
          return m2.preview && m2.header && r3.preview++, n2 = e2, s2 = new E(r3), p2 = s2.parse(n2, t2, i3), g2(), l2 ? { meta: { paused: true } } : p2 || { meta: { paused: false } };
        }, this.paused = function() {
          return l2;
        }, this.pause = function() {
          l2 = true, s2.abort(), n2 = U(m2.chunk) ? "" : n2.substring(s2.getCharIndex());
        }, this.resume = function() {
          i2.streamer._halted ? (l2 = false, i2.streamer.parseChunk(n2, true)) : setTimeout(i2.resume, 3);
        }, this.aborted = function() {
          return e;
        }, this.abort = function() {
          e = true, s2.abort(), p2.meta.aborted = true, U(m2.complete) && m2.complete(p2), n2 = "";
        }, this.guessLineEndings = function(e2, t2) {
          e2 = e2.substring(0, 1048576);
          var t2 = new RegExp(P(t2) + "([^]*?)" + P(t2), "gm"), i3 = (e2 = e2.replace(t2, "")).split("\r"), t2 = e2.split("\n"), e2 = 1 < t2.length && t2[0].length < i3[0].length;
          if (1 === i3.length || e2) return "\n";
          for (var r3 = 0, n3 = 0; n3 < i3.length; n3++) "\n" === i3[n3][0] && r3++;
          return r3 >= i3.length / 2 ? "\r\n" : "\r";
        };
      }
      function P(e) {
        return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      }
      function E(C) {
        var S = (C = C || {}).delimiter, O = C.newline, x = C.comments, I = C.step, A = C.preview, T = C.fastMode, D = null, L = false, F = null == C.quoteChar ? '"' : C.quoteChar, j = F;
        if (void 0 !== C.escapeChar && (j = C.escapeChar), ("string" != typeof S || -1 < v.BAD_DELIMITERS.indexOf(S)) && (S = ","), x === S) throw new Error("Comment character same as delimiter");
        true === x ? x = "#" : ("string" != typeof x || -1 < v.BAD_DELIMITERS.indexOf(x)) && (x = false), "\n" !== O && "\r" !== O && "\r\n" !== O && (O = "\n");
        var z = 0, M = false;
        this.parse = function(i2, t, r2) {
          if ("string" != typeof i2) throw new Error("Input must be a string");
          var n2 = i2.length, e = S.length, s2 = O.length, a2 = x.length, o2 = U(I), h2 = [], u2 = [], d2 = [], f2 = z = 0;
          if (!i2) return w();
          if (T || false !== T && -1 === i2.indexOf(F)) {
            for (var l2 = i2.split(O), c2 = 0; c2 < l2.length; c2++) {
              if (d2 = l2[c2], z += d2.length, c2 !== l2.length - 1) z += O.length;
              else if (r2) return w();
              if (!x || d2.substring(0, a2) !== x) {
                if (o2) {
                  if (h2 = [], k(d2.split(S)), R(), M) return w();
                } else k(d2.split(S));
                if (A && A <= c2) return h2 = h2.slice(0, A), w(true);
              }
            }
            return w();
          }
          for (var p2 = i2.indexOf(S, z), g2 = i2.indexOf(O, z), _2 = new RegExp(P(j) + P(F), "g"), m2 = i2.indexOf(F, z); ; ) if (i2[z] === F) for (m2 = z, z++; ; ) {
            if (-1 === (m2 = i2.indexOf(F, m2 + 1))) return r2 || u2.push({ type: "Quotes", code: "MissingQuotes", message: "Quoted field unterminated", row: h2.length, index: z }), E2();
            if (m2 === n2 - 1) return E2(i2.substring(z, m2).replace(_2, F));
            if (F === j && i2[m2 + 1] === j) m2++;
            else if (F === j || 0 === m2 || i2[m2 - 1] !== j) {
              -1 !== p2 && p2 < m2 + 1 && (p2 = i2.indexOf(S, m2 + 1));
              var y2 = v2(-1 === (g2 = -1 !== g2 && g2 < m2 + 1 ? i2.indexOf(O, m2 + 1) : g2) ? p2 : Math.min(p2, g2));
              if (i2.substr(m2 + 1 + y2, e) === S) {
                d2.push(i2.substring(z, m2).replace(_2, F)), i2[z = m2 + 1 + y2 + e] !== F && (m2 = i2.indexOf(F, z)), p2 = i2.indexOf(S, z), g2 = i2.indexOf(O, z);
                break;
              }
              y2 = v2(g2);
              if (i2.substring(m2 + 1 + y2, m2 + 1 + y2 + s2) === O) {
                if (d2.push(i2.substring(z, m2).replace(_2, F)), b2(m2 + 1 + y2 + s2), p2 = i2.indexOf(S, z), m2 = i2.indexOf(F, z), o2 && (R(), M)) return w();
                if (A && h2.length >= A) return w(true);
                break;
              }
              u2.push({ type: "Quotes", code: "InvalidQuotes", message: "Trailing quote on quoted field is malformed", row: h2.length, index: z }), m2++;
            }
          }
          else if (x && 0 === d2.length && i2.substring(z, z + a2) === x) {
            if (-1 === g2) return w();
            z = g2 + s2, g2 = i2.indexOf(O, z), p2 = i2.indexOf(S, z);
          } else if (-1 !== p2 && (p2 < g2 || -1 === g2)) d2.push(i2.substring(z, p2)), z = p2 + e, p2 = i2.indexOf(S, z);
          else {
            if (-1 === g2) break;
            if (d2.push(i2.substring(z, g2)), b2(g2 + s2), o2 && (R(), M)) return w();
            if (A && h2.length >= A) return w(true);
          }
          return E2();
          function k(e2) {
            h2.push(e2), f2 = z;
          }
          function v2(e2) {
            var t2 = 0;
            return t2 = -1 !== e2 && (e2 = i2.substring(m2 + 1, e2)) && "" === e2.trim() ? e2.length : t2;
          }
          function E2(e2) {
            return r2 || (void 0 === e2 && (e2 = i2.substring(z)), d2.push(e2), z = n2, k(d2), o2 && R()), w();
          }
          function b2(e2) {
            z = e2, k(d2), d2 = [], g2 = i2.indexOf(O, z);
          }
          function w(e2) {
            if (C.header && !t && h2.length && !L) {
              var s3 = h2[0], a3 = /* @__PURE__ */ Object.create(null), o3 = new Set(s3);
              let n3 = false;
              for (let r3 = 0; r3 < s3.length; r3++) {
                let i3 = s3[r3];
                if (a3[i3 = U(C.transformHeader) ? C.transformHeader(i3, r3) : i3]) {
                  let e3, t2 = a3[i3];
                  for (; e3 = i3 + "_" + t2, t2++, o3.has(e3); ) ;
                  o3.add(e3), s3[r3] = e3, a3[i3]++, n3 = true, (D = null === D ? {} : D)[e3] = i3;
                } else a3[i3] = 1, s3[r3] = i3;
                o3.add(i3);
              }
              n3 && console.warn("Duplicate headers found and renamed."), L = true;
            }
            return { data: h2, errors: u2, meta: { delimiter: S, linebreak: O, aborted: M, truncated: !!e2, cursor: f2 + (t || 0), renamedHeaders: D } };
          }
          function R() {
            I(w()), h2 = [], u2 = [];
          }
        }, this.abort = function() {
          M = true;
        }, this.getCharIndex = function() {
          return z;
        };
      }
      function g(e) {
        var t = e.data, i2 = o[t.workerId], r2 = false;
        if (t.error) i2.userError(t.error, t.file);
        else if (t.results && t.results.data) {
          var n2 = { abort: function() {
            r2 = true, _(t.workerId, { data: [], errors: [], meta: { aborted: true } });
          }, pause: m, resume: m };
          if (U(i2.userStep)) {
            for (var s2 = 0; s2 < t.results.data.length && (i2.userStep({ data: t.results.data[s2], errors: t.results.errors, meta: t.results.meta }, n2), !r2); s2++) ;
            delete t.results;
          } else U(i2.userChunk) && (i2.userChunk(t.results, n2, t.file), delete t.results);
        }
        t.finished && !r2 && _(t.workerId, t.results);
      }
      function _(e, t) {
        var i2 = o[e];
        U(i2.userComplete) && i2.userComplete(t), i2.terminate(), delete o[e];
      }
      function m() {
        throw new Error("Not implemented.");
      }
      function b(e) {
        if ("object" != typeof e || null === e) return e;
        var t, i2 = Array.isArray(e) ? [] : {};
        for (t in e) i2[t] = b(e[t]);
        return i2;
      }
      function y(e, t) {
        return function() {
          e.apply(t, arguments);
        };
      }
      function U(e) {
        return "function" == typeof e;
      }
      return v.parse = function(e, t) {
        var i2 = (t = t || {}).dynamicTyping || false;
        U(i2) && (t.dynamicTypingFunction = i2, i2 = {});
        if (t.dynamicTyping = i2, t.transform = !!U(t.transform) && t.transform, !t.worker || !v.WORKERS_SUPPORTED) return i2 = null, v.NODE_STREAM_INPUT, "string" == typeof e ? (e = ((e2) => 65279 !== e2.charCodeAt(0) ? e2 : e2.slice(1))(e), i2 = new (t.download ? f : c)(t)) : true === e.readable && U(e.read) && U(e.on) ? i2 = new p(t) : (n.File && e instanceof File || e instanceof Object) && (i2 = new l(t)), i2.stream(e);
        (i2 = (() => {
          var e2;
          return !!v.WORKERS_SUPPORTED && (e2 = (() => {
            var e3 = n.URL || n.webkitURL || null, t2 = r.toString();
            return v.BLOB_URL || (v.BLOB_URL = e3.createObjectURL(new Blob(["var global = (function() { if (typeof self !== 'undefined') { return self; } if (typeof window !== 'undefined') { return window; } if (typeof global !== 'undefined') { return global; } return {}; })(); global.IS_PAPA_WORKER=true; ", "(", t2, ")();"], { type: "text/javascript" })));
          })(), (e2 = new n.Worker(e2)).onmessage = g, e2.id = h++, o[e2.id] = e2);
        })()).userStep = t.step, i2.userChunk = t.chunk, i2.userComplete = t.complete, i2.userError = t.error, t.step = U(t.step), t.chunk = U(t.chunk), t.complete = U(t.complete), t.error = U(t.error), delete t.worker, i2.postMessage({ input: e, config: t, workerId: i2.id });
      }, v.unparse = function(e, t) {
        var n2 = false, _2 = true, m2 = ",", y2 = "\r\n", s2 = '"', a2 = s2 + s2, i2 = false, r2 = null, o2 = false, h2 = ((() => {
          if ("object" == typeof t) {
            if ("string" != typeof t.delimiter || v.BAD_DELIMITERS.filter(function(e2) {
              return -1 !== t.delimiter.indexOf(e2);
            }).length || (m2 = t.delimiter), "boolean" != typeof t.quotes && "function" != typeof t.quotes && !Array.isArray(t.quotes) || (n2 = t.quotes), "boolean" != typeof t.skipEmptyLines && "string" != typeof t.skipEmptyLines || (i2 = t.skipEmptyLines), "string" == typeof t.newline && (y2 = t.newline), "string" == typeof t.quoteChar && (s2 = t.quoteChar), "boolean" == typeof t.header && (_2 = t.header), Array.isArray(t.columns)) {
              if (0 === t.columns.length) throw new Error("Option columns is empty");
              r2 = t.columns;
            }
            void 0 !== t.escapeChar && (a2 = t.escapeChar + s2), t.escapeFormulae instanceof RegExp ? o2 = t.escapeFormulae : "boolean" == typeof t.escapeFormulae && t.escapeFormulae && (o2 = /^[=+\-@\t\r].*$/);
          }
        })(), new RegExp(P(s2), "g"));
        "string" == typeof e && (e = JSON.parse(e));
        if (Array.isArray(e)) {
          if (!e.length || Array.isArray(e[0])) return u2(null, e, i2);
          if ("object" == typeof e[0]) return u2(r2 || Object.keys(e[0]), e, i2);
        } else if ("object" == typeof e) return "string" == typeof e.data && (e.data = JSON.parse(e.data)), Array.isArray(e.data) && (e.fields || (e.fields = e.meta && e.meta.fields || r2), e.fields || (e.fields = Array.isArray(e.data[0]) ? e.fields : "object" == typeof e.data[0] ? Object.keys(e.data[0]) : []), Array.isArray(e.data[0]) || "object" == typeof e.data[0] || (e.data = [e.data])), u2(e.fields || [], e.data || [], i2);
        throw new Error("Unable to serialize unrecognized input");
        function u2(e2, t2, i3) {
          var r3 = "", n3 = ("string" == typeof e2 && (e2 = JSON.parse(e2)), "string" == typeof t2 && (t2 = JSON.parse(t2)), Array.isArray(e2) && 0 < e2.length), s3 = !Array.isArray(t2[0]);
          if (n3 && _2) {
            for (var a3 = 0; a3 < e2.length; a3++) 0 < a3 && (r3 += m2), r3 += k(e2[a3], a3);
            0 < t2.length && (r3 += y2);
          }
          for (var o3 = 0; o3 < t2.length; o3++) {
            var h3 = (n3 ? e2 : t2[o3]).length, u3 = false, d2 = n3 ? 0 === Object.keys(t2[o3]).length : 0 === t2[o3].length;
            if (i3 && !n3 && (u3 = "greedy" === i3 ? "" === t2[o3].join("").trim() : 1 === t2[o3].length && 0 === t2[o3][0].length), "greedy" === i3 && n3) {
              for (var f2 = [], l2 = 0; l2 < h3; l2++) {
                var c2 = s3 ? e2[l2] : l2;
                f2.push(t2[o3][c2]);
              }
              u3 = "" === f2.join("").trim();
            }
            if (!u3) {
              for (var p2 = 0; p2 < h3; p2++) {
                0 < p2 && !d2 && (r3 += m2);
                var g2 = n3 && s3 ? e2[p2] : p2;
                r3 += k(t2[o3][g2], p2);
              }
              o3 < t2.length - 1 && (!i3 || 0 < h3 && !d2) && (r3 += y2);
            }
          }
          return r3;
        }
        function k(e2, t2) {
          var i3, r3;
          return null == e2 ? "" : e2.constructor === Date ? JSON.stringify(e2).slice(1, 25) : (r3 = false, o2 && "string" == typeof e2 && o2.test(e2) && (e2 = "'" + e2, r3 = true), i3 = e2.toString().replace(h2, a2), (r3 = r3 || true === n2 || "function" == typeof n2 && n2(e2, t2) || Array.isArray(n2) && n2[t2] || ((e3, t3) => {
            for (var i4 = 0; i4 < t3.length; i4++) if (-1 < e3.indexOf(t3[i4])) return true;
            return false;
          })(i3, v.BAD_DELIMITERS) || -1 < i3.indexOf(m2) || " " === i3.charAt(0) || " " === i3.charAt(i3.length - 1)) ? s2 + i3 + s2 : i3);
        }
      }, v.RECORD_SEP = String.fromCharCode(30), v.UNIT_SEP = String.fromCharCode(31), v.BYTE_ORDER_MARK = "\uFEFF", v.BAD_DELIMITERS = ["\r", "\n", '"', v.BYTE_ORDER_MARK], v.WORKERS_SUPPORTED = !s && !!n.Worker, v.NODE_STREAM_INPUT = 1, v.LocalChunkSize = 10485760, v.RemoteChunkSize = 5242880, v.DefaultDelimiter = ",", v.Parser = E, v.ParserHandle = i, v.NetworkStreamer = f, v.FileStreamer = l, v.StringStreamer = c, v.ReadableStreamStreamer = p, n.jQuery && ((d = n.jQuery).fn.parse = function(o2) {
        var i2 = o2.config || {}, h2 = [];
        return this.each(function(e2) {
          if (!("INPUT" === d(this).prop("tagName").toUpperCase() && "file" === d(this).attr("type").toLowerCase() && n.FileReader) || !this.files || 0 === this.files.length) return true;
          for (var t = 0; t < this.files.length; t++) h2.push({ file: this.files[t], inputElem: this, instanceConfig: d.extend({}, i2) });
        }), e(), this;
        function e() {
          if (0 === h2.length) U(o2.complete) && o2.complete();
          else {
            var e2, t, i3, r2, n2 = h2[0];
            if (U(o2.before)) {
              var s2 = o2.before(n2.file, n2.inputElem);
              if ("object" == typeof s2) {
                if ("abort" === s2.action) return e2 = "AbortError", t = n2.file, i3 = n2.inputElem, r2 = s2.reason, void (U(o2.error) && o2.error({ name: e2 }, t, i3, r2));
                if ("skip" === s2.action) return void u2();
                "object" == typeof s2.config && (n2.instanceConfig = d.extend(n2.instanceConfig, s2.config));
              } else if ("skip" === s2) return void u2();
            }
            var a2 = n2.instanceConfig.complete;
            n2.instanceConfig.complete = function(e3) {
              U(a2) && a2(e3, n2.file, n2.inputElem), u2();
            }, v.parse(n2.file, n2.instanceConfig);
          }
        }
        function u2() {
          h2.splice(0, 1), e();
        }
      }), a && (n.onmessage = function(e) {
        e = e.data;
        void 0 === v.WORKER_ID && e && (v.WORKER_ID = e.workerId);
        "string" == typeof e.input ? n.postMessage({ workerId: v.WORKER_ID, results: v.parse(e.input, e.config), finished: true }) : (n.File && e.input instanceof File || e.input instanceof Object) && (e = v.parse(e.input, e.config)) && n.postMessage({ workerId: v.WORKER_ID, results: e, finished: true });
      }), (f.prototype = Object.create(u.prototype)).constructor = f, (l.prototype = Object.create(u.prototype)).constructor = l, (c.prototype = Object.create(c.prototype)).constructor = c, (p.prototype = Object.create(u.prototype)).constructor = p, v;
    });
  }
});

// packages/stat-core/src/load.ts
var import_papaparse = __toESM(require_papaparse_min(), 1);
var metadata = {
  A1101: { unit: "\u4EBA", population: "residents", year_label: "\u5E74" },
  A1301: { unit: "\u4EBA", population: "residents", year_label: "\u5E74" },
  A1302: { unit: "\u4EBA", population: "residents", year_label: "\u5E74" },
  A1303: { unit: "\u4EBA", population: "residents", year_label: "\u5E74" },
  E2101: { unit: "\u6821", population: "schools", year_label: "\u5E74\u5EA6" },
  E2501: { unit: "\u4EBA", population: "school_pupils", year_label: "\u5E74\u5EA6" }
};
function loadSSDSE(csvText, kind) {
  if (kind !== "A" && kind !== "B") throw new Error("kind \u306F A \u307E\u305F\u306F B");
  const text = csvText.replace(/^\uFEFF/, "");
  const records = [];
  let cursor = 0;
  let line = 1;
  import_papaparse.default.parse(text, {
    skipEmptyLines: false,
    delimiter: ",",
    dynamicTyping: false,
    step(result) {
      if (result.errors.length) throw new Error(`CSV\u89E3\u6790\u30A8\u30E9\u30FC: ${result.errors[0].message}`);
      const raw = text.slice(cursor, result.meta.cursor);
      records.push({ cells: result.data, line });
      line += (raw.match(/\r\n|\r|\n/g) ?? []).length;
      cursor = result.meta.cursor;
    }
  });
  const headerCount = kind === "A" ? 3 : 2;
  const codes = records[0]?.cells;
  const names = records[headerCount - 1]?.cells;
  if (!codes || !names || !new RegExp(`^SSDSE-${kind}-\\d{4}$`).test(codes[0] ?? "")) {
    throw new Error("SSDSE \u306E\u7248\u30FB\u7A2E\u985E\u30FB\u898B\u51FA\u3057\u304C\u4E0D\u6B63");
  }
  if (codes[1] !== (kind === "A" ? "Prefecture" : "Code") || codes[2] !== (kind === "A" ? "Municipality" : "Prefecture") || names[0] !== (kind === "A" ? "\u5730\u57DF\u30B3\u30FC\u30C9" : "\u5E74\u5EA6") || names.length !== codes.length || codes.length < 4 || new Set(codes).size !== codes.length) {
    throw new Error("SSDSE \u306E\u898B\u51FA\u3057\u304C\u4E0D\u6B63");
  }
  if (kind === "A" && records[1].cells.length !== codes.length) throw new Error("\u9805\u76EE\u5E74\u6B21\u306E\u5217\u6570\u304C\u4E0D\u6B63");
  const dataset_version = codes[0];
  const definition_source = `https://www.nstac.go.jp/files/kaisetsu-${kind}-${dataset_version.slice(-4)}.pdf`;
  const items = {};
  for (let i = 3; i < codes.length; i++) {
    const code = codes[i];
    if (!/^[A-Z]\d{4}(\d{2})?$/.test(code) || !names[i]?.trim()) throw new Error("\u9805\u76EE\u30B3\u30FC\u30C9\u30FB\u540D\u79F0\u304C\u4E0D\u6B63");
    const year = kind === "A" ? parseYear(records[1].cells[i]) : "row";
    const meta = dataset_version.endsWith("-2026") ? metadata[code] : void 0;
    items[code] = {
      code,
      name: names[i],
      year,
      definition_source,
      supported: !!meta,
      ...meta ?? { unit: null, population: "unknown", year_label: "\u672A\u78BA\u8A8D" }
    };
  }
  const rows = [];
  const keys = /* @__PURE__ */ new Set();
  for (const { cells, line: source_row } of records.slice(headerCount)) {
    if (cells.length === 1 && cells[0].trim() === "") continue;
    if (cells.length !== codes.length) throw new Error(`${source_row}\u884C\u76EE\u306E\u5217\u6570\u304C\u4E0D\u6B63`);
    const area_code = cells[kind === "A" ? 0 : 1];
    if (!/^R\d{5}$/.test(area_code)) throw new Error(`${source_row}\u884C\u76EE\u306E\u5730\u57DF\u30B3\u30FC\u30C9\u304C\u4E0D\u6B63`);
    const year = kind === "B" ? parseYear(cells[0]) : null;
    const key = `${area_code}:${year}`;
    if (keys.has(key)) throw new Error(`\u91CD\u8907\u884C: ${key}`);
    keys.add(key);
    const values = {};
    const raw = {};
    for (let i = 3; i < codes.length; i++) {
      const code = codes[i];
      raw[code] = cells[i];
      values[code] = parseNumber(cells[i]);
    }
    rows.push({
      area_code,
      year,
      source_row,
      values,
      raw,
      prefecture: cells[kind === "A" ? 1 : 2],
      municipality: kind === "A" ? cells[2] : null
    });
  }
  return { dataset_version, kind, source_url: `https://www.nstac.go.jp/files/${dataset_version}.csv`, items, rows };
}
function parseYear(raw) {
  if (!/^\d{4}$/.test(raw)) throw new Error(`\u89B3\u6E2C\u5E74\u304C\u4E0D\u6B63: ${raw}`);
  return Number(raw);
}
function parseNumber(raw) {
  const s = raw.trim();
  if (!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(s)) return null;
  const n = Number(s.replaceAll(",", ""));
  return Number.isFinite(n) && Math.abs(n) <= Number.MAX_SAFE_INTEGER ? n : null;
}
function observe(ds, area_code, item_code, year) {
  if (year !== void 0 && (!Number.isInteger(year) || year < 1e3 || year > 9999)) throw new Error("\u5E74\u306F4\u6841\u306E\u6574\u6570");
  const item = ds.items[item_code];
  const candidates = ds.rows.filter((r) => r.area_code === area_code && (year === void 0 || (ds.kind === "A" ? item?.year === year : r.year === year)));
  const row = item && candidates.length === 1 ? candidates[0] : null;
  const actualYear = ds.kind === "A" && typeof item?.year === "number" ? item.year : row?.year ?? year ?? null;
  const value = row?.values[item_code] ?? null;
  const status = !item || candidates.length === 0 ? "not_found" : candidates.length > 1 ? "ambiguous" : value === null ? "missing" : "ok";
  return {
    value,
    raw: row?.raw[item_code] ?? null,
    name: item?.name ?? null,
    status,
    reasons: status === "ok" ? [] : [{ code: status, message: status === "ambiguous" ? "\u8907\u6570\u5E74\u304C\u3042\u308A\u307E\u3059\u3002\u89B3\u6E2C\u5E74\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002" : status === "missing" ? "\u6570\u5024\u3067\u306F\u306A\u3044\u30BB\u30EB\u3067\u3059\u30020\u306B\u306F\u7F6E\u304D\u63DB\u3048\u307E\u305B\u3093\u3002" : "\u6307\u5B9A\u3057\u305F\u5730\u57DF\u30FB\u9805\u76EE\u30FB\u5E74\u306E\u89B3\u6E2C\u5024\u304C\u3042\u308A\u307E\u305B\u3093\u3002" }],
    evidence: {
      dataset_version: ds.dataset_version,
      kind: ds.kind,
      area_code,
      item_code,
      year: actualYear,
      year_label: item?.year_label ?? "\u672A\u78BA\u8A8D",
      unit: item?.unit ?? null,
      source_row: row?.source_row ?? null,
      source_url: ds.source_url,
      definition_source: item?.definition_source ?? "",
      original_source: item?.population === "residents" ? ds.kind === "A" || actualYear !== null && actualYear % 5 === 0 ? "\u7DCF\u52D9\u7701\u7D71\u8A08\u5C40\u300C\u56FD\u52E2\u8ABF\u67FB\u5831\u544A\u300D" : "\u7DCF\u52D9\u7701\u7D71\u8A08\u5C40\u300C\u4EBA\u53E3\u63A8\u8A08\u300D" : item?.supported ? "\u6587\u90E8\u79D1\u5B66\u7701\u300C\u5B66\u6821\u57FA\u672C\u8ABF\u67FB\u5831\u544A\u66F8\u300D" : "\u672A\u78BA\u8A8D"
    }
  };
}

// packages/stat-core/src/compare.ts
var reason = (code, message) => ({ code, message });
var finite = (n) => Number.isFinite(n) ? n : null;
function uniqueEvidence(values) {
  return [...new Map(values.map((e) => [JSON.stringify(e), e])).values()];
}
function measure(ds, ref2) {
  const numerator = observe(ds, ref2.area_code, ref2.item_code, ref2.year);
  const den = ref2.denominator;
  const denominator = den ? observe(ds, den.area_code ?? ref2.area_code, den.item_code, den.year ?? ref2.year) : null;
  const reasons = [...numerator.reasons, ...denominator?.reasons ?? []];
  const item = ds.items[ref2.item_code];
  if (!item?.supported || den && !ds.items[den.item_code]?.supported) {
    reasons.push(reason("unverified_definition", "\u9805\u76EE\u306E\u5358\u4F4D\u30FB\u96C6\u56E3\u306E\u5B9A\u7FA9\u304C\u672A\u78BA\u8A8D\u3067\u3059\u3002"));
  }
  let value = numerator.value;
  let formula = `${ref2.item_code} = ${value ?? "\u6B20\u3051"} ${item?.unit ?? "\u5358\u4F4D\u672A\u78BA\u8A8D"}`;
  if (denominator) {
    const n = numerator.evidence;
    const d = denominator.evidence;
    if (n.year !== d.year) {
      const observationYear = ({ year, year_label }) => year === null ? "\u5E74\u4E0D\u660E" : `${year}${year_label}`;
      reasons.push(reason("year_mismatch", `\u5206\u5B50\uFF08${observationYear(n)}\uFF09\u3068\u5206\u6BCD\uFF08${observationYear(d)}\uFF09\u3067\u3001\u8ABF\u3079\u305F\u5E74\u304C\u9055\u3044\u307E\u3059\u3002`));
    }
    if (n.area_code !== d.area_code) reasons.push(reason("area_mismatch", "\u5206\u5B50\u3068\u5206\u6BCD\u306E\u5730\u57DF\u304C\u9055\u3044\u307E\u3059\u3002"));
    if (n.unit !== d.unit) reasons.push(reason("unit_mismatch", "\u5206\u5B50\u3068\u5206\u6BCD\u306E\u5358\u4F4D\u304C\u9055\u3044\u3001\u5272\u5408(%)\u306B\u3067\u304D\u307E\u305B\u3093\u3002"));
    if (!["A1101", "A1301", "A1302", "A1303"].includes(ref2.item_code) || den.item_code !== "A1101") {
      reasons.push(reason("population_mismatch", "\u5206\u5B50\u304C\u5206\u6BCD\u306E\u96C6\u56E3\u306E\u4E00\u90E8\u3067\u3042\u308B\u3068\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3002\u5B66\u6821\u306E\u5150\u7AE5\u6570\u3068\u5730\u57DF\u306E\u4EBA\u53E3\u306F\u96C6\u8A08\u5BFE\u8C61\u304C\u9055\u3044\u307E\u3059\u3002"));
    }
    if (denominator.value === 0) reasons.push(reason("zero_denominator", "\u5206\u6BCD\u304C0\u306A\u306E\u3067\u5272\u5408\u3092\u8A08\u7B97\u3067\u304D\u307E\u305B\u3093\u3002"));
    if (denominator.value !== null && denominator.value < 0) reasons.push(reason("negative_denominator", "\u5206\u6BCD\u306F\u6B63\u306E\u5024\u3067\u3042\u308B\u5FC5\u8981\u304C\u3042\u308A\u307E\u3059\u3002"));
    if (numerator.value !== null && denominator.value !== null && numerator.value > denominator.value) {
      reasons.push(reason("not_subset", "\u5206\u5B50\u304C\u5206\u6BCD\u3092\u8D85\u3048\u3066\u304A\u308A\u3001\u3053\u306E\u69CB\u6210\u5272\u5408\u3092\u89E3\u91C8\u3067\u304D\u307E\u305B\u3093\u3002"));
    }
    value = numerator.value !== null && denominator.value !== null && denominator.value > 0 ? finite(numerator.value / denominator.value * 100) : null;
    formula = `${numerator.value ?? "\u6B20\u3051"} \xF7 ${denominator.value ?? "\u6B20\u3051"} \xD7 100 = ${value ?? "\u8A08\u7B97\u4E0D\u53EF"} %`;
  }
  if (numerator.value !== null && numerator.value < 0) reasons.push(reason("negative_count", "\u4EBA\u6570\u30FB\u5B66\u6821\u6570\u306B\u8CA0\u306E\u5024\u306F\u4F7F\u3048\u307E\u305B\u3093\u3002"));
  return {
    value,
    unit: denominator ? "%" : numerator.evidence.unit,
    numerator,
    denominator,
    formula,
    comparable: reasons.length === 0,
    reasons
  };
}
function axisView(values, lower) {
  const reasons = [];
  const validLower = Number.isFinite(lower) && lower >= 0;
  if (!validLower) reasons.push(reason("invalid_axis", "\u8EF8\u306E\u4E0B\u9650\u306F0\u4EE5\u4E0A\u306E\u6709\u9650\u6570\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002"));
  const lengths = values.map((v) => {
    if (!validLower || v.value === null) return null;
    if (lower > v.value) {
      reasons.push(reason("axis_above_value", "\u8EF8\u306E\u4E0B\u9650\u304C\u5024\u3092\u8D85\u3048\u308B\u305F\u3081\u3001\u3053\u306E\u68D2\u306E\u9577\u3055\u306F\u5B9A\u7FA9\u3057\u307E\u305B\u3093\u3002"));
      return null;
    }
    return finite(v.value - lower);
  });
  if (lengths.some((x) => x === null)) reasons.push(reason("missing_length", "\u898B\u3048\u308B\u9577\u3055\u3092\u8A08\u7B97\u3067\u304D\u306A\u3044\u5024\u304C\u3042\u308A\u307E\u3059\u3002"));
  const [a, b] = lengths;
  if (a === 0 && b !== void 0) reasons.push(reason("zero_visible_baseline", "\u6700\u521D\u306E\u898B\u3048\u308B\u9577\u3055\u304C0\u306A\u306E\u3067\u3001\u305D\u306E\u5897\u6E1B\u7387\u306F\u5B9A\u7FA9\u3067\u304D\u307E\u305B\u3093\u3002"));
  const percent_change = reasons.length === 0 && a != null && b != null && a > 0 ? finite((b - a) / a * 100) : null;
  return {
    origin: "teaching_design",
    note: "\u898B\u3048\u308B\u9577\u3055\u306F\u6559\u6750\u306E\u8EF8\u8A2D\u8A08\u306B\u3088\u308B\u5024\u3067\u3001\u89B3\u6E2C\u5024\u3067\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
    lower: Number.isFinite(lower) ? lower : null,
    lengths,
    percent_change,
    valid: reasons.length === 0,
    reasons,
    formulas: [
      ...values.map((v, i) => `${v.value ?? "\u6B20\u3051"} \u2212 ${Number.isFinite(lower) ? lower : "\u4E0D\u6B63"} = ${lengths[i] ?? "\u8A08\u7B97\u4E0D\u53EF"}\uFF08\u898B\u3048\u308B\u9577\u3055\uFF09`),
      ...percent_change === null ? [] : [`(${b} \u2212 ${a}) \xF7 ${a} \xD7 100 = ${percent_change} %\uFF08\u898B\u3048\u308B\u9577\u3055\u306E\u5897\u6E1B\u7387\uFF09`]
    ]
  };
}
function compareValues(ds, query) {
  if (!["count", "share", "time", "period"].includes(query.type)) throw new Error("\u8AB2\u984C\u306E\u7A2E\u985E\u304C\u4E0D\u6B63");
  if (query.type === "period") {
    const left = compareValues(ds, { type: "time", left: query.left.start, right: query.left.end });
    const right = compareValues(ds, { type: "time", left: query.right.start, right: query.right.end });
    const reasons2 = [...left.reasons, ...right.reasons];
    if (left.duration_years !== right.duration_years) reasons2.push(reason("duration_mismatch", "\u671F\u9593\u306E\u9577\u3055\u304C\u9055\u3046\u305F\u3081\u3001\u671F\u9593\u5168\u4F53\u306E\u5897\u6E1B\u3092\u540C\u3058\u9577\u3055\u306E\u5909\u5316\u3068\u3057\u3066\u6BD4\u3079\u3089\u308C\u307E\u305B\u3093\u3002"));
    if (query.left.start.area_code !== query.right.start.area_code || query.left.start.item_code !== query.right.start.item_code || query.left.start.denominator?.item_code !== query.right.start.denominator?.item_code) {
      reasons2.push(reason("series_mismatch", "\u671F\u9593\u3069\u3046\u3057\u306E\u5730\u57DF\u30FB\u9805\u76EE\u30FB\u5206\u6BCD\u304C\u9055\u3044\u307E\u3059\u3002"));
    }
    const comparable2 = reasons2.length === 0;
    const difference2 = comparable2 && left.difference !== null && right.difference !== null ? finite(right.difference - left.difference) : null;
    return {
      query: JSON.parse(JSON.stringify(query)),
      values: [...left.values, ...right.values],
      periods: [left, right],
      difference: difference2,
      difference_unit: left.difference_unit,
      percent_change: null,
      point_difference: left.difference_unit === "\u30DD\u30A4\u30F3\u30C8" ? difference2 : null,
      duration_years: null,
      comparable: comparable2,
      verdict: comparable2 ? "\u6BD4\u3079\u3089\u308C\u308B" : "\u6BD4\u3079\u3089\u308C\u306A\u3044",
      reasons: reasons2,
      warnings: [...left.warnings, ...right.warnings],
      formulas: [...left.formulas, ...right.formulas, ...difference2 === null ? [] : [`${right.difference} \u2212 (${left.difference}) = ${difference2} ${left.difference_unit}`]],
      axis: null,
      evidence: uniqueEvidence([...left.evidence, ...right.evidence])
    };
  }
  const refs = [query.left, ...query.right ? [query.right] : []];
  for (const ref2 of refs) {
    for (const y of [ref2.year, ref2.denominator?.year]) {
      if (y !== void 0 && (!Number.isInteger(y) || y < 1e3 || y > 9999)) throw new Error("\u5E74\u306F4\u6841\u306E\u6574\u6570");
    }
  }
  const values = refs.map((ref2) => measure(ds, ref2));
  const reasons = values.flatMap((v) => v.reasons);
  const warnings = [];
  if (query.type !== "share" && !query.right) reasons.push(reason("missing_right", "\u6BD4\u8F03\u5148\u3092\u6307\u5B9A\u3057\u3066\u304F\u3060\u3055\u3044\u3002"));
  const isShare = values[0].denominator !== null;
  if (query.type === "share" && values.some((v) => !v.denominator) || query.type === "count" && values.some((v) => v.denominator)) {
    reasons.push(reason("query_kind_mismatch", "\u5272\u5408\u306B\u306F\u5206\u6BCD\u304C\u5FC5\u8981\u3067\u3059\u3002\u4EBA\u6570\u3069\u3046\u3057\u306E\u6BD4\u8F03\u306B\u306F\u5206\u6BCD\u3092\u6307\u5B9A\u3057\u307E\u305B\u3093\u3002"));
  }
  const a = values[0];
  const b = values[1];
  let duration_years = null;
  if (b) {
    if (refs[0].item_code !== refs[1].item_code) reasons.push(reason("population_mismatch", "\u6BD4\u3079\u308B\u9805\u76EE\u306E\u5BFE\u8C61\u96C6\u56E3\u304C\u9055\u3044\u307E\u3059\u3002\u540C\u3058\u9805\u76EE\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002"));
    if (a.unit !== b.unit) reasons.push(reason("unit_mismatch", "\u6BD4\u3079\u308B\u5024\u306E\u5358\u4F4D\u304C\u9055\u3044\u307E\u3059\u3002"));
    if (refs[0].denominator?.item_code !== refs[1].denominator?.item_code) reasons.push(reason("denominator_mismatch", "\u5272\u5408\u306E\u5206\u6BCD\u306E\u5B9A\u7FA9\u304C\u9055\u3044\u307E\u3059\u3002"));
    const ay = a.numerator.evidence.year;
    const by = b.numerator.evidence.year;
    if (query.type === "time") {
      if (refs[0].area_code !== refs[1].area_code) reasons.push(reason("area_mismatch", "\u6642\u70B9\u306E\u5DEE\u306B\u306F\u540C\u3058\u5730\u57DF\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002"));
      if (ay !== null && by !== null) {
        duration_years = by - ay;
        if (duration_years <= 0) reasons.push(reason("invalid_period", "\u7D42\u4E86\u5E74\u306F\u958B\u59CB\u5E74\u3088\u308A\u5F8C\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002"));
      }
      if (refs[0].item_code === "E2501" && ay !== null && by !== null && ay < 2016 && by >= 2016) {
        warnings.push(reason("school_scope", "2016\u5E74\u5EA6\u4EE5\u964D\u306E\u7FA9\u52D9\u6559\u80B2\u5B66\u6821\u306F\u5C0F\u5B66\u6821\u3068\u5225\u67A0\u3067\u3059\u3002\u5C0F\u5B66\u6821\u5150\u7AE5\u6570\u306E\u5DEE\u3092\u3001\u5730\u57DF\u306E\u5B50\u3069\u3082\u5168\u4F53\u306E\u6E1B\u5C11\u3068\u306F\u89E3\u91C8\u3067\u304D\u307E\u305B\u3093\u3002"));
      }
    } else if (ay !== by) {
      reasons.push(reason("year_mismatch", "\u540C\u6642\u70B9\u306E\u6BD4\u8F03\u306A\u306E\u306B\u89B3\u6E2C\u5E74\u304C\u9055\u3044\u307E\u3059\u3002\u5E74\u6B21\u5909\u5316\u306B\u306F type: time \u3092\u4F7F\u3063\u3066\u304F\u3060\u3055\u3044\u3002"));
    }
  }
  const comparable = reasons.length === 0;
  const difference = comparable && a.value !== null && b?.value != null ? finite(b.value - a.value) : null;
  const percent_change = !isShare && difference !== null && a.value !== null && a.value > 0 ? finite(difference / a.value * 100) : null;
  if (!isShare && difference !== null && a.value === 0) warnings.push(reason("zero_baseline", "\u958B\u59CB\u5024\u304C0\u306A\u306E\u3067\u5897\u6E1B\u7387(%)\u306F\u5B9A\u7FA9\u3067\u304D\u307E\u305B\u3093\u3002\u5DEE\u306F\u8A08\u7B97\u3067\u304D\u307E\u3059\u3002"));
  const point_difference = isShare ? difference : null;
  const formulas = values.map((v) => `${v.comparable ? "" : "\u89E3\u91C8\u4E0D\u53EF\u306E\u7B97\u8853\u5024: "}${v.formula}`);
  if (difference !== null) formulas.push(`${b.value} \u2212 ${a.value} = ${difference} ${isShare ? "\u30DD\u30A4\u30F3\u30C8" : a.unit}`);
  if (percent_change !== null) formulas.push(`(${b.value} \u2212 ${a.value}) \xF7 ${a.value} \xD7 100 = ${percent_change} %`);
  if (duration_years !== null) formulas.push(`${b.numerator.evidence.year} \u2212 ${a.numerator.evidence.year} = ${duration_years} \u5E74\u9593\uFF08\u4E21\u7AEF\u306E\u5DEE\uFF09`);
  const axis = query.axis_lower === void 0 ? null : axisView(values, query.axis_lower);
  const serializedQuery = JSON.parse(JSON.stringify(query));
  return {
    query: serializedQuery,
    values,
    difference,
    difference_unit: a.unit === "%" ? "\u30DD\u30A4\u30F3\u30C8" : a.unit,
    percent_change,
    point_difference,
    duration_years,
    periods: [],
    comparable,
    verdict: comparable ? "\u6BD4\u3079\u3089\u308C\u308B" : "\u6BD4\u3079\u3089\u308C\u306A\u3044",
    reasons,
    warnings,
    formulas: [...formulas, ...axis?.formulas ?? []],
    axis,
    evidence: uniqueEvidence(values.flatMap((v) => [v.numerator.evidence, ...v.denominator ? [v.denominator.evidence] : []]))
  };
}

// packages/stat-core/src/challenges.ts
var ref = (area_code, item_code, year, share = false) => ({
  area_code,
  item_code,
  ...year === void 0 ? {} : { year },
  ...share ? { denominator: { item_code: "A1101" } } : {}
});
var titles = {
  Q1: "\u4EBA\u6570\u3068\u5272\u5408\u2460",
  Q2: "\u4EBA\u6570\u3068\u5272\u5408\u2461",
  Q3: "\u76EE\u76DB\u308A\u2460",
  Q4: "\u76EE\u76DB\u308A\u2461",
  Q5: "\u5E74\u2460",
  Q6: "\u5E74\u2461"
};
function getChallenge(id, ds, area) {
  if (!Object.hasOwn(titles, id)) throw new Error("\u8AB2\u984CID\u306FQ1\u301CQ6");
  const requiredKind = id === "Q1" || id === "Q5" ? "A" : "B";
  const challenge = {
    id,
    dataset_version: ds.dataset_version,
    title: titles[id],
    prompt: "",
    available: false,
    reasons: [],
    queries: [],
    results: [],
    evidence: [],
    expected_conclusion: null
  };
  if (ds.kind !== requiredKind) {
    challenge.reasons.push({ code: "dataset_kind", message: `${id}\u306B\u306FSSDSE-${requiredKind}\u304C\u5FC5\u8981\u3067\u3059\u3002` });
    return challenge;
  }
  const first = Array.isArray(area) ? area[0] : area;
  let queries;
  if (id === "Q1") {
    const a2 = first ?? "R01100";
    const b2 = Array.isArray(area) ? area[1] : "R01224";
    queries = [
      { type: "count", left: ref(a2, "A1301", 2020), right: ref(b2, "A1301", 2020) },
      { type: "share", left: ref(a2, "A1301", 2020, true), right: ref(b2, "A1301", 2020, true) }
    ];
    challenge.prompt = `${a2}\u3068${b2}\u306E15\u6B73\u672A\u6E80\u4EBA\u53E3\u3092\u3001\u4EBA\u6570\u3068\u7DCF\u4EBA\u53E3\u306B\u5360\u3081\u308B\u5272\u5408\u3067\u6BD4\u3079\u3088\u3046\u3002`;
  } else if (id === "Q2") {
    const a2 = first ?? "R13000";
    queries = [
      { type: "time", left: ref(a2, "A1301", 2012), right: ref(a2, "A1301", 2023) },
      { type: "time", left: ref(a2, "A1301", 2012, true), right: ref(a2, "A1301", 2023, true) }
    ];
    challenge.prompt = `${a2}\u306E2012\u5E74\u304B\u30892023\u5E74\u3067\u300115\u6B73\u672A\u6E80\u4EBA\u53E3\u306E\u4EBA\u6570\u3068\u5272\u5408\u306F\u540C\u3058\u5411\u304D\u306B\u5909\u308F\u3063\u305F\uFF1F`;
  } else if (id === "Q3" || id === "Q4") {
    const a2 = first ?? "R01000";
    const item = id === "Q3" ? "A1101" : "E2501";
    const lower = id === "Q3" ? 5e6 : 2e5;
    queries = [{ type: "time", left: ref(a2, item, 2022), right: ref(a2, item, 2023), axis_lower: lower }];
    challenge.prompt = `${a2}\u306E${item}\u30922022\u5E74\u6B21\u304B\u30892023\u5E74\u6B21\u3067\u6BD4\u3079\u3088\u3046\u3002\u8EF8\u3092${lower}\u304B\u3089\u59CB\u3081\u308B\u3068\u898B\u3048\u308B\u9577\u3055\u306E\u5897\u6E1B\u7387\u306F\u3069\u3046\u5909\u308F\u308B\uFF1F`;
  } else if (id === "Q5") {
    const a2 = first ?? "R01100";
    queries = [{ type: "share", left: { ...ref(a2, "E2501", 2024), denominator: { item_code: "A1101", year: 2020 } } }];
    challenge.prompt = `${a2}\u306E2024\u5E74\u5EA6\u306E\u5C0F\u5B66\u6821\u5150\u7AE5\u6570\xF72020\u5E74\u306E\u7DCF\u4EBA\u53E3\u3092\u3001\u540C\u3058\u5E74\u306E\u4F4F\u6C11\u306E\u69CB\u6210\u5272\u5408\u3068\u8AAC\u660E\u3057\u3066\u3088\u3044\uFF1F`;
  } else {
    const a2 = first ?? "R01000";
    queries = [{
      type: "period",
      left: { start: ref(a2, "E2501", 2012), end: ref(a2, "E2501", 2023) },
      right: { start: ref(a2, "E2501", 2022), end: ref(a2, "E2501", 2023) }
    }];
    challenge.prompt = `${a2}\u306E\u5C0F\u5B66\u6821\u5150\u7AE5\u6570\u306E2012\u301C2023\u5E74\u5EA6\u30682022\u301C2023\u5E74\u5EA6\u306E\u6E1B\u308A\u65B9\u3092\u8ABF\u3079\u3088\u3046\u3002\u4F55\u5E74\u9593\u306E\u5909\u5316\uFF1F`;
  }
  challenge.queries = queries;
  challenge.results = queries.map((q) => compareValues(ds, q));
  challenge.evidence = uniqueEvidence(challenge.results.flatMap((r) => r.evidence));
  const [a, b] = challenge.results;
  let condition = false;
  let conclusion = "";
  let conditionText = "";
  if (id === "Q1") {
    condition = a.comparable && b.comparable && a.difference !== null && b.point_difference !== null && a.difference * b.point_difference < 0;
    const codes = a.values.map((v) => v.numerator.evidence.area_code);
    conclusion = `\u4EBA\u6570\u306F${codes[a.difference < 0 ? 0 : 1]}\u3001\u5272\u5408\u306F${codes[b.point_difference < 0 ? 0 : 1]}\u304C\u4E0A\u3002\u5206\u6BCD\u306E\u7DCF\u4EBA\u53E3\u304C\u9055\u3046\u3002`;
    conditionText = "\u4EBA\u6570\u3068\u5272\u5408\u306E\u9806\u4F4D\u304C\u9006\u8EE2\u3059\u308B\u3001\u540C\u5E74\u306E2\u5730\u57DF\u304C\u5FC5\u8981\u3067\u3059\uFF08\u540C\u9806\u4F4D\u306F\u4E0D\u53EF\uFF09\u3002";
  } else if (id === "Q2") {
    condition = a.comparable && b.comparable && a.difference > 0 && b.point_difference < 0;
    conclusion = "15\u6B73\u672A\u6E80\u4EBA\u53E3\u306E\u4EBA\u6570\u306F\u5897\u3048\u305F\u304C\u3001\u7DCF\u4EBA\u53E3\u306B\u5360\u3081\u308B\u5272\u5408\u306F\u4E0B\u304C\u3063\u305F\u3002\u4EBA\u6570\u306E\u5897\u6E1B\u7387\u306F%\u3001\u5272\u5408\u306E\u5DEE\u306F\u30DD\u30A4\u30F3\u30C8\u3002";
    conditionText = "2012\u5E74\u304B\u30892023\u5E74\u3067\u3001\u4EBA\u6570\u304C\u5897\u3048\u3001\u5272\u5408\u304C\u4E0B\u304C\u308B\u5730\u57DF\u304C\u5FC5\u8981\u3067\u3059\u3002";
  } else if (id === "Q3" || id === "Q4") {
    condition = a.comparable && a.difference < 0 && a.axis?.valid === true && a.percent_change !== null && a.axis.percent_change !== null && Math.abs(a.axis.percent_change) > Math.abs(a.percent_change);
    conclusion = "\u8EF8\u306E\u4E0B\u9650\u3092\u4E0A\u3052\u308B\u3068\u3001\u898B\u3048\u308B\u9577\u3055\u306E\u6E1B\u5C11\u7387\u306F\u5927\u304D\u304F\u306A\u308B\u3002\u4EBA\u6570\u306E\u5897\u6E1B\u7387\u3068\u306F\u5225\u306E\u5024\u3002";
    conditionText = "\u6307\u5B9A\u3057\u305F\u8EF8\u306E\u4E0B\u9650\u3088\u308A\u4E21\u5E74\u306E\u5024\u304C\u5927\u304D\u304F\u3001\u5B9F\u6570\u306F\u6E1B\u5C11\u3057\u3001\u898B\u3048\u308B\u6E1B\u5C11\u7387\u304C\u5927\u304D\u304F\u306A\u308B\u5730\u57DF\u304C\u5FC5\u8981\u3067\u3059\u3002";
  } else if (id === "Q5") {
    const v = a.values[0];
    condition = v.numerator.status === "ok" && v.denominator?.status === "ok" && v.denominator.value > 0 && v.numerator.evidence.year - v.denominator.evidence.year === 4 && a.reasons.some((r) => r.code === "year_mismatch") && a.reasons.some((r) => r.code === "population_mismatch");
    conclusion = "\u6BD4\u3079\u3089\u308C\u306A\u3044\u3002\u5E74\u304C4\u5E74\u9055\u3044\u3001\u5B66\u6821\u306E\u5150\u7AE5\u6570\u3068\u5730\u57DF\u306E\u4EBA\u53E3\u3067\u306F\u96C6\u56E3\u3082\u9055\u3046\u3002\u8A08\u7B97\u3067\u304D\u3066\u3082\u540C\u5E74\u306E\u69CB\u6210\u5272\u5408\u3068\u306F\u8A00\u3048\u306A\u3044\u3002";
    conditionText = "4\u5E74\u9055\u3044\u306E\u4EBA\u53E3\u3068\u5150\u7AE5\u6570\u304C\u5B58\u5728\u3057\u3001\u4EBA\u53E3\u304C0\u3088\u308A\u5927\u304D\u3044\u5730\u57DF\u304C\u5FC5\u8981\u3067\u3059\u3002";
  } else {
    const [long, short] = a.periods;
    condition = !!long?.comparable && !!short?.comparable && long.duration_years === 11 && short.duration_years === 1 && long.difference < short.difference && short.difference < 0;
    conclusion = "2012\u301C2023\u5E74\u5EA6\u306F11\u5E74\u9593\u30012022\u301C2023\u5E74\u5EA6\u306F1\u5E74\u9593\u3002\u671F\u9593\u5168\u4F53\u306E\u6E1B\u5C11\u7387\u30921\u5E74\u9593\u306E\u6E1B\u5C11\u7387\u3068\u3057\u3066\u8AAC\u660E\u3067\u304D\u306A\u3044\u3002";
    conditionText = "2012\u30FB2022\u30FB2023\u5E74\u5EA6\u304C\u305D\u308D\u3044\u300111\u5E74\u9593\u306E\u6E1B\u5C11\u6570\u304C\u76F4\u8FD11\u5E74\u9593\u3088\u308A\u5927\u304D\u3044\u5730\u57DF\u304C\u5FC5\u8981\u3067\u3059\u3002";
  }
  challenge.available = condition;
  challenge.expected_conclusion = condition ? conclusion : null;
  if (!condition) challenge.reasons = [
    { code: "condition_not_met", message: conditionText },
    ...challenge.results.flatMap((r) => r.reasons)
  ];
  return challenge;
}

// packages/stat-core/src/card.ts
var escape = (text) => text.replace(/([\\`*_{}\[\]()#+.!|<>])/g, "\\$1").replace(/\r?\n/g, "  \n");
function makeEvidenceCard(challenge, choices, result) {
  if (!challenge.available) throw new Error("\u51FA\u984C\u6761\u4EF6\u3092\u6E80\u305F\u3055\u306A\u3044\u8AB2\u984C\u306E\u30AB\u30FC\u30C9\u306F\u4F5C\u308C\u307E\u305B\u3093\u3002");
  if (typeof choices.conclusion !== "string" || !choices.conclusion.trim()) throw new Error("\u5B50\u3069\u3082\u306E\u9078\u3093\u3060\u7D50\u8AD6\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  const results = Array.isArray(result) ? result : [result];
  if (results.length === 0 || results.some((r) => r.evidence.length === 0 || r.evidence.some((e) => e.dataset_version !== challenge.dataset_version))) {
    throw new Error("\u8AB2\u984C\u3068\u540C\u3058\u30C7\u30FC\u30BF\u7248\u306E\u8A08\u7B97\u7D50\u679C\u3092\u6E21\u3057\u3066\u304F\u3060\u3055\u3044\u3002");
  }
  const evidence = uniqueEvidence(results.flatMap((r) => r.evidence));
  const years = [...new Set(evidence.flatMap((e) => e.year === null ? [] : [e.year]))].sort((a, b) => a - b);
  const sources = [...new Set(evidence.map((e) => `\u51FA\u5178\uFF1A\u72EC\u7ACB\u884C\u653F\u6CD5\u4EBA\u7D71\u8A08\u30BB\u30F3\u30BF\u30FC ${e.dataset_version}\uFF08${e.source_url}\uFF09\u3002\u5143\u7D71\u8A08\uFF1A${e.original_source}\u3002\u89E3\u8AAC\uFF1A${e.definition_source}`))];
  const processing = "SSDSE\u3092\u3082\u3068\u306B\u300C\u307E\u3061\u306E\u30C7\u30FC\u30BF\u63A2\u5075\u300D\u304C\u5272\u5408\u30FB\u5DEE\u30FB\u5897\u6E1B\u7387\u30FB\u8EF8\u306E\u898B\u3048\u308B\u9577\u3055\u3092\u8A08\u7B97\u3057\u3066\u52A0\u5DE5\u3002\u7D71\u8A08\u30BB\u30F3\u30BF\u30FC\u306E\u516C\u5F0F\u6559\u6750\u3067\u306F\u3042\u308A\u307E\u305B\u3093\u3002";
  const json = JSON.parse(JSON.stringify({
    schema_version: "1.0",
    challenge: { id: challenge.id, title: challenge.title, prompt: challenge.prompt },
    choices,
    results,
    evidence,
    years,
    formulas: results.flatMap((r) => r.formulas),
    sources,
    processing,
    official: false
  }));
  const lines = [
    `# \u8ABF\u67FB\u30AB\u30FC\u30C9 ${challenge.id}\uFF1A${escape(challenge.title)}`,
    "",
    escape(challenge.prompt),
    "",
    "## \u5B50\u3069\u3082\u306E\u9078\u3093\u3060\u7D50\u8AD6",
    "",
    escape(choices.conclusion),
    ...choices.explanation ? ["", escape(choices.explanation)] : [],
    "",
    "## \u5024\u30FB\u5F0F\u30FB\u5E74\u30FB\u5143\u306E\u884C",
    ""
  ];
  for (const [i, r] of results.entries()) {
    lines.push(`### \u8A08\u7B97 ${i + 1}\uFF1A${r.verdict}`, "");
    for (const v of r.values) {
      for (const o of [v.numerator, ...v.denominator ? [v.denominator] : []]) {
        const e = o.evidence;
        lines.push(`- ${escape(e.dataset_version)} / ${e.area_code} / ${e.item_code} ${escape(o.name ?? "\u672A\u78BA\u8A8D")}\uFF1A${o.value ?? "\u6B20\u3051"} ${e.unit ?? "\u5358\u4F4D\u672A\u78BA\u8A8D"} / ${e.year ?? "\u672A\u78BA\u8A8D"}${e.year_label} / CSV ${e.source_row ?? "\u8A72\u5F53\u306A\u3057"}\u884C`);
      }
    }
    lines.push(
      "",
      ...r.formulas.map((f) => `- ${escape(f)}`),
      "",
      ...r.reasons.map((x) => `- \u6BD4\u3079\u3089\u308C\u306A\u3044\u7406\u7531\uFF1A${escape(x.message)}`),
      ...r.warnings.map((x) => `- \u7559\u610F\u70B9\uFF1A${escape(x.message)}`)
    );
    if (r.axis) lines.push("", escape(r.axis.note), ...r.axis.reasons.map((x) => escape(x.message)));
    for (const p of r.periods) lines.push("", `\u671F\u9593\uFF1A${p.duration_years}\u5E74\u9593 / ${p.verdict} / \u5897\u6E1B\u7387 ${p.percent_change ?? "\u8A08\u7B97\u4E0D\u53EF"} %`);
    lines.push("");
  }
  lines.push("## \u51FA\u5178\u3068\u52A0\u5DE5", "", ...uniqueEvidence(evidence).map((e) => `- \u51FA\u5178\uFF1A[\u72EC\u7ACB\u884C\u653F\u6CD5\u4EBA\u7D71\u8A08\u30BB\u30F3\u30BF\u30FC ${escape(e.dataset_version)}](${e.source_url}) / [\u89E3\u8AAC](${e.definition_source}) / \u5143\u7D71\u8A08\uFF1A${escape(e.original_source)}`).filter((line, i, all) => all.indexOf(line) === i), "", processing, "");
  return { json, markdown: lines.join("\n") };
}

// app/lesson.mjs
var topics = [
  { id: "ratio", label: "\u4EBA\u6570\u3068\u5272\u5408", number: 1, questions: ["Q1", "Q2"] },
  { id: "axis", label: "\u30B0\u30E9\u30D5\u306E\u76EE\u76DB\u308A", number: 2, questions: ["Q3", "Q4"] },
  { id: "years", label: "\u5E74\u3092\u305D\u308D\u3048\u308B", number: 3, questions: ["Q5", "Q6"] }
];
var questions = {
  Q1: {
    kind: "A",
    title: "\u672D\u5E4C\u5E02\u3068\u5343\u6B73\u5E02\u306E\u5B50\u3069\u3082",
    hypothesis: "\u5B50\u3069\u3082\u304C\u591A\u3044\u307E\u3061\u306F\u3001\u5272\u5408\u3082\u9AD8\u3044\uFF1F",
    context: "\u5317\u6D77\u9053 \u672D\u5E4C\u5E02\u30FB\u5343\u6B73\u5E02 / 2020\u5E74 / 15\u6B73\u672A\u6E80\u4EBA\u53E3",
    control: "\u898B\u65B9",
    options: ["\u4EBA\u6570", "\u5272\u5408"],
    key: "view",
    labels: ["\u672D\u5E4C\u5E02", "\u5343\u6B73\u5E02"],
    hint: "\u300C\u5272\u5408\u300D\u306B\u5207\u308A\u66FF\u3048\u3066\u3001\u68D2\u306E\u9AD8\u3055\u3068\u5272\u308A\u7B97\u306B\u4F7F\u3063\u305F\u7DCF\u4EBA\u53E3\u3092\u898B\u3066\u307F\u3088\u3046\u3002"
  },
  Q2: {
    kind: "B",
    title: "\u6771\u4EAC\u90FD\u306E\u5B50\u3069\u3082\u306E\u5909\u5316",
    hypothesis: "\u5B50\u3069\u3082\u306E\u4EBA\u6570\u304C\u5897\u3048\u305F\u3089\u3001\u5272\u5408\u3082\u4E0A\u304C\u308B\uFF1F",
    context: "\u6771\u4EAC\u90FD / 2012\u5E74\u30682023\u5E74 / 15\u6B73\u672A\u6E80\u4EBA\u53E3",
    control: "\u898B\u65B9",
    options: ["\u4EBA\u6570", "\u5272\u5408"],
    key: "view",
    labels: ["2012\u5E74", "2023\u5E74"],
    hint: "\u4EBA\u6570\u3068\u5272\u5408\u306F\u3001\u540C\u3058\u5411\u304D\u306B\u5909\u308F\u3063\u305F\u304B\u306A\uFF1F"
  },
  Q3: {
    kind: "B",
    title: "\u5317\u6D77\u9053\u306E\u4EBA\u53E3\u3068\u68D2\u306E\u9577\u3055",
    hypothesis: "\u68D2\u304C\u3050\u3063\u3068\u77ED\u304F\u898B\u3048\u305F\u3089\u3001\u4EBA\u53E3\u3082\u5927\u304D\u304F\u6E1B\u3063\u305F\uFF1F",
    context: "\u5317\u6D77\u9053 / 2022\u5E74\u30682023\u5E74 / \u7DCF\u4EBA\u53E3",
    control: "\u76EE\u76DB\u308A\u306E\u59CB\u307E\u308A",
    options: ["0\u4EBA\u304B\u3089", "500\u4E07\u4EBA\u304B\u3089"],
    key: "axis",
    labels: ["2022\u5E74", "2023\u5E74"],
    hint: "\u76EE\u76DB\u308A\u306E\u59CB\u307E\u308A\u3092\u52D5\u304B\u3057\u3066\u3001\u4EBA\u6570\u3068\u898B\u3048\u308B\u68D2\u306E\u9577\u3055\u3092\u898B\u6BD4\u3079\u3088\u3046\u3002"
  },
  Q4: {
    kind: "B",
    title: "\u5317\u6D77\u9053\u306E\u5C0F\u5B66\u6821\u5150\u7AE5\u6570",
    hypothesis: "\u77ED\u304F\u898B\u3048\u308B\u68D2\u304B\u3089\u3001\u4F55\u4EBA\u6E1B\u3063\u305F\u304B\u5206\u304B\u308B\uFF1F",
    context: "\u5317\u6D77\u9053 / 2022\u5E74\u5EA6\u30682023\u5E74\u5EA6 / \u5C0F\u5B66\u6821\u5150\u7AE5\u6570",
    control: "\u76EE\u76DB\u308A\u306E\u59CB\u307E\u308A",
    options: ["0\u4EBA\u304B\u3089", "20\u4E07\u4EBA\u304B\u3089"],
    key: "axis",
    labels: ["2022\u5E74\u5EA6", "2023\u5E74\u5EA6"],
    hint: "\u5143\u306E\u4EBA\u6570\u3068\u3001\u76EE\u76DB\u308A\u3092\u9014\u4E2D\u304B\u3089\u59CB\u3081\u305F\u3068\u304D\u306E\u68D2\u306E\u9577\u3055\u3092\u898B\u6BD4\u3079\u3088\u3046\u3002"
  },
  Q5: {
    kind: "A",
    title: "\u672D\u5E4C\u5E02\u306E\u5150\u7AE5\u6570\u3068\u7DCF\u4EBA\u53E3",
    tabLabel: "\u672D\u5E4C\u306E\u5150\u7AE5\u6570\u3068\u4EBA\u53E3",
    hypothesis: "\u5C0F\u5B66\u6821\u306E\u5150\u7AE5\u6570\u3092\u4F4F\u6C11\u5168\u54E1\u306E\u6570\u3067\u5272\u308B\u3068\u3001\u5B50\u3069\u3082\u306E\u5272\u5408\u304C\u5206\u304B\u308B\uFF1F",
    context: "\u5317\u6D77\u9053 \u672D\u5E4C\u5E02 / \u5C0F\u5B66\u6821\u5150\u7AE5\u6570\u30FB\u7DCF\u4EBA\u53E3\u30FB15\u6B73\u672A\u6E80\u4EBA\u53E3",
    control: "\u5E74\u3068\u9805\u76EE",
    options: ["\u5150\u7AE5\u6570\u3092\u4F7F\u3046", "\u540C\u3058\u5E74\u306E15\u6B73\u672A\u6E80"],
    key: "year",
    hint: "\u5143\u8868\u3067\u5E74\u3068\u96C6\u8A08\u306E\u5BFE\u8C61\u3092\u78BA\u304B\u3081\u3088\u3046\u3002\u305D\u308D\u3048\u308B\u3068\u304D\u306B\u3001\u3069\u306E\u9805\u76EE\u3092\u9078\u3073\u76F4\u3057\u305F\u304B\u306A\uFF1F"
  },
  Q6: {
    kind: "B",
    title: "\u5317\u6D77\u9053\u306E\u5150\u7AE5\u6570\u3092\u6BD4\u3079\u308B\u671F\u9593",
    tabLabel: "\u5317\u6D77\u9053\u306E\u5150\u7AE5\u6570\u306E\u671F\u9593",
    hypothesis: "\u6E1B\u3063\u305F\u4EBA\u6570\u304C\u591A\u3044\u307B\u3046\u304C\u30011\u5E74\u3042\u305F\u308A\u306E\u6E1B\u308A\u65B9\u3082\u5927\u304D\u3044\uFF1F",
    context: "\u5317\u6D77\u9053 / 2012\u301C2023\u5E74\u5EA6 / \u5C0F\u5B66\u6821\u5150\u7AE5\u6570",
    control: "\u671F\u9593\u306E\u9577\u3055",
    options: ["11\u5E74\u9593\u30681\u5E74\u9593", "1\u5E74\u9593\u3069\u3046\u3057"],
    key: "year",
    hint: "\u4E21\u7AEF\u306E\u5E74\u3092\u5F15\u3044\u3066\u3001\u4F55\u5E74\u9593\u306E\u5909\u5316\u304B\u78BA\u304B\u3081\u3088\u3046\u3002"
  }
};
var answers = {
  correct: "\u554F\u3044\u306E\u3068\u304A\u308A\u3060\u3063\u305F",
  revise: "\u6700\u521D\u306E\u8003\u3048\u3092\u8A00\u3044\u76F4\u3059",
  incomparable: "\u3053\u306E\u6BD4\u3079\u65B9\u306F\u3067\u304D\u306A\u3044"
};
var selectionsByControl = {
  view: ["count", "share"],
  axis: ["zero", "cropped"],
  year: ["original", "aligned"]
};
var assumptions = [
  "\u69CB\u6210\u5272\u5408\u306F\u540C\u3058\u5730\u57DF\u30FB\u5E74\u306E15\u6B73\u672A\u6E80\u4EBA\u53E3 \xF7 \u7DCF\u4EBA\u53E3 \xD7 100\u3002",
  "\u4EBA\u6570\u306E\u5897\u6E1B\u7387\u306F\u958B\u59CB\u5024\u306B\u5BFE\u3059\u308B\u5909\u5316\u3002\u5272\u5408\u3069\u3046\u3057\u306E\u5DEE\u306F\u30DD\u30A4\u30F3\u30C8\u3002",
  "\u898B\u3048\u308B\u68D2\u306E\u9577\u3055\u306F\u5024\u304B\u3089\u76EE\u76DB\u308A\u306E\u4E0B\u9650\u3092\u5F15\u304F\u3002\u4E0B\u9650\u306F\u6559\u6750\u306E\u8A2D\u5B9A\u3002",
  "\u671F\u9593\u306E\u9577\u3055\u306F\u7D42\u4E86\u5E74 \u2212 \u958B\u59CB\u5E74\u3002\u671F\u9593\u3069\u3046\u3057\u306F\u7B49\u3057\u3044\u9577\u3055\u3067\u6BD4\u8F03\u3059\u308B\u3002",
  "\u6B20\u3051\u306F0\u306B\u7F6E\u304D\u63DB\u3048\u305A\u3001\u5E74\u3084\u5BFE\u8C61\u96C6\u56E3\u304C\u7570\u306A\u308B\u5834\u5408\u306F\u6BD4\u8F03\u3092\u6B62\u3081\u308B\u3002"
];
function lessonQueries(id, dataset) {
  const { available, queries } = getChallenge(id, dataset);
  if (!available) throw new Error(`${id} \u306E\u51FA\u984C\u6761\u4EF6\u3092\u6E80\u305F\u3057\u3066\u3044\u307E\u305B\u3093\u3002`);
  if (id === "Q1" || id === "Q2") return queries;
  const [base] = queries;
  if (id === "Q3" || id === "Q4") return [{ ...base, axis_lower: 0 }, base];
  if (id === "Q5") {
    return [base, {
      ...base,
      left: { ...base.left, item_code: "A1301", year: base.left.denominator.year }
    }];
  }
  return [base, { ...base, left: { ...base.left, end: { ...base.left.end, year: base.left.start.year + 1 } } }];
}
function getDataset(snapshot, id) {
  if (!Object.hasOwn(questions, id)) throw new Error("\u984C\u306EID\u306FQ1\u301CQ6\u3067\u3059\u3002");
  return snapshot.datasets[questions[id].kind];
}
function evidenceId(e) {
  return [e.dataset_version, e.area_code, e.item_code, e.year, e.source_row].join(":");
}
function envelope(snapshot, ids, conditions, evidence, data) {
  const kinds = new Set(ids.map((id) => questions[id].kind));
  return {
    schema_version: "1.0",
    data_version: snapshot.data_version.filter((version) => kinds.has(version.kind)),
    sources: {
      publisher: "\u72EC\u7ACB\u884C\u653F\u6CD5\u4EBA\u7D71\u8A08\u30BB\u30F3\u30BF\u30FC",
      catalog_url: "https://www.nstac.go.jp/use/literacy/ssdse/",
      policy_url: "https://www.nstac.go.jp/info/site-policy/",
      processing: "SSDSE-A/B-2026\u3092\u52A0\u5DE5\u3057\u3066\u3001\u307E\u3061\u306E\u30C7\u30FC\u30BF\u63A2\u5075\u304C\u4F5C\u6210\u3002",
      csv_urls: snapshot.data_version.filter((version) => kinds.has(version.kind)).map((version) => version.url)
    },
    conditions,
    evidence_ids: [...new Set(evidence.map(evidenceId))],
    ...data
  };
}
function compare(snapshot, id, selections = {}) {
  const dataset = getDataset(snapshot, id);
  const question = questions[id];
  const changes = Object.entries(selections).filter(([, value]) => value !== void 0);
  if (changes.some(([key, value]) => key !== question.key || !selectionsByControl[key].includes(value))) {
    throw new Error(`\u3053\u306E\u984C\u3067\u306F ${question.key}\uFF08${selectionsByControl[question.key].join(" / ")}\uFF09\u3092\u6307\u5B9A\u3067\u304D\u307E\u3059\u3002`);
  }
  const selection = selections[question.key] ?? selectionsByControl[question.key][0];
  const query = lessonQueries(id, dataset)[selectionsByControl[question.key].indexOf(selection)];
  const result = compareValues(dataset, query);
  return envelope(snapshot, [id], { [question.key]: selection, query }, result.evidence, { id, result });
}
function variants(snapshot, id) {
  getDataset(snapshot, id);
  const { key } = questions[id];
  return selectionsByControl[key].map((value) => compare(snapshot, id, { [key]: value }));
}
function getObservations(snapshot, id) {
  const runs = variants(snapshot, id);
  const observations = /* @__PURE__ */ new Map();
  const uses = runs.map(({ conditions, result }) => ({
    conditions,
    values: result.values.map(({ numerator, denominator }) => {
      const track = (observation) => {
        const { evidence } = observation;
        const evidence_id = evidenceId(evidence);
        observations.set(evidence_id, {
          evidence_id,
          ...observation,
          region: areaName(snapshot, evidence)
        });
        return evidence_id;
      };
      return { numerator: track(numerator), denominator: denominator ? track(denominator) : null };
    })
  }));
  const all = [...observations.values()];
  return envelope(snapshot, [id], { variants: runs.map((r) => r.conditions) }, all.map((o) => o.evidence), {
    id,
    observations: all,
    uses
  });
}
function areaName(snapshot, evidence) {
  const row = snapshot.datasets[evidence.kind].rows.find((row2) => row2.area_code === evidence.area_code);
  return row?.municipality ?? row?.prefecture ?? evidence.area_code;
}
function listChallenges(snapshot) {
  const ids = Object.keys(questions);
  const evidence = ids.flatMap((id) => variants(snapshot, id).flatMap((run) => run.result.evidence));
  return envelope(snapshot, ids, { assumptions }, evidence, {
    answers,
    topics: topics.map((topic) => ({
      ...topic,
      questions: topic.questions.map((id) => {
        const { title, hypothesis, kind, key } = questions[id];
        const runs = variants(snapshot, id);
        const from = runs.flatMap((run) => run.result.evidence);
        return {
          id,
          title,
          hypothesis,
          kind,
          series: [...new Set(from.map((e) => e.item_code))],
          regions: [...new Map(from.map((e) => [e.area_code, { code: e.area_code, name: areaName(snapshot, e) }])).values()],
          years: [...new Set(from.map((e) => e.year))].sort((a, b) => a - b),
          options: runs.map(({ conditions }) => conditions[key]),
          control: key,
          observations: `./observations/${id}.json`,
          results: `./results/${id}.json`
        };
      })
    }))
  });
}
function allResults(snapshot, id) {
  const runs = variants(snapshot, id);
  return envelope(
    snapshot,
    [id],
    { variants: runs.map((run) => run.conditions) },
    runs.flatMap((run) => run.result.evidence),
    { id, variants: runs }
  );
}
function apiIndex(snapshot) {
  const catalog = listChallenges(snapshot);
  return {
    schema_version: catalog.schema_version,
    data_version: catalog.data_version,
    sources: catalog.sources,
    conditions: catalog.conditions,
    evidence_ids: catalog.evidence_ids,
    endpoints: {
      index: "./index.json",
      challenges: "./challenges.json",
      observations: Object.fromEntries(Object.keys(questions).map((id) => [id, `./observations/${id}.json`])),
      results: Object.fromEntries(Object.keys(questions).map((id) => [id, `./results/${id}.json`])),
      openapi: "../../openapi.json",
      llms: "../../llms.txt"
    }
  };
}
function makeCard(snapshot, id, answer, conclusion, selected = {}, checked = []) {
  const dataset = getDataset(snapshot, id);
  if (!Object.hasOwn(answers, answer)) throw new Error("\u7B54\u3048\u3092\u9078\u3093\u3067\u304F\u3060\u3055\u3044\u3002");
  if (typeof conclusion !== "string" || !conclusion.trim() || /[\r\n]/.test(conclusion.trim()) || conclusion.trim().length > 160) {
    throw new Error("\u7D50\u8AD6\u3092\u6539\u884C\u305B\u305A160\u6587\u5B57\u4EE5\u5185\u3067\u66F8\u3044\u3066\u304F\u3060\u3055\u3044\u3002");
  }
  const main = compare(snapshot, id, selected);
  const seen = /* @__PURE__ */ new Map([[JSON.stringify(main.conditions), main]]);
  for (const conditions of checked) {
    const run = compare(snapshot, id, conditions);
    seen.set(JSON.stringify(run.conditions), run);
  }
  const runs = [...seen.values()];
  const challenge = { ...getChallenge(id, dataset), title: questions[id].title, prompt: questions[id].hypothesis };
  const { json, markdown } = makeEvidenceCard(challenge, {
    conclusion: conclusion.trim(),
    explanation: answers[answer]
  }, runs.map((run) => run.result));
  return envelope(
    snapshot,
    [id],
    { selected: main.conditions, checked: runs.map((run) => run.conditions) },
    json.evidence,
    { id, card: { ...json, choices: { ...json.choices, answer } }, markdown }
  );
}
export {
  allResults,
  answers,
  apiIndex,
  areaName,
  assumptions,
  compare,
  evidenceId,
  getDataset,
  getObservations,
  lessonQueries,
  listChallenges,
  loadSSDSE,
  makeCard,
  questions,
  topics,
  variants
};
/*! Bundled license information:

papaparse/papaparse.min.js:
  (* @license
  Papa Parse
  v5.5.3
  https://github.com/mholt/PapaParse
  License: MIT
  *)
*/
