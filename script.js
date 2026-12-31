(() => {
  const DEF = {
    title: "Happy New Year, Hyun", sub: "a few things I made for you for 2027",
    letters: [
      {
        t: "Open me first",
        b: "Hi, my favorite person.\n\nHappy, happy New Year!!\nAs we welcome another year. I hope this coming year brings you lots of happiness, good health, and everything your heart wishes for. I hope I still get to be part of your days and make more happy memories with you this year. More moments, late-night talks, gaming sesh, hang outss, gala heheh. Stay safe always and foreverrr, you better take care of yourself kasi bawal ka mawala sa 2027 ku 🫶 gumawa ako sarili ko website para maangas hehehehe"
      },
      { t: "When the clock strikes twelve", b: "12:00...\n\nIf you're reading this, then it's officially a new chapter na naman for all of us hehe. I hope you welcome this year with a happy heart and leave behind anything that made the past year a little difficult for you. Omg may pasok nanaman :<, anyway HAHAHAHAHA let's enjoy the moment muna. I just want you to know na I appreciate you more than you probably realize. Even the simplest things, like your random kwentos, your gift, your jokes, and the way you make ordinary days feel a little less ordinary, mean a lot to me. I hope you never forget how deserving you are of good things. So please be gentle with yourself, celebrate your little wins, and don't be too hard on yourself when things don't go as planned. Rooting for you alwaysss!! Andito lang ako, cheering for you from the sidelines (or baka katabi mo pa nga HAHAHA). 🤍." },
      { t: "My 2027 wishes for us", b: "Hmm, where do I even start? HAHAHA. I guess my biggest wish for us is that we never run out of reasons to enjoy each other's company. Sana kahit busy ang schedules natin or life gets a little hectic, we still find time for the little things. I wanna experience more firsts with you, discover new places, try random food spots, take silly pictures, make spontaneous plans, and collect memories that we'll randomly remember and laugh about someday. I also hope we get to see different sides of each other this year, even the makulit, sleepy, moody, and occasionally annoying ones HAHAHA. No pressure on what the future holds, let's just enjoy what we have and see where things take us. Also, praying we succeed sa defense, projects, exams, and more problems this year and upocoming years kasi its getting serious na rin. But I believe we can survive like we always do :) So ayun, here's to us and whatever 2027 has waiting for us. Hopefully, marami kang space sa calendar mo for me haaa jkkkkkkkk HAHAHHHAHAH." }
    ],
    photos: [
      { id: "photos/first-photo.webp", c: "" },
      { id: "photos/second-photo.webp", c: "" },
      { id: "photos/third-photo.webp", c: "" },
      { id: "photos/fourth-photo.webp", c: "" },
      { id: "photos/fifth-photo.webp", c: "" },
      { id: "photos/sixth-photo.webp", c: "" },
      { id: "photos/seventh-photo.webp", c: "" },
      { id: "photos/eighth-photo.webp", c: "" },
      { id: "photos/ninth-photo.webp", c: "" },
      { id: "photos/tenth-photo.webp", c: "" }
    ], song: null
  };
  function withDefaultPhotos(saved) {
    const list = Array.isArray(saved && saved.photos) ? saved.photos : [];
    const merged = DEF.photos.map((d, i) => { const p = list[i]; return p && p.id ? { id: p.id, c: p.c || "" } : { id: d.id, c: (p && p.c) || "" } });
    list.slice(DEF.photos.length).forEach(p => { if (p && p.id) merged.push({ id: p.id, c: p.c || "" }) });
    return merged;
  }
  let S = structuredClone(DEF), db = null, assets = null, canEdit = true, editing = false, tab = "home", slot = 0, songUrl = "", loadedVer = "", ready = false, openAt = -1;
  const $ = id => document.getElementById(id);
  function el(tag, props, ...kids) { const e = document.createElement(tag); for (const k in props || {}) { if (k.startsWith("on")) e[k] = props[k]; else if (k in e && k !== "list") e[k] = props[k]; else e.setAttribute(k, props[k]) } e.append(...kids.filter(x => x != null && x !== false)); return e }
  let tt; function toast(m) { $("toast").textContent = m; $("toast").hidden = false; clearTimeout(tt); tt = setTimeout(() => $("toast").hidden = true, 4200) }

  /* saving */
  let timer, chain = Promise.resolve(), dirty = false;
  function save() { if (!db) { if (ready) toast("Preview only: changes here aren't saved."); return } dirty = true; clearTimeout(timer); timer = setTimeout(flush, 600) }
  function flush() { clearTimeout(timer); const body = structuredClone(S); chain = chain.then(() => db.doc("gift/main").set(body)).then(() => { dirty = false }).catch(() => toast("Couldn't save. Check your connection and try again.")); return chain }

  /* music: letter songs, your song, or a built-in music box tune */
  const audio = new Audio(); audio.loop = true; let ac, boxTimer, playing = false, nodes = [];
  const LETTER_SONGS = ["songs/LeeHi - ONLY (Lyrics).mp3", "songs/Taylor Swift- Dress.mp3", "songs/oChampagne Coast.mp3"];
  function letterSong(i) { if (i === 0) return LETTER_SONGS[0]; if (i === 1) return LETTER_SONGS[1]; if (i === S.letters.length - 1) return LETTER_SONGS[2]; }
  const TUNE = [72, 76, 79, 83, 81, 79, 76, 0, 74, 77, 81, 84, 83, 81, 79, 0, 76, 79, 84, 88, 86, 84, 81, 79, 77, 76, 74, 79, 72, 0, 0, 0];
  function box() {
    let i = 0; ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    const note = (n, d, v) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = "triangle"; o.frequency.value = 440 * 2 ** ((n - 69) / 12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); nodes.push(o); if (nodes.length > 20) nodes.shift() };
    const step = () => { const n = TUNE[i % TUNE.length]; if (n) note(n, 1.3, .16); if (i % 8 === 0) note([48, 50, 45, 43][(i / 8) % 4], 2.6, .14); i++ }; step(); boxTimer = setInterval(step, 330)
  }
  function startAudio(url, restart) { if (audio.src !== new URL(url, location.href).href) audio.src = url; else if (restart) audio.currentTime = 0; audio.play().catch(() => { playing = false; toast("Tap Play song to start the music."); }) }
  function play(track, restart = true) { stop(); playing = true; if (track) startAudio(track, restart); else if (songUrl) startAudio(songUrl, restart); else if (S.song) { playing = false; toast("Your song is still loading. Tap Play song in a moment.") } else box() }
  function stop() { playing = false; audio.pause(); clearInterval(boxTimer); nodes.forEach(o => { try { o.stop() } catch (e) { } }); nodes = [] }
  async function loadSong() {
    const s = S.song; if (!db || !s || s.ver === loadedVer) return; loadedVer = s.ver;
    try {
      const parts = await Promise.all(Array.from({ length: s.n }, (_, i) => db.doc("song/" + s.ver + "-" + i).get()));
      const bin = atob(parts.map(p => p.data().d).join("")), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++)u[i] = bin.charCodeAt(i);
      songUrl = URL.createObjectURL(new Blob([u], { type: s.type })); audio.src = songUrl
    } catch (e) { loadedVer = ""; toast("The song didn't load. Reopen the page to retry.") }
  }
  $("songFile").onchange = async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    if (f.size > 8 * 1024 * 1024) return toast("That file is over 8 MB. Pick a smaller MP3.");
    stop(); songUrl = URL.createObjectURL(f); audio.src = songUrl;
    if (!db) { S.song = { name: f.name, ver: "local", n: 0, type: f.type }; render(); return toast("Song added for this visit only.") }
    toast("Saving your song. Keep this page open.");
    try {
      const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(",")[1]); r.onerror = no; r.readAsDataURL(f) });
      const ver = "v" + Date.now(), size = 200000, n = Math.ceil(data.length / size), old = S.song;
      for (let i = 0; i < n; i++)await db.doc("song/" + ver + "-" + i).set({ d: data.slice(i * size, (i + 1) * size) });
      S.song = { name: f.name.slice(0, 80), ver, n, type: f.type || "audio/mpeg" }; loadedVer = ver; await flush();
      if (old) for (let i = 0; i < old.n; i++)db.doc("song/" + old.ver + "-" + i).delete().catch(() => { });
      render(); toast("Song saved.")
    } catch (err) { toast("The song didn't save. Try a smaller MP3.") }
  };

  /* photos */
  function shrink(f) { return new Promise((ok, no) => { const img = new Image(), u = URL.createObjectURL(f); img.onload = () => { const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = el("canvas", { width: img.width * k, height: img.height * k }); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(b => b ? ok(b) : no(), "image/jpeg", .85) }; img.onerror = no; img.src = u }) }
  const src = id => id.startsWith("blob:") || id.startsWith("photos/") ? id : "/_blob/" + id;
  $("photoFile").onchange = async e => {
    const f = e.target.files[0], i = slot; e.target.value = ""; if (!f) return;
    try { const b = await shrink(f); if (assets) { toast("Adding your photo..."); S.photos[i].id = (await assets.upload(b)).id; save() } else { S.photos[i].id = URL.createObjectURL(b); toast("Photo added for this visit only.") } render(); toast("Photo added.") }
    catch (err) { toast("That photo didn't upload. Try a JPG or PNG.") }
  };

  /* screens */
  function burst() { for (let i = 0; i < 18; i++) { const s = el("span", { className: "spark", textContent: ["♥", "✦", "♥", "✧"][i % 4] }); const a = i / 18 * 6.283; s.style.cssText = `left:50%;top:38%;color:var(${i % 2 ? "--gold" : "--pink"});--x:${Math.cos(a) * 170}px;--y:${Math.sin(a) * 220}px`; document.body.append(s); setTimeout(() => s.remove(), 1300) } }
  function field(label, value, on, area) { const id = "f" + label.replace(/\W/g, ""); return el("div", {}, el("label", { htmlFor: id, textContent: label }), el(area ? "textarea" : "input", { id, value, rows: area ? 9 : undefined, oninput: e => { on(e.target.value); save() } })) }
  function openLetter(i) {
    openAt = i; const L = S.letters[i], sh = $("sheet"), track = letterSong(i); const close = () => { sh.hidden = true; openAt = -1; stop(); render() };
    const paper = editing ? el("div", {}, el("h2", { textContent: "Edit letter" }), field("Envelope title", L.t, v => L.t = v.slice(0, 60)), field("Letter", L.b, v => L.b = v.slice(0, 4000), true),
      el("div", { className: "row" }, el("button", { className: "btn", textContent: "Done", onclick: close }), S.letters.length > 1 && el("button", { className: "soft", textContent: "Delete letter", onclick: e => { if (e.target.dataset.sure) { S.letters.splice(i, 1); save(); close() } else { e.target.dataset.sure = 1; e.target.textContent = "Tap again to delete" } } })))
      : el("div", {}, el("div", { className: "paper" }, el("h2", { textContent: L.t }), el("p", { textContent: L.b })), el("div", { className: "row" }, el("button", { className: "btn", textContent: "Seal it again", onclick: close }), el("button", { className: "soft", textContent: "Pause song", onclick: e => { if (playing) { stop(); e.target.textContent = "Play song" } else { play(track, false); e.target.textContent = "Pause song" } } })));
    sh.replaceChildren(paper); sh.hidden = false; sh.scrollTop = 0; if (!editing) { play(track); burst() }
  }
  const HEART = '<svg class="heart" viewBox="0 0 100 92" aria-hidden="true"><path fill="#e8315f" d="M50 90C20 68 2 50 2 28 2 13 13 2 27 2c10 0 19 6 23 15C54 8 63 2 73 2c14 0 25 11 25 26 0 22-18 40-48 62z"/><text x="50" y="47" text-anchor="middle" font-family="Fraunces,serif" font-size="23" fill="#fff6f9">2027</text></svg>';
  function render() {
    const app = $("app"); let kids = [];
    if (tab === "home") {
      const h = el("div", {}); h.innerHTML = HEART; kids = [el("div", { className: "center" }, h,
        editing ? field("Big title", S.title, v => S.title = v.slice(0, 80)) : el("h1", { textContent: S.title }),
        editing ? field("Little line", S.sub, v => S.sub = v.slice(0, 100)) : el("p", { className: "sub", textContent: S.sub }),
        el("button", { className: "btn", textContent: "Open your letters", onclick: () => go("letters") }))]
    }
    if (tab === "letters") kids = [el("div", { className: "center" }, el("h2", { textContent: "My letters for you :>" }), el("p", { className: "sub", textContent: editing ? "tap one to rewrite it" : "tap mo yung heart, tapos lakasan mo yung sound mo hehe" })),
    ...S.letters.map((L, i) => el("button", { className: "env", onclick: () => openLetter(i) }, el("span", { className: "seal", textContent: "♥" }), el("span", { className: "t", textContent: L.t }))),
    editing && S.letters.length < 10 && el("button", { className: "soft", textContent: "Add a letter", onclick: () => { S.letters.push({ t: "A new letter", b: "" }); save(); render(); openLetter(S.letters.length - 1) } })];
    if (tab === "photos") kids = [el("div", { className: "center" }, el("h2", { textContent: "Us, U and me, Me & U :>" }), el("p", { className: "sub", textContent: editing ? "tap a frame to add a photo" : "tap a photo to see it bigger" })),
    el("div", { className: "grid" }, ...S.photos.map((p, i) => el("div", { className: "pol" },
      el("button", { "aria-label": "Photo " + (i + 1), onclick: () => { if (editing) { slot = i; $("photoFile").click() } else if (p.id) { $("sheet").replaceChildren(el("img", { className: "big", src: src(p.id), alt: p.c || "Our photo" }), el("p", { className: "sub center", textContent: p.c }), el("div", { className: "row" }, el("button", { className: "btn", textContent: "Close", onclick: () => $("sheet").hidden = true }))); $("sheet").hidden = false } } },
        p.id ? el("img", { src: src(p.id), alt: p.c || "Our photo" }) : (editing ? "+ Add photo" : "♥")),
      editing ? el("input", { id: "c" + i, value: p.c, placeholder: "caption", "aria-label": "Caption " + (i + 1), oninput: e => { p.c = e.target.value.slice(0, 60); save() } }) : el("p", { textContent: p.c || "memory " + (i + 1) })))),
    editing && S.photos.length < 16 && el("div", { className: "row" }, el("button", { className: "soft", textContent: "Add two more frames", onclick: () => { S.photos.push({ id: "", c: "" }, { id: "", c: "" }); save(); render() } }))];
    if (tab === "song") kids = [el("div", { className: "center" }, el("h2", { textContent: "Our song" }), el("p", { className: "sub", textContent: S.song ? S.song.name : "a little music box tune" }),
      el("div", { className: "row" }, el("button", { className: "btn", textContent: playing ? "Pause song" : "Play song", onclick: () => { playing ? stop() : play(undefined, false); render() } }), editing && el("button", { className: "soft", textContent: "Choose an MP3", onclick: () => $("songFile").click() })),
      el("p", { textContent: editing ? "Pick an MP3 or M4A from your phone, up to 8 MB. It plays each time a letter is opened." : "It plays each time you open a letter." }))];
    app.replaceChildren(...kids.filter(Boolean));
    $("nav").replaceChildren(...[["home", "Midnight"], ["letters", "Letters"], ["photos", "Photos"], ["song", "Song"]].map(([k, n]) => el("button", { textContent: n, "aria-current": tab === k ? "page" : "false", onclick: () => go(k) })))
  }
  function go(k) { tab = k; render(); scrollTo(0, 0) }
  render();
  (async () => {
    const c = window.claude; if (!c) { ready = true; return }
    const [d, a, u] = await Promise.all([c.use("db"), c.use("assets"), c.use("user")]);
    assets = a; const edit = u ? await u.canEdit() : false;
    canEdit = !!edit; if (!edit) editing = false;
    if (d) { db = d; db.doc("gift/main").onSnapshot(s => { if (s.exists && !dirty) { const saved = structuredClone(s.data()); S = { ...structuredClone(DEF), ...saved, photos: withDefaultPhotos(saved) }; loadSong(); const a = document.activeElement; if (!editing || !a || !/INPUT|TEXTAREA/.test(a.tagName)) if (openAt < 0) render() } }, () => toast("Couldn't load the saved gift. Reopen the page.")) }
    ready = true; render()
  })();
})();
