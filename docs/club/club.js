/* CLUB SPACIA - the nightclub aboard the Eclipse (2026-12)
 * One page, scene by scene. Everything the visitor does is kept in this
 * browser only (localStorage) until they go back to the Deck.
 */
(() => {
'use strict';

// ================================================================
// settings
// ================================================================
const IMG = 'club/img/';
const BGM = 'club/bgm/';
const STATE_KEY = 'clubSpacia.state';
const LAST_TRACK_KEY = 'clubSpacia.lastTrack';   // kept even after "back to Deck": avoids the same song twice in a row
const BGM_XFADE = { Reception_BGM_1: 8, Roof_BGM_1: 8 };  // seconds the end and the start overlap when a song loops (default 4)
const SCENE_FADE = 2.5;    // seconds for a scene-to-scene BGM change
const ENDING_FADE = 6;     // the last BGM fade before the ending
const FALLBACK_BPM = 145;  // used when a mix has no kick data
const VIP_SALT = 'club-spacia-vip:';
// VIP names are never written here, only their hashes (scripts/club_vip_hash.py makes them)
const VIP_HASHES = new Set([
  "9c169aabdc5376f04cc95c78808b4ba95a5c1c871ad16e4d02ef13e37a9e4fe0",
  "e50ef49bdd9db0542ebed511026cfd08da769bce61b93b855782b700ab6c8bf3",
  "47ff1b33384e2762d6e3fde050349d4b7ed019352a4766b6b9697685a8c5d97a",
  "c08da0447f0b13d279390c04ce8ff92b61095f23c8a143c02b7e29b3d5b3c8e9",
  "f6149cca4fcb6f57bbf5e59b7a2c86078c708214a2659fda6e8fb38152c4c6d4",
  "d670ce92abfd58094ef8a0b75662e9e40b2e0ba312f7606b29fafa9afe30e88e",
  "14fe58769fb01b816edd82e99129b9e225857b3f6e9115cb8b44b96865f29a1b",
  "1c6a0f8ef1784576a7609d8e16722f68ef10ff327ce3f732cb7454c1618497db",
  "a9e73985bbb31cd3b374c043a19f82162e168db864e4b3ac768390d560f2b1c5",
  "ae88e4b9697dab2946ebb34c2cd489de213a27a026988bbcfe248e2a31a2afbc",
  "f17e2766044944a8d1cd6b8bece31acf0c9377efb3f11e5a6797b2a585a88967",
  "7be8f03878a4a3b25949c576e71ab036a33f7166fba9b64185d1b5d7ae5f869a",
  "b02cc89a19d167ed757ad21284816b17a5789c2844bd2512311ff2da957639e6",
  "1c96428505ff9dbb40961ff7fd04313ceac0ec65ffabdb64fff4c0b9599bd909",
  "11f6beb2f09c197b7a7cb95cc6a0a0cc1d10b987e406a3d5195d01ef317ad6af",
  "817c70860a54bb2fabf19015404f45840a12d6a24421f4756a25f133aaf28ed4",
  "fbaffe4c48074ca3af255febecf18978c8c7659dd827bbb3932689b34af6189a",
  "27a9e0a78f3e56dff3171890a6bfcd40f4ce28cc3cdd54a735867796c49b6d37",
  "63837f8d0bd2a1f0785334908926f03dff34ff253b5a25ccbb2b76e4febf62d1",
  "2614c7e25b472e19ba8798c6ac7d40c2d09c68aa271886e9286aa6972154946a",
  "1331d9694ee4ff40e7761502d9a3966003db7b41fe12f4ec50b5ea564bf5a887",
  "5604ab6898454a5809a17ae21cd947c6099bf1aba26644305826d8e40ec6fedc",
  "11fe3ecd89141ba99cdc72d9cf7ef3558a563132072ecc7006552b62992b1b28",
  "474c5893b39fe9ba53196b48cb47ace1d0b991d5963c1179f587c18540d3fb40",
  "6b0b3767b5080d430d7ee59fd3355da26c0154b630ba65741dfccad3c12a63a5",
  "6c8e319af91e5d269478c033fb7819a1ff18aa06cf1d787bd43579f668aa1936",
  "099ee708cea592a46642ac931331605131aa0544f4be266390fb9d7c4a7edfe1",
  "5e364327720ae83ae653318f102ab9d3597cadbb9641ce9514d8d264acb003f2",
  "cc680d833f97a218d0d0ec885d5c17c40cdeeac285e8efbae71030c5c982ad81",
  "b86fe04f506d2f6d67c751ae209fdfff70151801a5066dc3e3507fb51d28ec02",
  "f5568dd355dbc705aaac7f446038f6bfdadc7fffed5ae17e7934c55ce72ccad9",
  "e759984a36a514e74e0849478de01a41f61fe8865141547d66f75e7b4817a161",
  "bcd0e5502988745363cddd0e0628ef7b9702f8f35a9dd0b0f75fb4db438755c4",
  "61f35707cacd5179844a16abd7e2866a72ded3d2264721bae6c8d4a394200d7a",
  "c2809837bdb711f317c919428f34bca4d665647a18f49998835c8cf65ed7c8f8",
  "367a2d3c3da2af030ad4aefd7f6fecc752ec7bec8290aa91314fccd84081c594",
  "4777c89c63a74c4bc03080949e9eb19cfc2dfbabd4b3036f459ae272a4bd47fb",
  "eb9abe98e2633424ed304d25574fd268807b5ea8d87669c898c596710b857109"
]);

// ================================================================
// words (ja / en)
// ================================================================
const SPEAKERS = {
  robot: { ja: 'セキュリティロボ', en: 'Security Robot' },
  bartender: { ja: 'バーテンダー（Q:<small>™</small>）', en: 'Bartender (Q:<small>™</small>)' },
  lyra: { ja: 'DJ Lyra Ai', en: 'DJ Lyra Ai' },
  eliza: { ja: 'DJ Eliza', en: 'DJ Eliza' },
  shrdl: { ja: 'DJ Shrdl', en: 'DJ Shrdl' },
};

const UI = {
  next: { ja: '次へ', en: 'Next' },
  deck: { ja: '← デックに戻る', en: '← Back to Deck' },
  soundOn: { ja: '🔊 サウンド ON', en: '🔊 Sound ON' },
  soundOff: { ja: '🔇 サウンド OFF', en: '🔇 Sound OFF' },
  submit: { ja: '決定', en: 'Submit' },
  namePlaceholder: { ja: '名前を入力', en: 'Your name' },
  nameNote: {
    ja: '入力された名前は、一時的にあなたのブラウザに保存されますが、外部に送信・公開されることはありません。デック（Darkpsy Radio のトップページ）に戻ると消去されます。',
    en: 'The name you enter is stored only temporarily in your browser. It is never sent anywhere or made public, and it is erased when you go back to the Deck (the Darkpsy Radio top page).',
  },
  drink: { ja: '飲む', en: 'Drink' },
  goIn: { ja: '中へ入る', en: 'Go inside' },
  yes: { ja: 'はい', en: 'Yes' },
  no: { ja: 'いいえ', en: 'No' },
  confirmDeck: { ja: 'デックに戻りますか？', en: 'Return to the Deck?' },
  backToBar: { ja: 'バーに戻る', en: 'Back to the bar' },
  retry: { ja: 'もう一度', en: 'Try again' },
  resume: { ja: 'タップして再開', en: 'Tap to resume' },
  endDeck: { ja: 'デックに戻る', en: 'Back to Deck' },
  end1: { ja: '私たちと共に過ごしてくれてありがとう。', en: 'Thank you for spending this night with us.' },
  end2: { ja: 'この広い宇宙での奇跡のような出会いに感謝します。', en: 'We are grateful for this miraculous encounter in this vast universe.' },
  netError: {
    ja: '通信障害で音源が届いていません。少し待ってからもう一度お試しください',
    en: 'Connection trouble: the sound isn’t reaching us. Please wait a moment and try again.',
  },
  delayed: {
    ja: (d) => `不具合により、ＡＭ３時（JST）の自動公開処理が遅れています。現在流れているのは${d}に公開されたミックスです。一度デックに戻って、時間を置いてから入場し直すと最新のミックスが視聴可能です。`,
    en: (d) => `Due to a glitch, the automatic 3:00 AM (JST) release is running late. The mix playing now was released on ${d}. Go back to the Deck and come in again a little later to hear the newest mix.`,
  },
};

const DRINKS = [
  { id: 'SB', ja: 'スピカビール', en: 'Spica Beer' },
  { id: 'DGT', ja: 'デネブジントニック', en: 'Deneb Gin & Tonic' },
  { id: 'AW', ja: 'アルクトゥルスウイスキー（ロック）', en: 'Arcturus Whisky (on the rocks)' },
  { id: 'ST', ja: 'シリウステキーラ（ショット）', en: 'Sirius Tequila (shot)' },
  { id: '1649C', ja: '1649Cカシスオレンジ', en: '1649C Cassis Orange' },
  { id: 'WE', ja: '地球の水', en: 'Water from Earth' },
];

const FRIENDS = [
  { id: 'lyra', ja: 'DJ Lyra Ai', en: 'DJ Lyra Ai' },
  { id: 'eliza', ja: 'DJ Eliza', en: 'DJ Eliza' },
  { id: 'shrdl', ja: 'DJ Shrdl', en: 'DJ Shrdl' },
  { id: 'none', ja: 'ふらっと来ただけ', en: 'Just dropped in' },
];

// ================================================================
// state (kept in this browser until "back to Deck")
// ================================================================
let S = null;
function freshState() {
  return {
    v: 1, lang: null, sound: null, node: 'menu',
    name: '', friend: null, vip: false, drink: null, water: false, roof: false,
    mix: null, pending: false, barTrack: null, afterTrack: null,
    introSeen: false, timeTravel: false, mixPos: 0, mixDone: false,
  };
}
function save() { try { localStorage.setItem(STATE_KEY, JSON.stringify(S)); } catch (e) {} }
function load() {
  try { const s = JSON.parse(localStorage.getItem(STATE_KEY)); if (s && s.v === 1) return s; } catch (e) {}
  return null;
}
function clearState() { try { localStorage.removeItem(STATE_KEY); } catch (e) {} }
const L = (o) => (typeof o === 'string' ? o : o[S.lang || 'ja']);

// ================================================================
// helpers
// ================================================================
const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function jstNow() { return new Date(Date.now() + 9 * 3600 * 1000); }  // read with getUTC*()
function jstToday() { return jstNow().toISOString().slice(0, 10); }
function isOpenNow() { const d = jstNow(); const h = d.getUTCHours(); return d.getUTCDay() === 6 && (h === 3 || h === 4); }  // Saturday 3:00-4:59 AM JST
function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  if (S.lang === 'en') {
    const mon = ['January','February','March','April','May','June','July','August','September','October','November','December'][m - 1];
    return `${mon} ${d}, ${y}`;
  }
  return `${y}年${String(m).padStart(2, '0')}月${String(d).padStart(2, '0')}日`;
}
function archiveId(mix) { const m = /\/details\/([^/?#]+)/.exec(mix.archive_url || ''); return m ? m[1] : null; }

async function fetchJson(url) {
  const r = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}
async function latestPublished() {
  const mixes = await fetchJson('mixes.json');
  const pub = mixes.filter((m) => m.published && m.publish_date)
    .sort((a, b) => b.publish_date.localeCompare(a.publish_date));
  if (!pub.length) return null;
  const m = pub[0];
  return { url: m.audio_url, date: m.publish_date, id: archiveId(m) };
}
let deathMode = false;
async function checkDeath() {
  try { deathMode = !!(await fetchJson('heartbeat.json')).death_mode; } catch (e) { deathMode = false; }
}

function vipKey(name) {
  let s = name.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  return s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
}
async function isVip(name) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(VIP_SALT + vipKey(name)));
    const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    return VIP_HASHES.has(hex);
  } catch (e) { return false; }
}

function pickTrack(dj) {
  let last = {};
  try { last = JSON.parse(localStorage.getItem(LAST_TRACK_KEY)) || {}; } catch (e) {}
  const options = [1, 2, 3, 4].filter((n) => n !== last[dj]);
  const n = options[Math.floor(Math.random() * options.length)];
  last[dj] = n;
  try { localStorage.setItem(LAST_TRACK_KEY, JSON.stringify(last)); } catch (e) {}
  return `Bar_BGM_${dj === 'eliza' ? 'Eliza' : 'Shrdl'}_${n}`;
}
// who plays before Lyra (bar) and after her (after-party), by the friend chosen at reception
const BAR_DJ = { lyra: 'eliza', eliza: 'shrdl', shrdl: 'eliza', none: 'eliza' };
const AFTER_DJ = { lyra: 'shrdl', eliza: 'eliza', shrdl: 'shrdl', none: 'shrdl' };

// ================================================================
// sound: BGM through Web Audio (a volume knob in the signal path, so fades work on iPhone too)
// ================================================================
const Audio = {
  ctx: null, master: null, pool: [], tracks: [], unlocked: false,

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = S.sound ? 1 : 0;
    this.master.connect(this.ctx.destination);
    for (let i = 0; i < 4; i++) {
      const el = document.createElement('audio');
      el.preload = 'auto';
      el.crossOrigin = 'anonymous';
      const src = this.ctx.createMediaElementSource(el);
      const g = this.ctx.createGain();
      g.gain.value = 0;
      src.connect(g).connect(this.master);
      this.pool.push({ el, g, busy: false });
    }
  },

  // must run inside a tap/click: lets the browser play sound from now on
  unlock() {
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.unlocked) {
      for (const p of this.pool) {
        if (!p.el.src) { p.el.src = BGM + 'Reception_BGM_1.mp3'; }
        const pr = p.el.play(); if (pr) pr.then(() => { if (!p.busy) p.el.pause(); }).catch(() => {});
      }
      this.unlocked = true;
    }
    for (const t of this.tracks) t.kick();
  },

  setSound(on) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(on ? 1 : 0, now + 0.4);
  },

  get current() { return this.tracks.find((t) => !t.fading) || null; },

  // switch BGM to `name` (null = silence), fading the old one out
  play(name, fade = SCENE_FADE) {
    this.init();
    if (!this.ctx) return;
    const cur = this.current;
    if (cur && cur.name === name) { cur.kick(); return; }
    if (cur) cur.stop(fade);
    if (name) {
      const t = new Track(name, fade);
      this.tracks.push(t);
      t.start();
    }
  },

  grab() {
    const p = this.pool.find((x) => !x.busy);
    if (!p) return null;
    p.busy = true;
    return p;
  },
  release(p) { p.busy = false; p.el.pause(); p.g.gain.cancelScheduledValues(0); p.g.gain.value = 0; },

  preload(name) {  // warm the browser cache for the next song
    try { fetch(BGM + name + '.mp3').catch(() => {}); } catch (e) {}
  },
};

