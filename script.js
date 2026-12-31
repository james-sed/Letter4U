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
      { id: "photos/first-photo.webp", c: "", n: "This is the first picture I took of us together virtually hehe..." },
      { id: "photos/second-photo.webp", c: "", n: "This is our latest picture together after playing a horror game :>..." },
      { id: "photos/third-photo.webp", c: "", n: "I love this picture since the moon is on top of us..." },
      { id: "photos/fourth-photo.webp", c: "", n: "Not gonna lie, i did not notice the heart in the middle when I screenshotted this, it looked really cool..." },
      { id: "photos/fifth-photo.webp", c: "", n: "One of my favorite pictures heheheheh alam mo na kung bakit..." },
      { id: "photos/sixth-photo.webp", c: "", n: "One of my favorite drawings that I made for you :))..." },
      { id: "photos/seventh-photo.webp", c: "", n: "Meteor gazing together while taking pictures AHHAHAH..." },
      { id: "photos/eighth-photo.webp", c: "", n: "Our roblox names toegther in one frame, wala lang hehe..." },
      { id: "photos/ninth-photo.webp", c: "", n: "A picture I took way back before, in secret hehe. Well most naman ng pictures ko dati in secret ko kinukuha..." },
      { id: "photos/tenth-photo.webp", c: "", n: "Our online photobooth <3333 HEHEHEHHEHEH..." }
    ]
  };
  function withDefaultPhotos(saved) {
    const list = Array.isArray(saved && saved.photos) ? saved.photos : [];
    const merged = DEF.photos.map((d, i) => { const p = list[i]; return { id: p && p.id ? p.id : d.id, c: (p && p.c) || "", n: (p && p.n) || d.n || "" } });
    list.slice(DEF.photos.length).forEach(p => { if (p && p.id) merged.push({ id: p.id, c: p.c || "", n: p.n || "" }) });
    return merged;
  }
  let S = structuredClone(DEF), db = null, assets = null, canEdit = true, editing = false, tab = "home", slot = 0, ready = false, openAt = -1;
  const $ = id => document.getElementById(id);
  function el(tag, props, ...kids) { const e = document.createElement(tag); for (const k in props || {}) { if (k.startsWith("on")) e[k] = props[k]; else if (k in e && k !== "list") e[k] = props[k]; else e.setAttribute(k, props[k]) } e.append(...kids.filter(x => x != null && x !== false)); return e }
  let tt; function toast(m) { $("toast").textContent = m; $("toast").hidden = false; clearTimeout(tt); tt = setTimeout(() => $("toast").hidden = true, 4200) }

  /* progress: letters opened, photos opened, gift opened (in memory only, so a refresh starts fresh) */
  let seenLetters = new Set(), seenPhotos = new Set(), giftOpened = false;
  try { localStorage.removeItem("letters4u:progress") } catch (e) { }
  function giftStatus() {
    const letterTotal = S.letters.length, letterDone = S.letters.filter((_, i) => seenLetters.has(i)).length;
    const photoIds = S.photos.map((p, i) => p.id ? i : -1).filter(i => i >= 0), photoDone = photoIds.filter(i => seenPhotos.has(i)).length;
    return { letterTotal, letterDone, photoTotal: photoIds.length, photoDone, unlocked: letterTotal > 0 && letterDone === letterTotal && photoIds.length > 0 && photoDone === photoIds.length };
  }

  /* saving */
  let timer, chain = Promise.resolve(), dirty = false;
  function save() { if (!db) { if (ready) toast("Preview only: changes here aren't saved."); return } dirty = true; clearTimeout(timer); timer = setTimeout(flush, 600) }
  function flush() { clearTimeout(timer); const body = structuredClone(S); chain = chain.then(() => db.doc("gift/main").set(body)).then(() => { dirty = false }).catch(() => toast("Couldn't save. Check your connection and try again.")); return chain }

  /* music: letter songs + the photos song, with a built-in music box tune as fallback */
  const audio = new Audio(); audio.loop = true; let ac, boxTimer, playing = false, nodes = [];
  const LETTER_SONGS = ["songs/LeeHi - ONLY (Lyrics).mp3", "songs/Taylor Swift- Dress.mp3", "songs/oChampagne Coast.mp3"];
  const PHOTO_SONG = "songs/JVKE & LE SSERAFIM & TXT - butterflies (feat. TAEHYUN of TOMORROW X TOGETHER & Kim Chaewon of LE SSERAFIM).mp3";
  function letterSong(i) { if (i === 0) return LETTER_SONGS[0]; if (i === 1) return LETTER_SONGS[1]; if (i === S.letters.length - 1) return LETTER_SONGS[2]; }
  const TUNE = [72, 76, 79, 83, 81, 79, 76, 0, 74, 77, 81, 84, 83, 81, 79, 0, 76, 79, 84, 88, 86, 84, 81, 79, 77, 76, 74, 79, 72, 0, 0, 0];
  function box() {
    let i = 0; ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    const note = (n, d, v) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = "triangle"; o.frequency.value = 440 * 2 ** ((n - 69) / 12); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d); nodes.push(o); if (nodes.length > 20) nodes.shift() };
    const step = () => { const n = TUNE[i % TUNE.length]; if (n) note(n, 1.3, .16); if (i % 8 === 0) note([48, 50, 45, 43][(i / 8) % 4], 2.6, .14); i++ }; step(); boxTimer = setInterval(step, 330)
  }
  function startAudio(url, restart) { if (audio.src !== new URL(url, location.href).href) audio.src = url; else if (restart) audio.currentTime = 0; audio.play().catch(() => { playing = false; toast("Tap Play song to start the music."); }) }
  function play(track, restart = true) { stop(); playing = true; if (track) startAudio(track, restart); else box() }
  function stop() { playing = false; audio.pause(); clearInterval(boxTimer); nodes.forEach(o => { try { o.stop() } catch (e) { } }); nodes = [] }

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
  let photoCloseTimer;
  function openLetter(i) {
    clearTimeout(photoCloseTimer);
    openAt = i; const L = S.letters[i], sh = $("sheet"), track = letterSong(i); const close = () => { sh.hidden = true; openAt = -1; stop(); render() };
    sh.className = "sheet";
    const paper = editing ? el("div", {}, el("h2", { textContent: "Edit letter" }), field("Envelope title", L.t, v => L.t = v.slice(0, 60)), field("Letter", L.b, v => L.b = v.slice(0, 4000), true),
      el("div", { className: "row" }, el("button", { className: "btn", textContent: "Done", onclick: close }), S.letters.length > 1 && el("button", { className: "soft", textContent: "Delete letter", onclick: e => { if (e.target.dataset.sure) { S.letters.splice(i, 1); save(); close() } else { e.target.dataset.sure = 1; e.target.textContent = "Tap again to delete" } } })))
      : el("div", {}, el("div", { className: "paper" }, el("h2", { textContent: L.t }), el("p", { textContent: L.b })), el("div", { className: "row" }, el("button", { className: "btn", textContent: "Seal it again", onclick: close }), el("button", { className: "soft", textContent: "Pause song", onclick: e => { if (playing) { stop(); e.target.textContent = "Play song" } else { play(track, false); e.target.textContent = "Pause song" } } })));
    sh.replaceChildren(paper); sh.hidden = false; sh.scrollTop = 0; if (!editing) { seenLetters.add(i); play(track); burst() }
  }
  function openPhoto(i) {
    const p = S.photos[i], sh = $("sheet"); if (!p || !p.id) return;
    clearTimeout(photoCloseTimer);
    seenPhotos.add(i);
    const note = p.n || "a little note about this picture...";
    sh.className = "sheet";
    sh.replaceChildren(
      el("div", { className: "memory" },
        el("img", { className: "big", src: src(p.id), alt: p.c || note || "Our photo" }),
        el("aside", { className: "note", "aria-label": "Note about this photo" },
          el("span", { className: "note-label", textContent: "little note" }),
          el("p", { textContent: note }))),
      el("div", { className: "row" }, el("button", { className: "btn", textContent: "Close", onclick: closePhoto })));
    sh.hidden = false; sh.scrollTop = 0;
    void sh.offsetWidth;
    sh.classList.add("photo-view");
  }
  function closePhoto() {
    const sh = $("sheet"); if (sh.hidden || sh.classList.contains("closing")) return;
    sh.classList.add("closing");
    clearTimeout(photoCloseTimer);
    const wait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300;
    photoCloseTimer = setTimeout(() => { sh.hidden = true; sh.className = "sheet"; sh.replaceChildren(); }, wait);
  }
  const GIFT_BOX_SVG = `<svg viewBox="0 0 180 150" aria-hidden="true">
    <defs>
      <linearGradient id="giftBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5c8a"/><stop offset="1" stop-color="#c81e4c"/></linearGradient>
      <linearGradient id="giftLid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7aa3"/><stop offset="1" stop-color="#e8315f"/></linearGradient>
      <linearGradient id="giftGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe39b"/><stop offset="1" stop-color="#f2b93b"/></linearGradient>
    </defs>
    <ellipse cx="90" cy="141" rx="60" ry="7" fill="rgba(0,0,0,.3)"/>
    <g class="gift-body">
      <rect x="34" y="72" width="112" height="64" rx="8" fill="url(#giftBody)"/>
      <rect x="82" y="72" width="16" height="64" fill="url(#giftGold)"/>
      <rect x="34" y="96" width="112" height="11" fill="url(#giftGold)"/>
      <rect x="42" y="78" width="7" height="52" rx="3.5" fill="rgba(255,255,255,.18)"/>
    </g>
    <g class="gift-lid">
      <rect x="24" y="44" width="132" height="28" rx="9" fill="url(#giftLid)"/>
      <rect x="82" y="44" width="16" height="28" fill="url(#giftGold)"/>
      <path d="M90 44 C74 20 48 22 52 38 C55 49 76 47 90 44 Z" fill="url(#giftGold)"/>
      <path d="M90 44 C106 20 132 22 128 38 C125 49 104 47 90 44 Z" fill="url(#giftGold)"/>
      <path d="M84 46 L71 61 M96 46 L109 61" stroke="#f2b93b" stroke-width="4" stroke-linecap="round" fill="none"/>
      <circle cx="90" cy="44" r="7" fill="#f2b93b"/>
    </g>
  </svg>`;
  const BOUQUET_SVG = `<svg class="bouquet-svg" viewBox="0 0 220 250" aria-hidden="true">
    <defs>
      <linearGradient id="wrapGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb3cd"/><stop offset="1" stop-color="#e8315f"/></linearGradient>
      <linearGradient id="wrapGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe39b"/><stop offset="1" stop-color="#f2b93b"/></linearGradient>
      <linearGradient id="leafGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fd193"/><stop offset="1" stop-color="#3f7d57"/></linearGradient>
    </defs>
    <g fill="none" stroke="#4c8a5f" stroke-width="4" stroke-linecap="round">
      <path d="M110 226 C108 190 108 120 110 62"/>
      <path d="M110 226 C102 185 82 140 66 98"/>
      <path d="M110 226 C120 185 140 140 154 98"/>
      <path d="M110 226 C108 195 96 165 86 140"/>
      <path d="M110 226 C114 195 128 165 138 138"/>
    </g>
    <g fill="url(#leafGrad)">
      <ellipse cx="80" cy="118" rx="8" ry="20" transform="rotate(-38 80 118)"/>
      <ellipse cx="142" cy="118" rx="8" ry="20" transform="rotate(38 142 118)"/>
      <ellipse cx="68" cy="140" rx="6" ry="16" transform="rotate(-62 68 140)"/>
      <ellipse cx="154" cy="138" rx="6" ry="16" transform="rotate(62 154 138)"/>
      <ellipse cx="96" cy="80" rx="6" ry="15" transform="rotate(-30 96 80)"/>
      <ellipse cx="126" cy="80" rx="6" ry="15" transform="rotate(30 126 80)"/>
    </g>
    <path d="M46 122 L174 122 L122 240 Q110 246 98 240 Z" fill="#ffd3e1"/>
    <path d="M46 122 L110 150 L98 240 Q92 237 88 228 Z" fill="url(#wrapGrad)"/>
    <path d="M174 122 L110 150 L122 240 Q128 237 132 228 Z" fill="#e8315f"/>
    <path d="M46 122 L110 150 L174 122 Z" fill="#fff6f9" opacity=".35"/>
    <path d="M96 206 Q110 214 124 206 L126 216 Q110 224 94 216 Z" fill="url(#wrapGold)"/>
    <path d="M110 210 C98 200 86 206 92 214 C96 219 104 215 110 210 Z" fill="url(#wrapGold)"/>
    <path d="M110 210 C122 200 134 206 128 214 C124 219 116 215 110 210 Z" fill="url(#wrapGold)"/>
    <circle cx="110" cy="210" r="4" fill="#f2b93b"/>
    <g transform="translate(84 136)"><g class="flower f4">
      <ellipse cx="0" cy="-10" rx="6" ry="10" fill="#fff6f9"/><ellipse cx="0" cy="-10" rx="6" ry="10" fill="#fff6f9" transform="rotate(60)"/><ellipse cx="0" cy="-10" rx="6" ry="10" fill="#fff6f9" transform="rotate(120)"/><ellipse cx="0" cy="-10" rx="6" ry="10" fill="#fff6f9" transform="rotate(180)"/><ellipse cx="0" cy="-10" rx="6" ry="10" fill="#fff6f9" transform="rotate(240)"/><ellipse cx="0" cy="-10" rx="6" ry="10" fill="#fff6f9" transform="rotate(300)"/>
      <circle r="6" fill="#ff8fb8"/>
    </g></g>
    <g transform="translate(138 138)"><g class="flower f5">
      <ellipse cx="0" cy="-10" rx="6" ry="10" fill="#ff9f80"/><ellipse cx="0" cy="-10" rx="6" ry="10" fill="#ff9f80" transform="rotate(60)"/><ellipse cx="0" cy="-10" rx="6" ry="10" fill="#ff9f80" transform="rotate(120)"/><ellipse cx="0" cy="-10" rx="6" ry="10" fill="#ff9f80" transform="rotate(180)"/><ellipse cx="0" cy="-10" rx="6" ry="10" fill="#ff9f80" transform="rotate(240)"/><ellipse cx="0" cy="-10" rx="6" ry="10" fill="#ff9f80" transform="rotate(300)"/>
      <circle r="6" fill="#ffe39b"/>
    </g></g>
    <g transform="translate(66 96)"><g class="flower f2">
      <ellipse cx="0" cy="-13" rx="6" ry="11" fill="#ffe39b"/><ellipse cx="0" cy="-13" rx="6" ry="11" fill="#ffd166" transform="rotate(45)"/><ellipse cx="0" cy="-13" rx="6" ry="11" fill="#ffe39b" transform="rotate(90)"/><ellipse cx="0" cy="-13" rx="6" ry="11" fill="#ffd166" transform="rotate(135)"/><ellipse cx="0" cy="-13" rx="6" ry="11" fill="#ffe39b" transform="rotate(180)"/><ellipse cx="0" cy="-13" rx="6" ry="11" fill="#ffd166" transform="rotate(225)"/><ellipse cx="0" cy="-13" rx="6" ry="11" fill="#ffe39b" transform="rotate(270)"/><ellipse cx="0" cy="-13" rx="6" ry="11" fill="#ffd166" transform="rotate(315)"/>
      <circle r="6.5" fill="#e8315f"/><circle r="2.5" fill="#ffd166" opacity=".8"/>
    </g></g>
    <g transform="translate(154 96)"><g class="flower f3">
      <ellipse cx="0" cy="-13" rx="6" ry="11" fill="#d9a7ff"/><ellipse cx="0" cy="-13" rx="6" ry="11" fill="#e7c6ff" transform="rotate(60)"/><ellipse cx="0" cy="-13" rx="6" ry="11" fill="#d9a7ff" transform="rotate(120)"/><ellipse cx="0" cy="-13" rx="6" ry="11" fill="#e7c6ff" transform="rotate(180)"/><ellipse cx="0" cy="-13" rx="6" ry="11" fill="#d9a7ff" transform="rotate(240)"/><ellipse cx="0" cy="-13" rx="6" ry="11" fill="#e7c6ff" transform="rotate(300)"/>
      <circle r="6.5" fill="#ffd166"/>
    </g></g>
    <g transform="translate(110 58)"><g class="flower f1">
      <ellipse cx="0" cy="-15" rx="9" ry="13" fill="#ff8fb8"/><ellipse cx="0" cy="-15" rx="9" ry="13" fill="#ff8fb8" transform="rotate(60)"/><ellipse cx="0" cy="-15" rx="9" ry="13" fill="#ff8fb8" transform="rotate(120)"/><ellipse cx="0" cy="-15" rx="9" ry="13" fill="#ff8fb8" transform="rotate(180)"/><ellipse cx="0" cy="-15" rx="9" ry="13" fill="#ff8fb8" transform="rotate(240)"/><ellipse cx="0" cy="-15" rx="9" ry="13" fill="#ff8fb8" transform="rotate(300)"/>
      <ellipse cx="0" cy="-8" rx="6" ry="8" fill="#ffb3cd" transform="rotate(30)"/><ellipse cx="0" cy="-8" rx="6" ry="8" fill="#ffb3cd" transform="rotate(102)"/><ellipse cx="0" cy="-8" rx="6" ry="8" fill="#ffb3cd" transform="rotate(174)"/><ellipse cx="0" cy="-8" rx="6" ry="8" fill="#ffb3cd" transform="rotate(246)"/><ellipse cx="0" cy="-8" rx="6" ry="8" fill="#ffb3cd" transform="rotate(318)"/>
      <circle r="8" fill="#ffd166"/><circle r="3.5" fill="#f2b93b"/>
    </g></g>
  </svg>`;
  const CHOCO_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="chocoGrad" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#b3764f"/><stop offset=".55" stop-color="#6b3a24"/><stop offset="1" stop-color="#3d1b10"/></radialGradient></defs></svg>`;
  const CHOCO_SVG = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="url(#chocoGrad)"/><path d="M8 17 C13 11 22 10 28 14" stroke="#ffd166" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".9"/><path d="M13 25 C18 21 25 21 31 25" stroke="#ff8fb8" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".85"/><circle cx="14" cy="11" r="3" fill="rgba(255,255,255,.28)"/></svg>`;
  const FINAL_NOTE = "Thank you for the memories this 2026, Hyun";
  function addGiftArt(stage) {
    const bouquet = el("div", { className: "bouquet" }); bouquet.innerHTML = BOUQUET_SVG; stage.append(bouquet);
    stage.insertAdjacentHTML("beforeend", CHOCO_DEFS);
    [1, 2, 3, 4, 5, 6, 7, 8].forEach(n => { const c = el("span", { className: "choco c" + n }); c.innerHTML = `<span class="choco-in">${CHOCO_SVG}</span>`; stage.append(c) });
    [1, 2, 3, 4, 5].forEach(n => stage.append(el("span", { className: "sparkle s" + n, textContent: n % 2 ? "✦" : "♥" })));
    const boxBtn = el("button", { type: "button", className: "gift-box" });
    boxBtn.innerHTML = GIFT_BOX_SVG + '<span class="gift-lock" aria-hidden="true">🔒</span>';
    stage.append(boxBtn);
    return boxBtn;
  }
  let cinemaKeyHandler = null;
  function closeGiftCinema() {
    const cinema = $("giftCinema"); if (!cinema || cinema.classList.contains("closing")) return;
    cinema.classList.add("closing");
    if (cinemaKeyHandler) { document.removeEventListener("keydown", cinemaKeyHandler); cinemaKeyHandler = null; }
    const wait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450;
    setTimeout(() => { cinema.remove(); document.body.classList.remove("cinema-on"); render(); }, wait);
  }
  function openGiftCinema() {
    document.querySelectorAll(".gift-cinema").forEach(x => x.remove());
    const cinema = el("div", { className: "gift-cinema", id: "giftCinema", role: "dialog", "aria-modal": "true", "aria-label": "A bouquet for you" });
    cinema.innerHTML = `<div class="cinema-beam" aria-hidden="true"></div><div class="cinema-lamp" aria-hidden="true"></div>`;
    const stage = el("div", { className: "gift-stage cinema-stage" });
    const boxBtn = addGiftArt(stage);
    boxBtn.setAttribute("aria-hidden", "true"); boxBtn.tabIndex = -1; boxBtn.style.pointerEvents = "none";
    stage.append(el("p", { className: "gift-final", textContent: FINAL_NOTE }));
    cinema.append(stage, el("button", { type: "button", className: "soft cinema-close", textContent: "Close", onclick: closeGiftCinema }));
    document.body.append(cinema);
    document.body.classList.add("cinema-on");
    cinemaKeyHandler = e => { if (e.key === "Escape") closeGiftCinema() };
    document.addEventListener("keydown", cinemaKeyHandler);
    const readyWait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 5200;
    setTimeout(() => { const btn = cinema.querySelector(".cinema-close"); if (cinema.isConnected && btn) btn.classList.add("ready") }, readyWait);
  }
  function giftWidget() {
    const st = giftStatus(), opened = st.unlocked && giftOpened;
    const wrap = el("div", { className: "gift" + (st.unlocked ? " unlocked" : " locked") + (opened ? " open" : "") });
    const stage = el("div", { className: "gift-stage" });
    const boxBtn = addGiftArt(stage);
    boxBtn.setAttribute("aria-label", st.unlocked ? (opened ? "Replay your gift" : "Open your gift") : "Gift box locked");
    if (opened) stage.append(el("p", { className: "gift-final", textContent: FINAL_NOTE }));
    boxBtn.onclick = () => {
      if (!st.unlocked) {
        boxBtn.classList.remove("shake"); void boxBtn.offsetWidth; boxBtn.classList.add("shake");
        clearTimeout(boxBtn._shake); boxBtn._shake = setTimeout(() => boxBtn.classList.remove("shake"), 600);
        toast("ENGGGKKKK open mo muna yung letters and photos hehe 💌 " + st.letterDone + "/" + st.letterTotal + " letters · " + st.photoDone + "/" + st.photoTotal + " photos");
        return;
      }
      giftOpened = true;
      openGiftCinema();
    };
    wrap.append(stage);
    if (!st.unlocked) {
      wrap.append(el("p", { className: "gift-hint", textContent: "Open all the letters and photos to unlock your gift" }));
      wrap.append(el("p", { className: "gift-progress", textContent: "Letters " + st.letterDone + "/" + st.letterTotal + " · Photos " + st.photoDone + "/" + st.photoTotal }));
    } else if (!opened) wrap.append(el("p", { className: "gift-hint", textContent: "Your gift is ready — tap the box!" }));
    else wrap.append(el("p", { className: "gift-hint", textContent: "A little bouquet for you 💐" }));
    return wrap;
  }
  const HEART = '<svg class="heart" viewBox="0 0 100 92" aria-hidden="true"><path fill="#e8315f" d="M50 90C20 68 2 50 2 28 2 13 13 2 27 2c10 0 19 6 23 15C54 8 63 2 73 2c14 0 25 11 25 26 0 22-18 40-48 62z"/><text x="50" y="47" text-anchor="middle" font-family="Fraunces,serif" font-size="23" fill="#fff6f9">2027</text></svg>';
  function render() {
    const app = $("app"); let kids = [];
    if (tab === "home") {
      const h = el("div", {}); h.innerHTML = HEART; kids = [el("div", { className: "center" }, h,
        editing ? field("Big title", S.title, v => S.title = v.slice(0, 80)) : el("h1", { textContent: S.title }),
        editing ? field("Little line", S.sub, v => S.sub = v.slice(0, 100)) : el("p", { className: "sub", textContent: S.sub }),
        el("button", { className: "btn", textContent: "Open your letters", onclick: () => go("letters") })), giftWidget()]
    }
    if (tab === "letters") kids = [el("div", { className: "center" }, el("h2", { textContent: "My letters for you :>" }), el("p", { className: "sub", textContent: editing ? "tap one to rewrite it" : "tap mo yung heart, tapos lakasan mo yung sound mo hehe" })),
    ...S.letters.map((L, i) => el("button", { className: "env", onclick: () => openLetter(i) }, el("span", { className: "seal", textContent: "♥" }), el("span", { className: "t", textContent: L.t }))),
    editing && S.letters.length < 10 && el("button", { className: "soft", textContent: "Add a letter", onclick: () => { S.letters.push({ t: "A new letter", b: "" }); save(); render(); openLetter(S.letters.length - 1) } })];
    if (tab === "photos") kids = [el("div", { className: "center" }, el("h2", { textContent: "Us, U and me, Me & U :>" }), el("p", { className: "sub", textContent: editing ? "tap a frame to add a photo" : "tap mo yung photo, there's a note :>" })),
    el("div", { className: "grid" }, ...S.photos.map((p, i) => el("div", { className: "pol" },
      el("button", { "aria-label": "Photo " + (i + 1), onclick: () => { if (editing) { slot = i; $("photoFile").click() } else if (p.id) openPhoto(i) } },
        p.id ? el("img", { src: src(p.id), alt: p.c || "Our photo" }) : (editing ? "+ Add photo" : "♥")),
      editing ? el("input", { id: "c" + i, value: p.c, placeholder: "caption", "aria-label": "Caption " + (i + 1), oninput: e => { p.c = e.target.value.slice(0, 60); save() } }) : el("p", { textContent: p.c || "memory " + (i + 1) })))),
    editing && S.photos.length < 16 && el("div", { className: "row" }, el("button", { className: "soft", textContent: "Add two more frames", onclick: () => { S.photos.push({ id: "", c: "" }, { id: "", c: "" }); save(); render() } }))];
    app.replaceChildren(...kids.filter(Boolean));
    $("nav").replaceChildren(...[["home", "Midnight"], ["letters", "Letters"], ["photos", "Photos"]].map(([k, n]) => el("button", { textContent: n, "aria-current": tab === k ? "page" : "false", onclick: () => go(k) })))
  }
  function go(k) {
    /* the photos song plays only while in the Photos section: starts over each time you come back, stops on Letters or Midnight */
    if (k === "photos" && tab !== "photos") play(PHOTO_SONG);
    else if (k !== "photos" && tab === "photos") stop();
    tab = k; render(); scrollTo(0, 0)
  }
  render();
  (async () => {
    const c = window.claude; if (!c) { ready = true; return }
    const [d, a, u] = await Promise.all([c.use("db"), c.use("assets"), c.use("user")]);
    assets = a; const edit = u ? await u.canEdit() : false;
    canEdit = !!edit; if (!edit) editing = false;
    if (d) { db = d; db.doc("gift/main").onSnapshot(s => { if (s.exists && !dirty) { const saved = structuredClone(s.data()); S = { ...structuredClone(DEF), ...saved, photos: withDefaultPhotos(saved) }; const a = document.activeElement; if (!editing || !a || !/INPUT|TEXTAREA/.test(a.tagName)) if (openAt < 0) render() } }, () => toast("Couldn't load the saved gift. Reopen the page.")) }
    ready = true; render()
  })();
})();
