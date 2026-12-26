// Live multiplayer connection shared by the games (Supabase Realtime broadcast).
// new GameRoom(topic, { ready, msg, down }): ready() on every (re)connect, msg(data) for each
// message from another player, down() when the connection drops. It reconnects by itself.
(() => {
  'use strict';
  window.GameRoom = class {
    constructor(topic, { ready, msg, down }) { this.topic = 'realtime:' + topic; this.cb = { ready, msg, down }; this.ref = 0; this.fails = 0; this.dead = false; this.up = false; this.open(); }
    open() {
      if (this.dead) return;
      clearTimeout(this.retry); clearTimeout(this.joinT); clearTimeout(this.beatT);
      const url = window.SUDOKU_CONFIG.SUPABASE_URL.replace(/^http/, 'ws').replace(/\/+$/, '') + '/realtime/v1/websocket?vsn=1.0.0&apikey=' + encodeURIComponent(window.SUDOKU_CONFIG.SUPABASE_ANON_KEY);
      let ws; try { ws = new WebSocket(url); } catch { return this.lost(null); }
      this.ws = ws; this.waiting = this.joinRef = null;
      this.joinT = setTimeout(() => this.lost(ws), 25000);
      ws.onopen = () => { if (ws === this.ws) this.joinRef = this.raw(this.topic, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } }); };
      ws.onclose = ws.onerror = () => this.lost(ws);
      ws.onmessage = e => {
        if (ws !== this.ws) return;
        let m; try { m = JSON.parse(e.data); } catch { return; }
        if (m.topic === 'phoenix' && m.ref === this.waiting) { this.waiting = null; return; }
        if (m.topic !== this.topic) return;
        if (m.event === 'broadcast') { const p = m.payload && m.payload.payload; if (p && typeof p === 'object') this.cb.msg(p); }
        else if (m.event === 'phx_reply' && m.ref === this.joinRef) {
          if (m.payload.status !== 'ok') return this.lost(ws); // e.g. the server is still waking up
          clearTimeout(this.joinT); this.up = true; this.fails = 0; this.beat(); this.cb.ready();
        } else if (m.event === 'phx_error' || m.event === 'phx_close') this.lost(ws);
      };
    }
    raw(topic, event, payload) { const ref = String(++this.ref); try { this.ws.send(JSON.stringify({ topic, event, payload, ref, join_ref: this.joinRef || ref })); } catch {} return ref; }
    send(payload) { if (this.up && this.ws.readyState === 1) this.raw(this.topic, 'broadcast', { type: 'broadcast', event: 'm', payload }); }
    beat(wait = 20000, grace = 9000) {
      clearTimeout(this.beatT); const ws = this.ws;
      this.beatT = setTimeout(() => {
        this.waiting = this.raw('phoenix', 'heartbeat', {});
        this.beatT = setTimeout(() => this.waiting ? this.lost(ws) : this.beat(), grace);
      }, wait);
    }
    // Phones cut connections while the screen is off, so check straight away when it's back.
    nudge() { if (this.dead) return; if (this.up) this.beat(0, 2500); else { this.fails = 0; this.lost(this.ws, 0); } }
    lost(ws, delay) {
      if (this.dead || (ws && ws !== this.ws)) return;
      const was = this.up; this.up = false; const old = this.ws; this.ws = null;
      clearTimeout(this.joinT); clearTimeout(this.beatT); clearTimeout(this.retry);
      if (old) { old.onopen = old.onclose = old.onerror = old.onmessage = null; try { old.close(); } catch {} }
      this.retry = setTimeout(() => this.open(), delay ?? Math.min(5000, 700 * 2 ** this.fails++));
      if (was) this.cb.down();
    }
    close() {
      this.dead = true; this.up = false; [this.retry, this.joinT, this.beatT].forEach(clearTimeout);
      const ws = this.ws; if (ws) { ws.onclose = ws.onerror = ws.onmessage = ws.onopen = null; setTimeout(() => { try { ws.close(); } catch {} }, 300); }
    }
  };
})();