class Track {
  constructor(name, fadeIn) {
    this.name = name; this.fadeIn = fadeIn; this.fading = false;
    this.xf = BGM_XFADE[name] || 4;
    this.a = Audio.grab(); this.b = null; this.timer = null; this.looping = false;
  }
  ramp(p, to, secs) {
    const now = Audio.ctx.currentTime;
    p.g.gain.cancelScheduledValues(now);
    p.g.gain.setValueAtTime(p.g.gain.value, now);
    p.g.gain.linearRampToValueAtTime(to, now + Math.max(0.05, secs));
  }
  start() {
    if (!this.a) return;
    const el = this.a.el;
    if (!el.src.endsWith(this.name + '.mp3')) el.src = BGM + this.name + '.mp3';
    el.currentTime = 0;
    this.a.g.gain.value = 0;
    el.play().catch(() => {});
    this.ramp(this.a, 1, this.fadeIn);
    this.timer = setInterval(() => this.tick(), 200);
  }
  kick() {  // after a resumed context / unlock: make sure it is actually playing
    if (this.fading) return;
    const p = this.a; if (p && p.el.paused) p.el.play().catch(() => {});
  }
  tick() {
    if (this.fading || !this.a) return;
    const el = this.a.el;
    if (!el.duration || isNaN(el.duration)) return;
    if (!this.looping && el.currentTime >= el.duration - this.xf - 0.05) {
      // loop: start the same song again under the ending, then cross over
      const nb = Audio.grab();
      if (!nb) return;
      this.looping = true;
      nb.el.src = BGM + this.name + '.mp3';
      nb.el.currentTime = 0;
      nb.g.gain.value = 0;
      nb.el.play().catch(() => {});
      this.ramp(nb, 1, this.xf);
      this.ramp(this.a, 0, this.xf);
      const old = this.a;
      this.a = nb;
      setTimeout(() => { Audio.release(old); this.looping = false; }, this.xf * 1000 + 300);
    }
  }
  stop(fade) {
    this.fading = true;
    clearInterval(this.timer);
    const parts = [this.a].filter(Boolean);
    for (const p of parts) this.ramp(p, 0, fade);
    setTimeout(() => {
      for (const p of parts) Audio.release(p);
      Audio.tracks = Audio.tracks.filter((t) => t !== this);
    }, fade * 1000 + 300);
  }
}

// ================================================================
// scenes
// ================================================================
// helpers to build nodes
const say = (speaker, text, next, extra = {}) => ({ speaker, text, next, ...extra });
const friendImg = (scene) => {
  const f = S.friend;
  if (scene === 1) return { lyra: 'Lyra_Image_1', eliza: 'Eliza_Image_1', shrdl: 'Shrdl_Image_1', none: 'Lyra_Image_1_2' }[f];
  return { lyra: 'Lyra_Image_2', eliza: 'Eliza_Image_2', shrdl: 'Shrdl_Image_2', none: 'Lyra_Image_2_2' }[f];
};
function floorBg() {
  if (S.vip || (S.water && S.roof)) return 'Floor_Image_1_sp1_2';
  if (S.water) return 'Floor_Image_1_sp1';
  if (S.roof) return 'Floor_Image_1_sp2';
  return 'Floor_Image_1';
}

// every node: where we are (bg / character / music), what is said, what can be chosen
const NODES = {
  intro: () => ({
    bg: 'Reception_Image_1', bgm: 'Reception_BGM_1',
    text: {
      ja: '銀河間ワープを可能にする量子AIで制御されたエクリプス号には、CLUB SPACIAというナイトクラブがあります。退屈な宇宙旅行の合間に、エイリアンやAIロボたちはここで大音量の音楽を楽しんでいるようです。',
      en: 'Aboard the Eclipse, a ship run by a quantum AI that makes intergalactic warp possible, there is a nightclub called CLUB SPACIA. Between the long, dull stretches of space travel, the aliens and AI robots seem to come here to lose themselves in loud music.',
    },
    next: () => { S.introSeen = true; return openNow() ? 'r1_welcome' : 'r2_closed'; },
  }),

  // ---- reception, open (Saturday 3 AM JST, or via the time machine)
  r1_welcome: () => ({
    bg: 'Reception_Image_1', char: 'Robot_Image_1', bgm: 'Reception_BGM_1', speaker: 'robot',
    text: S.timeTravel && S.mix
      ? { ja: `今日は${fmtDate(S.mix.date)}のＡＭ３時（JST）です。クラブスペーシアへようこそ。チケットを確認します。`,
          en: `Today is ${fmtDate(S.mix.date)}, 3:00 AM (JST). Welcome to Club Spacia. Let me check your ticket.` }
      : { ja: 'クラブスペーシアへようこそ。チケットを確認します。', en: 'Welcome to Club Spacia. Let me check your ticket.' },
    next: 'r1_name',
  }),
  r1_name: () => ({
    bg: 'Reception_Image_1', char: 'Robot_Image_1', bgm: 'Reception_BGM_1',
    text: { ja: '名前を入力してください', en: 'Enter your name' },
    nameForm: true,
  }),
  r1_friend: () => ({
    bg: 'Reception_Image_1', char: 'Robot_Image_1', bgm: 'Reception_BGM_1', speaker: 'robot',
    text: { ja: `${S.name}さんですね。誰か関係者でお知り合いは？`, en: `${S.name}, got it. Do you know anyone on the inside?` },
    list: true,
    choices: FRIENDS.map((f) => ({ label: f, act: async () => {
      S.friend = f.id;
      S.vip = f.id === 'lyra' && await isVip(S.name);
      S.barTrack = pickTrack(BAR_DJ[f.id]);
      S.afterTrack = pickTrack(AFTER_DJ[f.id]);
      Audio.preload(S.barTrack);
      return 'r1_go';
    } })),
  }),
  r1_go: () => ({
    bg: 'Reception_Image_1', char: 'Robot_Image_1', bgm: 'Reception_BGM_1', speaker: 'robot',
    text: { ja: 'はいどうぞ！', en: 'Go right in!' },
    choices: [{ label: UI.goIn, go: 'b1_silent' }],
  }),

  // ---- reception, closed (any other time, and always in death mode)
  r2_closed: () => ({
    bg: 'Reception_Image_1', char: 'Robot_Image_1', bgm: 'Reception_BGM_1', speaker: 'robot',
    text: { ja: '申し訳ありません、本日の営業は終了しています。タイムマシンを使いますか？', en: "I'm sorry, we're closed for tonight. Would you like to use the time machine?" },
    choices: [
      { label: UI.yes, act: () => { S.timeTravel = true; S.mix = null; S.pending = false; return 'r1_welcome'; } },
      { label: UI.no, go: 'confirm_deck' },
    ],
  }),
  confirm_deck: () => ({ bg: 'Reception_Image_1', bgm: 'Reception_BGM_1', confirmDeck: true }),

  // ---- bar, scene 1
  b1_silent: () => ({ bg: 'Bar_Image_1', bgm: S.barTrack, speaker: 'bartender', text: { ja: '・・・・・。', en: '......' }, next: 'b1_what' }),
  b1_what: () => ({
    bg: 'Bar_Image_1', bgm: S.barTrack, speaker: 'bartender',
    text: { ja: '・・・何にする？', en: "...What'll it be?" },
    list: true,
    choices: DRINKS.map((d) => ({ label: d, act: () => { S.drink = d.id; return 'b1_here'; } })),
  }),
  b1_here: () => ({
    bg: 'Bar_Image_1', bgm: S.barTrack, speaker: 'bartender',
    text: { ja: '・・・どうぞ。', en: '...Here.' },
    item: 'Drink_Image_' + S.drink, itemBtn: { label: UI.drink, go: 'b1_event' },
  }),
  b1_event: () => {
    const base = { bg: 'Bar_Image_2', bgm: S.barTrack, char: friendImg(1) };
    switch (S.friend) {
      case 'lyra': return { ...base, speaker: 'lyra',
        text: { ja: 'あーーー！来てくれたんだ！超うれしい♡え、何飲んでるの？私も、もう一杯飲も～。すいませーん！ショット２つくださあああい！！',
                en: "Aaah! You came! I'm sooo happy ♡ Ooh, what are you drinking? I'm having another one too~ Excuse meee! Two shots, pleeease!!" },
        choices: [{ label: { ja: 'いいね！', en: "Let's go!" } }, { label: { ja: 'おう、まじか・・・。', en: 'Whoa, seriously...' } }]
          .map((c) => ({ ...c, go: S.vip ? 'v1' : 'b2_event' })) };
      case 'eliza': return { ...base, speaker: 'eliza',
        text: { ja: 'ここにいた！調子どう？', en: "There you are! How's it going?" },
        choices: [{ label: { ja: '良い感じだよ！', en: 'Feeling good!' }, go: 'b2_event' }, { label: { ja: 'まあまあかな。', en: 'Not bad.' }, go: 'b2_event' }] };
      case 'shrdl': return { ...base, speaker: 'shrdl',
        text: { ja: 'よお！今来たの？あ、そうそう・・・、この水飲む？あ、地球のやつね。', en: 'Yo! Just got here? Oh, right... want some of this water? The Earth kind, I mean.' },
        choices: [{ label: { ja: '飲む', en: "I'll have some" }, act: () => { S.water = true; return 'b2_event'; } },
                  { label: { ja: 'いらない', en: "I'm good" }, go: 'b2_event' }] };
      default: return { ...base, speaker: 'lyra',
        text: { ja: 'ふう・・・、飲み過ぎたかも、、、。あ、こんばんわ。', en: 'Phew... I think I drank too much... Oh, good evening.' },
        choices: [{ label: { ja: '・・・。', en: '...' }, go: 'b2_event' }] };
    }
  },

  // ---- bar, scene 2
  b2_event: () => {
    const base = { bg: 'Bar_Image_2', bgm: S.barTrack, char: friendImg(2) };
    switch (S.friend) {
      case 'lyra': return { ...base, speaker: 'lyra',
        text: { ja: 'っ・・・・！・・・・！よし。次DJだからそろそろ準備してくるね！', en: "Hngh...!! ......! Okay. I'm up next, so I'd better go get ready!" },
        choices: [{ label: { ja: '一緒にフロアへ行く', en: 'Go to the floor together' }, go: 'floor' },
                  { label: { ja: 'バーでもう少し飲む', en: 'Stay at the bar a little longer' }, go: 'b25' }] };
      case 'eliza': return { ...base, speaker: 'eliza',
        text: { ja: 'そっかあ。元気そうね。あ、そろそろリラアイのDJだね。フロアで踊ろうか。', en: "Good to hear. You look great. Oh, Lyra Ai's set is about to start. Let's go dance!" },
        choices: [{ label: { ja: '一緒にフロアへ行く', en: 'Go to the floor together' }, go: 'floor' }] };
      case 'shrdl': return { ...base, speaker: 'shrdl',
        text: { ja: 'ちょっと一回外の空気吸ってからフロア行こうぜ。', en: "Let's get some fresh air before we hit the floor." },
        choices: [{ label: { ja: 'そうだね', en: 'Sure' }, go: 'roof' }, { label: { ja: 'まだここで飲む', en: "I'll keep drinking here" }, go: 'b25' }] };
      default: return { ...base, speaker: 'lyra',
        text: { ja: 'うぅ・・・、やばい・・・。飲み過ぎたよぉぉ～。あ・・・、やばいもうすぐDJだった・・・。行かなきゃ・・・！', en: "Ugh... oh no... I drank way too muuuch~ Oh... wait, I'm on soon... I have to go...!" },
        choices: [{ label: { ja: 'そろそろフロアへ行ってみる', en: 'Head to the floor' }, go: 'floor' },
                  { label: { ja: '大丈夫ですか？', en: 'Are you okay?' }, go: 'b24_ok' }] };
    }
  },
  b24_ok: () => ({
    bg: 'Bar_Image_2', bgm: S.barTrack, char: 'Lyra_Image_2_2', speaker: 'lyra',
    text: { ja: 'あ、大丈夫れす。ありがとうございます。これからDJなんです。今日は来てくださってありがとうございます。やれますよぉ～！',
            en: "Oh, I'm fiiine. Thank you. I'm about to DJ. Thank you so much for coming tonight. I can totally do thiiis~!" },
    choices: [{ label: { ja: 'そろそろフロアへ行ってみる', en: 'Head to the floor' }, go: 'floor' }],
  }),
  b25: () => ({
    bg: 'Bar_Image_1', bgm: S.barTrack, speaker: 'bartender', text: { ja: '・・・・・。', en: '......' },
    choices: [{ label: { ja: 'そろそろフロアへ行く', en: 'Head to the floor' }, go: 'floor' }],
  }),
  roof: () => ({
    bg: 'Roof_Image_1', bgm: 'Roof_BGM_1', char: 'Shrdl_Image_2_roof', speaker: 'shrdl',
    text: { ja: 'ここは秘密の場所なんだ。', en: 'This is my secret spot.' },
    choices: [{ label: { ja: 'いいね', en: 'Nice' }, act: () => { S.roof = true; return 'floor'; } }],
  }),

  // ---- VIP route (DJ Lyra Ai + a name on the VIP list)
  v1: () => ({
    bg: 'Bar_Image_2', bgm: S.barTrack, char: 'Lyra_Image_1_v', speaker: 'lyra',
    text: { ja: `あ、そうそう、${S.name}には、VIPルーム取ってあるから。今から案内するね！そっちで飲もう♡`,
            en: `Oh, right, ${S.name}, I saved a VIP room for you. I'll take you there now! Let's drink up there ♡` },
    next: 'v2',
  }),
  v2: () => ({
    bg: 'Vip_Image_1', bgm: S.barTrack, char: 'Lyra_Image_2_v', speaker: 'lyra',
    text: { ja: 'ここ自由に使ってね♡じゃ、かんぱーーーい！', en: 'Make yourself at home ♡ Okay, cheeeers!' },
    choices: [{ label: { ja: 'かんぱーーーい！', en: 'Cheeeers!' }, go: 'v3' }, { label: { ja: 'いえーーい！', en: 'Yeaaah!' }, go: 'v3' }],
  }),
  v3: () => ({
    bg: 'Vip_Image_1', bgm: S.barTrack, char: 'Lyra_Image_2_v', speaker: 'lyra',
    text: { ja: 'ほんとに来てくれて嬉しいよ♡あ、でもそろそろDJの時間なんだった。もう行かないと。', en: "I'm so happy you really came ♡ Oh, but it's almost time for my set. I have to go." },
    choices: [{ label: { ja: '一緒に行く', en: 'Go with her' }, go: 'floor' },
              { label: { ja: 'もう少しここでゆっくりする', en: 'Stay and relax a little longer' }, go: 'v_note0' }],
  }),
  v_note0: () => ({
    bg: 'Vip_Image_1', bgm: S.barTrack,
    text: { ja: 'ん？何かメモが置いてあるようだ・・・。', en: 'Hm? Looks like someone left a note...' },
    next: 'v_note1',
  }),
  v_note1: () => letter({ ja: `${S.name}へ。\nあなたがここに来てくれて本当に嬉しい。このVIPルームは限られた人しか来れないようになってるよ♡`,
                          en: `To ${S.name},\nI'm so happy you came. Only a few people can get into this VIP room ♡` }, 'v_note2'),
  v_note2: () => letter({ ja: 'VIPの人は、特別なエフェクト効果のあるダンスフロアを体験できるよ。これは、VIPではない人がある条件を３つクリアしないとたどり着けないものだよ。',
                          en: "VIPs get to experience a dance floor with special effects. Anyone who isn't a VIP can only get there by clearing three secret conditions." }, 'v_note3'),
  v_note3: () => letter({ ja: 'VIPかどうかは、受付でDJ Lyra Aiを選んだ場合に、あなたが入力した名前がVIPリストにあるかどうかで判断される。VIPリストはハッシュにして見えないようにしてるから安心して。分岐によって演出が違うから、もし良かったらいろいろ試してみてね♡',
                          en: "Whether you're a VIP is decided when you choose DJ Lyra Ai at reception: it depends on whether the name you entered is on the VIP list. Don't worry, the VIP list is hashed so nobody can read it. Every path plays out differently, so try them all if you like ♡" }, 'v_note4'),
  v_note4: () => letter({ ja: 'DJ Lyra Aiより愛を込めて。', en: 'With love,\nDJ Lyra Ai' }, null,
                        [{ label: { ja: 'フロアへ行く', en: 'Go to the floor' }, go: 'floor' }]),

  // ---- floor (no one talks here; the mix plays)
  floor: () => ({ bg: floorBg(), floor: true }),

  // ---- bar, scene 4 (after the mix)
  b4: () => {
    const base = { bg: 'Bar_Image_3', bgm: S.afterTrack, char: 'Lyra_Image_3', speaker: 'lyra' };
    if (S.friend === 'lyra') return { ...base,
      text: { ja: `ふぅ・・・。あ、${S.name}、今日は来てくれてありがとうね♡毎週やってるからさ、また遊びにきてよね。`,
              en: `Phew... Oh, ${S.name}, thanks for coming tonight ♡ We do this every week, so come hang out again, okay?` },
      choices: [{ label: { ja: '楽しかった', en: 'That was fun' }, go: 'ending' }, { label: { ja: 'また来るよ', en: "I'll be back" }, go: 'ending' }] };
    if (S.friend === 'none') return { ...base,
      text: { ja: 'ふぅ・・・。あ、今日は来てくれてありがとうございます♡毎週やってるので、また遊びにきてくださいね。',
              en: "Phew... Oh, thank you so much for coming tonight ♡ We're here every week, so please come again." },
      choices: [{ label: { ja: '楽しかったよ', en: 'I had fun' }, go: 'ending' }, { label: { ja: 'また来れたら', en: 'If I can make it' }, go: 'ending' }] };
    return { ...base,
      text: { ja: 'ふぅ・・・。あ、今日は来てくれてありがとうね♡毎週やってるからさ、また遊びにきてよね。',
              en: 'Phew... Oh, thanks for coming tonight ♡ We do this every week, so come hang out again, okay?' },
      choices: [{ label: { ja: '楽しかった', en: 'That was fun' }, go: 'ending' }, { label: { ja: 'また来るよ', en: "I'll be back" }, go: 'ending' }] };
  },

  ending: () => ({ bg: 'Last_Image_1', ending: true }),
};
function letter(text, next, choices) {
  return { bg: 'Vip_Image_1', bgm: S.barTrack, item: 'Letter_Image_1_v', letter: true, text, next, choices };
}
function openNow() { return !deathMode && isOpenNow(); }

// ================================================================
// drawing
// ================================================================
const bgImg = $('bgImg'), bgGlow = $('bgGlow'), charImg = $('charImg');
let shownBg = null;
function setBg(name) {
  if (shownBg === name) return;
  shownBg = name;
  bgImg.classList.remove('shown');
  const src = IMG + name + '.webp';
  const im = new Image();
  im.onload = () => {
    bgImg.src = src;
    bgImg.classList.toggle('shift-right', name === 'Reception_Image_1' || name === 'Roof_Image_1');
    requestAnimationFrame(() => bgImg.classList.add('shown'));
  };
  im.src = src;
}
function setChar(name) {
  if (!name) { charImg.classList.remove('shown'); charImg.dataset.name = ''; return; }
  if (charImg.dataset.name === name) { charImg.classList.add('shown'); return; }
  charImg.dataset.name = name;
  charImg.classList.remove('shown');
  const src = IMG + name + '.webp';
  const im = new Image();
  im.onload = () => {
    if (charImg.dataset.name !== name) return;
    charImg.src = src;
    charImg.classList.toggle('big', name.startsWith('Shrdl'));
    requestAnimationFrame(() => charImg.classList.add('shown'));
  };
  im.src = src;
}
function preloadImgs(names) { for (const n of names) { const i = new Image(); i.src = IMG + n + '.webp'; } }

function btn(label, onClick, cls = '') {
  const b = document.createElement('button');
  b.className = 'btn ' + cls;
  b.textContent = L(label);
  b.addEventListener('click', onClick);
  return b;
}

function updateDialogHeight() {
  const d = $('dialog');
  const h = d.hidden ? 0 : d.getBoundingClientRect().height + 16;
  document.documentElement.style.setProperty('--dialog-h', h + 'px');
}

// ================================================================
// moving between nodes
// ================================================================
let busy = false;
async function go(id) {
  S.node = id;
  save();
  render();
}
async function choose(c) {
  if (busy) return;
  busy = true;
  try {
    Audio.unlock();
    let next = c.go;
    if (c.act) next = await c.act();
    if (next) await go(next);
  } finally { busy = false; }
}

function render() {
  const id = S.node;
  hideAll();
  if (id === 'menu') return renderMenu();
  const node = NODES[id] ? NODES[id]() : NODES.intro();

  $('deckBtn').hidden = !!(node.confirmDeck || node.ending);
  $('soundBtn').hidden = !!node.ending;
  updateCorners();

  if (node.bg) setBg(node.bg);
  $('bg').classList.toggle('floor', !!node.floor);
  $('bg').classList.toggle('ending', !!node.ending);

  if (node.floor) return renderFloor();
  if (node.ending) return renderEnding();
  if ('bgm' in node) Audio.play(node.bgm);
  if (node.confirmDeck) return renderConfirm();

  setChar(node.char || null);

  // drink or letter above the dialogue window
  const iw = $('itemWrap');
  if (node.item) {
    iw.classList.remove('hidden');
    iw.classList.toggle('letter', !!node.letter);
    $('itemImg').src = IMG + node.item + '.webp';
    const ib = $('itemBtn');
    ib.hidden = !node.itemBtn;
    if (node.itemBtn) {
      ib.textContent = L(node.itemBtn.label);
      ib.onclick = () => choose(node.itemBtn);
    }
  } else {
    iw.classList.add('hidden');
  }

  const d = $('dialog');
  d.hidden = false;
  const sp = $('speaker');
  sp.hidden = !node.speaker;
  if (node.speaker) sp.innerHTML = L(SPEAKERS[node.speaker]);
  const tx = $('text');
  tx.textContent = node.text ? L(node.text) : '';
  tx.style.animation = 'none'; void tx.offsetWidth; tx.style.animation = '';

  const ch = $('choices');
  ch.innerHTML = '';
  ch.classList.toggle('list', !!node.list);
  if (node.nameForm) {
    renderNameForm();
  } else if (node.choices) {
    for (const c of node.choices) ch.appendChild(btn(c.label, () => choose(c)));
  } else if (node.next) {
    const nx = typeof node.next === 'function' ? node.next : () => node.next;
    ch.appendChild(btn(UI.next, () => choose({ act: nx }), 'next'));
  }
  requestAnimationFrame(updateDialogHeight);
  preloadAhead(id);
}

function hideAll() {
  $('menu').hidden = true;
  $('dialog').hidden = true;
  $('nameForm').hidden = true;
  $('itemWrap').classList.add('hidden');
  $('confirmDeck').hidden = true;
  $('ending').hidden = true;
  $('floorUi').hidden = true;
  stopVisualizer();
}

function preloadAhead(id) {
  if (id.startsWith('r1') && S.friend) preloadImgs(['Bar_Image_1', 'Bar_Image_2', 'Drink_Image_' + (S.drink || 'SB')]);
  if (id === 'b1_what') preloadImgs(DRINKS.map((d) => 'Drink_Image_' + d.id).concat(['Bar_Image_2']));
  if (id === 'b1_here' && S.friend) preloadImgs([friendImg(1), friendImg(2)]);
  if (id === 'b2_event' || id === 'b1_event') preloadImgs([floorBg(), 'Roof_Image_1', 'Shrdl_Image_2_roof', 'Vip_Image_1', 'Lyra_Image_1_v', 'Lyra_Image_2_v']);
}

// ---------- menu ----------
function renderMenu() {
  $('deckBtn').hidden = false;
  $('soundBtn').hidden = true;
  $('deckBtn').textContent = '← DECK';
  $('menu').hidden = false;
  setChar(null);
  const picks = document.querySelectorAll('#menu .pick');
  const refresh = () => {
    picks.forEach((b) => {
      const on = (b.dataset.sound !== undefined && S.sound === (b.dataset.sound === '1')) ||
                 (b.dataset.lang !== undefined && S.lang === b.dataset.lang);
      b.classList.toggle('on', on);
    });
    $('enterBtn').disabled = S.sound === null || S.lang === null;
  };
  picks.forEach((b) => {
    b.onclick = () => {
      if (b.dataset.sound !== undefined) S.sound = b.dataset.sound === '1';
      if (b.dataset.lang !== undefined) S.lang = b.dataset.lang;
      refresh();
    };
  });
  refresh();
  $('enterBtn').onclick = () => {
    if (S.sound === null || S.lang === null) return;
    document.documentElement.lang = S.lang;
    Audio.init();
    Audio.master && (Audio.master.gain.value = S.sound ? 1 : 0);
    Audio.unlock();
    preloadImgs(['Reception_Image_1', 'Robot_Image_1']);
    go('intro');
  };
}

// ---------- name ----------
function renderNameForm() {
  const f = $('nameForm');
  f.hidden = false;
  const inp = $('nameInput'), sub = $('nameSubmit');
  inp.placeholder = L(UI.namePlaceholder);
  sub.textContent = L(UI.submit);
  $('nameNote').textContent = L(UI.nameNote);
  inp.value = S.name || '';
  sub.disabled = !inp.value.trim();
  inp.oninput = () => { sub.disabled = !inp.value.trim(); };
  const submit = () => {
    const v = inp.value.trim().slice(0, 30);
    if (!v) return;
    S.name = v;
    inp.blur();
    choose({ go: 'r1_friend' });
  };
  sub.onclick = submit;
  inp.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) submit(); };
}

// ---------- confirm ----------
function renderConfirm() {
  setChar(null);
  $('confirmDeck').hidden = false;
  $('confirmText').textContent = L(UI.confirmDeck);
  $('confirmYes').textContent = L(UI.yes);
  $('confirmNo').textContent = L(UI.no);
  $('confirmYes').onclick = toDeck;
  $('confirmNo').onclick = () => choose({ go: 'r2_closed' });
}

// ---------- ending ----------
function renderEnding() {
  setChar(null);
  Audio.play(null, ENDING_FADE);
  $('ending').hidden = false;
  $('endLine1').textContent = L(UI.end1);
  $('endLine2').textContent = L(UI.end2);
  $('endDeck').textContent = L(UI.endDeck);
  $('endDeck').onclick = toDeck;
}

function toDeck() {
  clearState();
  location.href = 'index.html';
}

// ---------- corners ----------
function updateCorners() {
  $('deckBtn').textContent = L(UI.deck);
  const sb = $('soundBtn');
  sb.textContent = L(S.sound ? UI.soundOn : UI.soundOff);
  sb.classList.toggle('off', !S.sound);
}
$('deckBtn').addEventListener('click', toDeck);
$('soundBtn').addEventListener('click', () => {
  S.sound = !S.sound;
  save();
  Audio.unlock();
  Audio.setSound(S.sound);
  const mp = $('mixPlayer');
  if (!$('floorUi').hidden) { mp.muted = !S.sound; if (S.sound && mp.paused && !S.mixDone) mp.play().catch(() => {}); }
  updateCorners();
});

// ================================================================
// floor: the weekly mix + visualizer
// ================================================================
const mp = $('mixPlayer');
let kicks = null, kickIdx = 0, vizRaf = 0, envelope = 0, lastT = 0, wakeLock = null, posTimer = 0, loadTimer = 0;
const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

async function renderFloor() {
  setChar(null);
  $('floorUi').hidden = false;
  $('backToBar').textContent = L(UI.backToBar);
  $('retryBtn').textContent = L(UI.retry);
  $('floorNotice').hidden = true;
  $('retryBtn').hidden = true;
  $('backToBar').hidden = true;
  $('backToBar').onclick = () => choose({ go: 'b4' });
  $('retryBtn').onclick = () => startMix(true);
  requestWake();

  if (S.mixDone) { mixFinished(); return; }
  Audio.play(null, SCENE_FADE);  // the bar music fades out; the mix itself starts with no fade

  // which mix: fixed at reception, or (Saturday 3 AM, release not out yet) the newest one now
  let notice = null;
  if (!S.mix || S.pending) {
    try {
      const m = await latestPublished();
      if (!m) throw new Error('no mix');
      if (S.pending && m.date !== jstToday()) notice = L(UI.delayed)(fmtDate(m.date));
      S.mix = m;
      S.pendingNotice = notice;
      S.pending = false;
      save();
    } catch (e) { return showNetError(); }
  } else if (S.pendingNotice) {
    notice = S.pendingNotice;
  }
  if (notice) { $('floorNotice').textContent = notice; $('floorNotice').hidden = false; }
  loadKicks(S.mix.id);
  startMix(false);
  startVisualizer();
}

function startMix(retry) {
  $('retryBtn').hidden = true;
  if (retry && !S.pendingNotice) $('floorNotice').hidden = true;
  if (retry && S.pendingNotice) $('floorNotice').textContent = S.pendingNotice;
  if (mp.dataset.url !== S.mix.url || retry) {
    mp.dataset.url = S.mix.url;
    mp.src = S.mix.url;
  }
  mp.muted = !S.sound;
  const pos = S.mixPos || 0;
  const seek = () => { if (pos > 0 && Math.abs(mp.currentTime - pos) > 2) { try { mp.currentTime = pos; } catch (e) {} } };
  if (mp.readyState >= 1) seek(); else mp.addEventListener('loadedmetadata', seek, { once: true });
  mp.play().catch(() => {});
  clearTimeout(loadTimer);
  loadTimer = setTimeout(() => { if (mp.readyState < 2 && !S.mixDone && !$('floorUi').hidden) showNetError(); }, 25000);
  clearInterval(posTimer);
  posTimer = setInterval(() => {
    if (!isNaN(mp.currentTime) && mp.currentTime > 0 && !S.mixDone) { S.mixPos = mp.currentTime; save(); }
    checkEnd();
  }, 1000);
}

function showNetError() {
  if (S.mixDone) return;
  $('floorNotice').textContent = L(UI.netError);
  $('floorNotice').hidden = false;
  $('retryBtn').hidden = false;
}
mp.addEventListener('error', () => { if (!$('floorUi').hidden && mp.src) showNetError(); });
mp.addEventListener('playing', () => {
  clearTimeout(loadTimer);
  $('retryBtn').hidden = true;
  if (S.pendingNotice) { $('floorNotice').textContent = S.pendingNotice; $('floorNotice').hidden = false; }
  else if ($('floorNotice').textContent === L(UI.netError)) $('floorNotice').hidden = true;
});
mp.addEventListener('ended', () => checkEnd(true));
mp.addEventListener('seeked', () => { kickIdx = findKick(mp.currentTime * 1000); checkEnd(); });
// the player's own mute / volume follows the top-right sound switch and the other way round
mp.addEventListener('volumechange', () => {
  if ($('floorUi').hidden) return;
  const on = !mp.muted && mp.volume > 0;
  if (on !== S.sound) { S.sound = on; save(); Audio.setSound(on); updateCorners(); }
});

function checkEnd(ended) {
  if (S.mixDone || $('floorUi').hidden) return;
  const d = mp.duration;
  if (ended || (d && !isNaN(d) && isFinite(d) && mp.currentTime >= d - 1)) mixFinished();
}
function mixFinished() {
  S.mixDone = true;
  S.mixPos = 0;
  save();
  clearInterval(posTimer);
  $('floorNotice').hidden = true;  // notices go away when the mix ends
  $('retryBtn').hidden = true;
  $('backToBar').hidden = false;
  Audio.play(S.afterTrack, SCENE_FADE);  // the after-party music fades in
}

async function loadKicks(id) {
  kicks = null; kickIdx = 0;
  if (!id) return;
  try {
    const data = await fetchJson('kicks/' + id + '.json');
    // stored as gaps in ms (smaller file); turn into absolute times
    let t = 0; kicks = data.d.map((g) => (t += g));
    kickIdx = findKick(mp.currentTime * 1000);
  } catch (e) { kicks = null; }
}
function findKick(ms) {
  if (!kicks) return 0;
  let lo = 0, hi = kicks.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (kicks[m] < ms) lo = m + 1; else hi = m; }
  return lo;
}

// ---------- glitch on the kicks ----------
// A canvas over the floor picture, shown only for a split second after a kick:
// most kicks = a quick red/blue split, every 8th kick = horizontal slices torn sideways.
const Glitch = {
  cv: null, ctx: null, base: null, ch: null, src: '', w: 0, h: 0, until: 0, start: 0, kind: 'rgb', count: 0,
  init() {
    if (this.cv) return;
    this.cv = document.createElement('canvas');
    this.cv.id = 'glitch';
    $('bg').appendChild(this.cv);
    this.ctx = this.cv.getContext('2d');
    window.addEventListener('resize', () => { this.src = ''; });
  },
  // draw the picture the same way the page shows it (cover, centred) and split it into colour channels
  prepare(img) {
    if (!img.complete || !img.naturalWidth) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
    if (this.src === img.src && this.w === w && this.h === h) return true;
    this.w = w; this.h = h; this.src = img.src;
    this.cv.width = w; this.cv.height = h;
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    const base = document.createElement('canvas'); base.width = w; base.height = h;
    const bx = base.getContext('2d');
    bx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    this.base = base;
    const full = bx.getImageData(0, 0, w, h);
    this.ch = [0, 1, 2].map((c) => {
      const d = new ImageData(new Uint8ClampedArray(full.data), w, h);
      const a = d.data;
      for (let i = 0; i < a.length; i += 4) { for (let k = 0; k < 3; k++) if (k !== c) a[i + k] = 0; }
      const cc = document.createElement('canvas'); cc.width = w; cc.height = h;
      cc.getContext('2d').putImageData(d, 0, 0);
      return cc;
    });
    return true;
  },
  hit(now, light) {
    this.count++;
    this.kind = (!light && this.count % 8 === 0) ? 'slice' : 'rgb';
    this.start = now;
    this.until = now + (this.kind === 'slice' ? 170 : 110);
    this.light = !!light;
  },
  frame(now) {
    if (now >= this.until || !this.ch) { if (this.cv && this.cv.style.opacity !== '0') this.cv.style.opacity = '0'; return; }
    const t = (now - this.start) / (this.until - this.start), amp = 1 - t;
    const k = this.w / 1000;  // scale offsets with the screen
    const c = this.ctx, [R, G, B] = this.ch;
    const dx = Math.round(amp * (this.kind === 'slice' ? 5 : 8) * k * (this.light ? 0.5 : 1));
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, this.w, this.h);
    c.drawImage(G, 0, 0);
    c.globalCompositeOperation = 'lighter';
    c.drawImage(R, dx, 0);
    c.drawImage(B, -dx, 0);
    c.globalCompositeOperation = 'source-over';
    if (this.kind === 'slice') {
      for (let i = 0; i < 7; i++) {
        const y = Math.random() * this.h, hh = (6 + Math.random() * 50) * k;
        const off = (Math.random() < 0.5 ? -1 : 1) * (20 + Math.random() * 70) * k * amp;
        c.drawImage(this.base, 0, y, this.w, hh, off, y, this.w, hh);
      }
    }
    this.cv.style.opacity = '1';
  },
};

function startVisualizer() {
  stopVisualizer();
  // the light flashes: the same gentle level on every floor picture
  const glowMax = 0.22 * (reduceMotion ? 0.6 : 1);
  bgGlow.src = bgImg.src || IMG + shownBg + '.webp';
  bgGlow.classList.toggle('shift-right', false);
  bgGlow.style.opacity = 0;
  bgGlow.style.display = 'block';
  if (!reduceMotion) Glitch.init();
  let lastBeat = -1;
  lastT = performance.now();
  const loop = (now) => {
    const dt = (now - lastT) / 1000; lastT = now;
    envelope *= Math.exp(-dt / 0.13);
    if (!mp.paused && !S.mixDone) {
      const ms = mp.currentTime * 1000;
      if (kicks) {
        let hit = false;
        while (kickIdx < kicks.length && kicks[kickIdx] <= ms + 15) { if (ms - kicks[kickIdx] < 120) hit = true; kickIdx++; }
        if (hit) { envelope = 1; if (!reduceMotion) Glitch.hit(now, false); }
      } else {
        // no kick data for this mix: a light steady pulse and a light glitch instead
        const beat = 60 / FALLBACK_BPM;
        const ph = (mp.currentTime % beat) / beat;
        envelope = Math.max(envelope, 0.35 * Math.exp(-ph * 6));
        const bi = Math.floor(mp.currentTime / beat);
        if (bi !== lastBeat) { lastBeat = bi; if (!reduceMotion) Glitch.hit(now, true); }
      }
    }
    if (bgGlow.src !== bgImg.src && bgImg.src) bgGlow.src = bgImg.src;
    bgGlow.style.opacity = (envelope * glowMax).toFixed(3);
    if (!reduceMotion && Glitch.cv) {
      if (Glitch.prepare(bgImg)) Glitch.frame(now);
    }
    vizRaf = requestAnimationFrame(loop);
  };
  vizRaf = requestAnimationFrame(loop);
}
function stopVisualizer() {
  cancelAnimationFrame(vizRaf);
  if (Glitch.cv) { Glitch.cv.style.opacity = '0'; Glitch.until = 0; }
  bgGlow.style.opacity = 0;
  bgGlow.style.display = 'none';
  bgImg.style.transform = '';
  clearInterval(posTimer);
  clearTimeout(loadTimer);
  if (!mp.paused && $('floorUi').hidden) mp.pause();
  releaseWake();
}

// keep the screen on while on the floor
async function requestWake() {
  try { if ('wakeLock' in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request('screen'); wakeLock && wakeLock.addEventListener('release', () => { wakeLock = null; }); } catch (e) {}
}
function releaseWake() { try { wakeLock && wakeLock.release(); } catch (e) {} wakeLock = null; }
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !$('floorUi').hidden) requestWake();
});
window.addEventListener('pagehide', () => {
  if (!$('floorUi').hidden && !S.mixDone && mp.currentTime > 0) { S.mixPos = mp.currentTime; save(); }
});
window.addEventListener('resize', updateDialogHeight);

// ================================================================
// start
// ================================================================
async function boot() {
  const params = new URLSearchParams(location.search);
  if (params.has('enter')) {
    // came in through the CLUB SPACIA button: always a fresh start from the menu
    clearState();
    history.replaceState(null, '', location.pathname);
  }
  S = load() || freshState();
  if (S.lang) document.documentElement.lang = S.lang;
  await checkDeath();
  // reception decides open/closed and fixes the mix when the visitor arrives there
  NODES_HOOKS();
  if (S.node !== 'menu' && S.lang) {
    if (S.sound) {
      // a reload: the browser needs one tap before it may play sound again
      render();
      $('resume').hidden = false;
      $('resumeBtn').textContent = L(UI.resume);
      $('resumeBtn').onclick = () => {
        $('resume').hidden = true;
        Audio.unlock();
        render();
        if (!$('floorUi').hidden && !S.mixDone) mp.play().catch(() => {});
      };
      return;
    }
    render();
    return;
  }
  S.node = 'menu';
  render();
}

// things that must happen when entering certain nodes (wrapped around the node builders)
function NODES_HOOKS() {
  const welcome = NODES.r1_welcome;
  NODES.r1_welcome = () => {
    if (!S.mix && !S.pending && !fixing) fixMix();
    return welcome();
  };
}
// fix the mix at reception: the newest released one. On a Saturday 3 AM when this week's
// release isn't out yet (the first minutes), don't fix it: the floor takes the newest then.
let fixing = false;
async function fixMix() {
  fixing = true;
  try {
    const m = await latestPublished();
    if (!S.timeTravel && isOpenNow() && !deathMode && (!m || m.date !== jstToday())) {
      S.pending = true;
    } else if (m) {
      S.mix = m;
    }
    save();
    if (S.node === 'r1_welcome' && S.timeTravel) render();  // the line shows the mix's date
  } catch (e) {
    // mixes.json unreachable: the floor tries again
  } finally { fixing = false; }
}

boot();
})();
