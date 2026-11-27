// ご注文は満タンで：今日の仕込み・友達と比べる・お客さん図鑑
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({"&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"}[c]));
const PD_WD = IS_EN ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] : ["日", "月", "火", "水", "木", "金", "土"];

/* ---------- 今日の仕込み（毎日1問、みんな同じ問題） ---------- */
// 曜日で難しさが変わる：月曜がいちばんやさしく、日曜がいちばん難しい
function prepDailyCh(){ const t = todayJST(), wd = new Date(Date.UTC(t.y, t.m-1, t.d)).getUTCDay(); return [9, 3, 4, 5, 6, 7, 8][wd]; }
function prepDailyWd(){ const t = todayJST(); return PD_WD[new Date(Date.UTC(t.y, t.m-1, t.d)).getUTCDay()]; }
function strSeed(s){ let h = 2166136261; for (let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % 1000000007; }
function prepDailyDef(){
  const key = todayKey(), c = prepDailyCh(), [k, e, hide, ice, clothN] = PREP_CH[c-1], cid = "pd:" + key;
  if (!prepCache[cid]) prepCache[cid] = prepGen(k, e, CAP, strSeed("mantan-" + key), mulberry, clothN || 0, !!hide, prepGx(PREP_CH[c-1]));
  { const g = prepCache[cid]; if (g && g.opt == null){ const o = hide ? null : prepSolve(g.st.map(b => b.slice()), CAP, 400000, g.cloth || null, true, prepExOf(g)); g.opt = o ? o.length : g.sol.length; } } // 今日の仕込みも、いちばん少ない手数を目安に
  const g = prepCache[cid];
  return {id: __("今日の仕込み"), pid: "pd", key, daily: true, mode: "prep", ch: c, n: 0, w: 1 + ((c - 1) % 9), colors: k, shelf: k, spare: e, seats: 0, guests: 0, pat: 60, goal: 0,
    hide: !!hide, ice: ice ? [2] : null, cloth: g && g.cloth ? g.cloth : null, lab: g && g.lab, caps: g && g.caps, drip: g && g.drip, prep: g, par: g ? (g.opt || g.sol.length) : 99, label: __t`${key.slice(5).replace("-", "/")}（${prepDailyWd()}）`};
}
const pdToday = () => { const pd = save.prepDaily; return pd && pd.key === todayKey() ? pd : null; };
function endPrepDaily(){
  running = false; sel = -1;
  const st = prepStars(); let pd = pdToday(); if (!pd) pd = save.prepDaily = {key: S.key, best: 0, st: 0, bonus: false};
  const prev = pd.best, newBest = !prev || prepMoves < prev; if (newBest) pd.best = prepMoves; pd.st = Math.max(pd.st || 0, st);
  let reward = 0; if (!pd.bonus){ pd.bonus = true; reward = 300 + 50*S.ch; save.wallet += reward; save.prepDailyClears = (save.prepDailyClears || 0) + 1; }
  { const h = save.prepDailyHist || (save.prepDailyHist = {}), cur = h[S.key] || {m: 0, st: 0}; cur.m = cur.m ? Math.min(cur.m, prepMoves) : prepMoves; cur.st = Math.max(cur.st, st); h[S.key] = cur;
    Object.keys(h).sort().slice(0, -30).forEach(k => delete h[k]); }
  countDay(); const newTr = checkTrophies(true); persist();
  $("resH").textContent = (prepMaster() ? __("👑 名人！ ") : "") + (newBest && prev ? __("今日の仕込み ベスト更新！") : __("今日の仕込み 完了！")); $("resMoney").textContent = __t`${prepMoves}手`;
  $("resGoal").innerHTML = __t`${S.label}・目安 ${S.par}手　今日のベスト ${pd.best}手` + (prepHelp ? __t`<br><small>助けを使ったので★は最大${prepStarCap()}つ</small>` : "");
  $("resStars").classList.remove("hidden"); $("resStars").innerHTML = [0,1,2].map(k => `<span class="${k < st ? "on" : ""}">★</span>`).join("");
  $("resList").innerHTML = [[__("かかった手数"), __t`${prepMoves}手`], [__("目安の手数"), __t`${S.par}手（以内で👑名人）`], ["★3", __t`${prepLine3()}手まで`], ["★2", __t`${prepLine2()}手まで`]].map(([a,b]) => `<li><span>${a}</span><b>${b}</b></li>`).join("");
  $("resEarned").innerHTML = `<div class="earned">` + (reward ? __t`今日はじめてのクリア！ 財布に <b>+${yen(reward)}</b>` : __t`今日のごほうびは受け取り済みです`) + __t`<br>明日はまた新しい1問が出ます。友達と手数を比べてみよう` + (newTr.length ? __t`<br>トロフィー：<b>${newTr.map(t => t.name).join(__("、"))}</b>` : "") + evAward(reward ? 2 : 0) + `</div>`;
  $("nextBtn").classList.remove("hidden"); $("nextBtn").disabled = false; $("nextBtn").textContent = __("記録をシェア"); resNext = null;
  setTimeout(() => { $("result").classList.remove("hidden"); play("fanfare", {gain:.55}); }, 500);
}

/* ---------- 友達と比べる（オンラインなし：記録コードを送り合う） ---------- */
const KPRE = "KURABE1-";
const okCos = (t, id, def) => COS.some(c => c.t === t && c.id === id) ? id : def;
function myCard(){
  const p = save.profile, k = todayKey(), d = (save.dailyHist || {})[k], q = pdToday();
  return {v: 1, id: p.id, shop: pShop(), name: pName(), g: p.g, wear: p.wear, acc: p.acc, fit: p.fit || "plain", rk: rankOf(save.total),
    st: Object.values(save.stars).reduce((a, b) => a + b, 0), ps: Object.keys(save.prep.stars).length,
    eb: save.endless.best || 0, el: save.endless.lv || 0, dk: d ? k : "", db: d ? d.best : 0, ds: d ? d.st : 0,
    qk: q && q.best ? k : "", qm: q ? q.best : 0, qs: q ? q.st : 0, tt: titleShown(), tr: favTrophies().map(t => t.id), t: Date.now()};
}
const cardCode = o => { const b = btoa(unescape(encodeURIComponent(JSON.stringify(o)))); return KPRE + b + "-" + sum(b) + "!"; };
const num = (v, max) => { v = Math.round(+v); return Number.isFinite(v) && v >= 0 ? Math.min(v, max) : 0; };
const day = v => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "";
function cleanCard(o){
  if (!o || typeof o !== "object" || typeof o.id !== "string" || !/^[A-Z0-9-]{3,12}$/.test(o.id)) return null;
  return {id: o.id, shop: sanitize(o.shop, 12) || __("名前のないお店"), name: sanitize(o.name, 10) || (IS_EN ? "Boss" : "店主"),
    g: num(o.g, GUESTS.length - 1), wear: num(o.wear, COLORS.length - 1), acc: okCos("acc", o.acc, "none"), fit: okCos("fit", o.fit, "plain"),
    rk: num(o.rk, 999), st: num(o.st, 999), ps: num(o.ps, 999), eb: num(o.eb, 1e9), el: num(o.el, 999),
    dk: day(o.dk), db: num(o.db, 1e8), ds: num(o.ds, 3), qk: day(o.qk), qm: num(o.qm, 9999), qs: num(o.qs, 3), tt: sanitize(o.tt, 16) || "", tr: Array.isArray(o.tr) ? o.tr.filter(id => TROPHIES.some(t => t.id === id)).slice(0, 3) : [], t: num(o.t, 1e14)};
}
function readCard(txt){
  const t = String(txt || "").replace(/\s+/g, ""), m = t.match(/KURABE1-([A-Za-z0-9+/=]+)-([0-9a-z]+)!/);
  if (!m || sum(m[1]) !== m[2]) return null;
  try { return cleanCard(JSON.parse(decodeURIComponent(escape(atob(m[1]))))); } catch(e){ return null; }
}
function shareText(kind){
  const c = myCard(), lines = [__t`${c.shop}（店主 ${c.name}）の記録`, __("ご注文は満タンで")];
  if (kind === "daily" || (!kind && c.dk)) lines.push(__t`今日の日替わり ${c.dk ? yen(c.db) + " " + "★".repeat(c.ds) : __("まだ")}`);
  if (kind === "pd" || (!kind && c.qk)) lines.push(__t`今日の仕込み ${c.qk ? c.qm + __("手 ") + "★".repeat(c.qs) : __("まだ")}`);
  if (kind === "endless" || !kind) lines.push(__t`エンドレス ベスト ${yen(c.eb)}（レベル${c.el}）`);
  lines.push("", __("↓ このメッセージをゲームの「友達と比べる」に貼ると、記録を並べて比べられます"), cardCode(c));
  return lines.join("\n");
}
// スマホなら共有メニュー（LINEなど）、それ以外はコピー
function shareMine(kind, btn){
  const t = shareText(kind), label = btn ? btn.textContent : "";
  const done = ok => { if (!btn) return; btn.textContent = ok ? __("コピーしました") : __("コピーできませんでした"); setTimeout(() => btn.textContent = label, 1800); };
  if (navigator.share && /iPhone|iPad|Android/i.test(navigator.userAgent)) return navigator.share({text: t}).catch(() => copyText(t).then(done));
  return copyText(t).then(done);
}
function addFriend(txt){
  const c = readCard(txt);
  if (!c) return [false, __("記録コードが見つかりませんでした。届いたメッセージをまるごと貼ってください")];
  if (c.id === save.profile.id) return [false, __("これは自分の記録です")];
  const f = save.friends || (save.friends = {}), had = f[c.id];
  if (had && had.t > c.t) return [false, __t`${c.name}さんの、もっと新しい記録がすでに入っています`];
  f[c.id] = c;
  const ids = Object.keys(f); if (ids.length > 30) ids.sort((a, b) => f[a].t - f[b].t).slice(0, ids.length - 30).forEach(id => delete f[id]);
  persist(); return [true, had ? __t`${c.name}さんの記録を新しくしました` : __t`${c.name}さん（${c.shop}）を追加しました`];
}
function ago(t){ const m = Math.max(0, Math.round((Date.now() - t)/60000)); return m < 60 ? __t`${m}分前` : m < 1440 ? __t`${Math.round(m/60)}時間前` : __t`${Math.round(m/1440)}日前`; }
function renderFriends(){
  const me = Object.assign(myCard(), {me: true}), k = todayKey(), all = [me].concat(Object.values(save.friends || {}));
  const board = (title, rows, fmt, empty) => {
    if (!rows.length) return `<div class="fr-b"><h3>${title}</h3><p class="fr-empty">${empty}</p></div>`;
    return `<div class="fr-b"><h3>${title}</h3>` + rows.map((c, i) => `<div class="fr-r${c.me ? " me" : ""}"><span class="fr-n">${i + 1}</span><canvas class="fr-av" width="64" height="64" data-i="${all.indexOf(c)}"></canvas><span class="fr-t"><b>${c.me ? __("あなた") : esc(c.name)}</b><small>${esc(c.shop)}</small></span><span class="fr-v">${fmt(c)}</span></div>`).join("") + `</div>`;
  };
  const daily = all.filter(c => c.dk === k && c.db > 0).sort((a, b) => b.db - a.db);
  const pd = all.filter(c => c.qk === k && c.qm > 0).sort((a, b) => a.qm - b.qm);
  const en = all.filter(c => c.eb > 0).sort((a, b) => b.eb - a.eb);
  const stars = all.slice().sort((a, b) => b.st - a.st || b.rk - a.rk);
  $("frBoards").innerHTML = (all.length === 1 ? __t`<p class="set-p" style="text-align:center">まだ友達がいません。「自分の記録を送る」で友達に送って、友達からも送ってもらおう。</p>` : "") +
    board(__t`今日の日替わり <small>${k.slice(5).replace("-", "/")}</small>`, daily, c => `${yen(c.db)}<small>${"★".repeat(c.ds)}</small>`, __("今日はまだだれも遊んでいません")) +
    board(__t`今日の仕込み <small>少ない手数が上</small>`, pd, c => __t`${c.qm}手<small>${"★".repeat(c.qs)}</small>`, __("今日はまだだれも解いていません")) +
    board(__("エンドレスのベスト"), en, c => `${yen(c.eb)}<small>Lv${c.el}</small>`, __("まだ記録がありません")) +
    board(__("ステージの★"), stars, c => __t`★${c.st}<small>ランク${c.rk}</small>`, "");
  $("frBoards").querySelectorAll("canvas.fr-av").forEach(cv2 => { const c = all[+cv2.dataset.i], x = cv2.getContext("2d"); x.clearRect(0, 0, 64, 64); x.save(); x.beginPath(); x.arc(32, 32, 32, 0, 7); x.clip(); drawAvatar(x, c, 32, 38, 26, 600); x.restore(); });
  const fr = Object.values(save.friends || {}).sort((a, b) => b.t - a.t);
  $("frList").innerHTML = fr.length ? __t`<div class="set-h">追加した友達（${fr.length}人）</div>` + fr.map(c => __t`<div class="fr-l"><span><b>${esc(c.name)}</b>（${esc(c.shop)}）${c.tt ? __t`<small>「${esc(c.tt)}」${(c.tr || []).map(id => (TROPHIES.find(t => t.id === id) || {}).ic || "").join("")}</small>` : ""}<small>${ago(c.t)}の記録</small></span><button data-id="${esc(c.id)}" aria-label="${esc(c.name)}さんを消す">消す</button></div>`).join("") : "";
  $("frList").querySelectorAll("button[data-id]").forEach(b => b.onclick = () => { delete save.friends[b.dataset.id]; persist(); play("pick", {gain:.3}); renderFriends(); });
}
function openFriends(){ audio(); $("frMsg").textContent = ""; $("frIn").value = ""; renderFriends(); renderWeek(); $("friendsOv").classList.remove("hidden"); $("friendsOv").querySelector(".card").scrollTop = 0; }
$("frShare").onclick = () => shareMine(null, $("frShare"));
$("frAdd").onclick = () => { const [ok, m] = addFriend($("frIn").value); $("frMsg").textContent = m; $("frMsg").classList.toggle("ng", !ok); if (ok){ $("frIn").value = ""; play("kira", {gain:.4}); checkTrophies(false); renderFriends(); } else play("bad", {gain:.3}); };
$("frClose").onclick = () => $("friendsOv").classList.add("hidden");
$("friendBtn").onclick = openFriends;

/* ---------- お客さん図鑑 ---------- */
const ZOO_TXT = [
  __("夜ふかしが得意。いつも同じ席に座りたがる"), __("大きな体で、注文はいつもゆっくり考える"), __("耳がいいので、栓の音で満タンに気づく"),
  __("雨の日によく来る、しずかなお客さん"), __("人なつっこくて、ほかのお客さんともすぐ仲よし"), __("見た目はこわいが、甘いジュースが大好き"),
  __("いたずら好き。たまに注文をころっと変えたくなる"), __("竹の色のお茶をいつか飲んでみたいらしい"), __("寒いところから来た。氷の入った瓶が好き"),
  __("ほっぺに何か入っている。ナッツのおやつが目当て"), __("雨上がりが大好き。歌がちょっとうるさい"), __("しましまの服が自慢。たくさん飲む"),
  __("もこもこで眠そう。数を数えるとすぐ寝てしまう"), __("お店の王様のつもりでいる。チップは気前がいい")];
const ZOO_TYPES = [["regular", __("常連さん")], ["critic", __("評論家")], ["rush", __("急ぎ")], ["vip", __("団体さん")], ["cock", __("レインボー")]];
function zooRec(g){ const z = save.zoo || (save.zoo = {}); return z[g] || (z[g] = {n: 0, ok: 0, ty: {}}); }
function zooSeen(s){ if (!s || s.g == null) return; zooRec(s.g).n++; }
function zooServed(s){ if (!s || s.g == null) return; const r = zooRec(s.g); r.ok++; ZOO_TYPES.forEach(([t]) => { if (s[t]) r.ty[t] = (r.ty[t] || 0) + 1; }); }
const zooStars = ok => ok >= 100 ? 3 : ok >= 30 ? 2 : ok >= 5 ? 1 : 0;
function openZoo(){
  audio(); const z = save.zoo || {}, met = GUESTS.filter((_, g) => z[g] && z[g].n > 0).length;
  $("zooSum").innerHTML = __t`出会ったお客さん <b>${met} / ${GUESTS.length}</b>　満足させた数で★が増えます（5人・30人・100人）`;
  $("zooList").innerHTML = GUESTS.map((_, g) => { const r = z[g], seen = r && r.n > 0, st = seen ? zooStars(r.ok) : 0;
    return `<div class="zoo-c${seen ? "" : " unk"}"><canvas width="120" height="110" data-g="${g}"></canvas><b>${seen ? GNAME[g] : __("？？？")}</b>` +
      (seen ? __t`<span class="zs">${"★".repeat(st)}${"☆".repeat(3 - st)}</span><small>来店 ${r.n}回・満足 ${r.ok}人</small><small class="zfav"><i style="background:${COLORS[FAVC[g]]}"></i>好きな色：${CNAME[FAVC[g]]}</small><p>${ZOO_TXT[g]}</p>` +
        `<div class="zt">${ZOO_TYPES.map(([t, n]) => `<span class="${r.ty[t] ? "on" : ""}" style="${r.ty[t] ? `background:${GTYPE[t === "cock" ? "cock" : t][1]}` : ""}">${n}</span>`).join("")}</div>`
        : __t`<small>まだ来たことがありません</small>`) + `</div>`; }).join("");
  $("zooList").querySelectorAll("canvas").forEach(cv2 => { const g = +cv2.dataset.g, x = cv2.getContext("2d"), seen = z[g] && z[g].n > 0;
    x.clearRect(0, 0, 120, 110); drawGuest(x, g, 60, 64, 42, "happy", 600);
    if (!seen){ x.save(); x.globalCompositeOperation = "source-in"; x.fillStyle = "rgba(70,50,38,.45)"; x.fillRect(0, 0, 120, 110); x.restore(); } });
  { const met = save.evMet || {}, ev = EVENTS.filter(e => met[e.id]);
    $("zooEv").innerHTML = __t`<div class="set-h">イベントのお客さん（${ev.length} / ${EVENTS.length}）</div>` + (ev.length ? `<div class="zoo-list">` + ev.map(e => __t`<div class="zoo-c"><canvas width="120" height="110" data-e="${e.id}"></canvas><b>${e.chara.name}</b><small>${e.name}・満足 ${met[e.id]}人</small><p>「${e.chara.line}」</p></div>`).join("") + `</div>` : __t`<p class="set-p">毎月のイベントのあいだだけ来る、特別なお客さんです。</p>`);
    $("zooEv").querySelectorAll("canvas").forEach(cv2 => { const x = cv2.getContext("2d"), e = EVENTS.find(q => q.id === cv2.dataset.e); x.clearRect(0, 0, 120, 110); evDrawChara(x, e, 60, 60, 40, "happy", 600); }); }
  $("zooOv").classList.remove("hidden"); $("zooOv").querySelector(".card").scrollTop = 0;
}
$("zooBtn").onclick = openZoo;
$("zooClose").onclick = () => $("zooOv").classList.add("hidden");

/* ---------- 看板メニュー（自分で決める2色の注文。たまに頼まれて代金1.5倍） ---------- */
const sigOpen = () => (save.stars["1-8"] || 0) >= 1;
function sigOn(){ const s = save.sig; return sigOpen() && Array.isArray(s) && s.length === 2 && s.every(c => Number.isInteger(c) && c >= 0 && c < S.colors); }
let sigPick = 0;
function renderSig(){
  const box = $("sigBox"); if (!box) return;
  if (!sigOpen()){ box.innerHTML = __t`<div class="set-h">看板メニュー</div><p class="set-p">1-8 をクリアすると、お店の看板メニュー（2色の注文）を決められます。</p>`; return; }
  const s = Array.isArray(save.sig) ? save.sig : null;
  const dot = c => `<span class="sigdot" style="background:${COLORS[c]}">${save.cb ? CNAME[c] : ""}</span>`;
  box.innerHTML = __t`<div class="set-h">看板メニュー</div><p class="set-p">決めた2色の注文が、ときどき来ます（その色があるステージで）。出すと代金1.5倍。</p>` +
    `<div class="sigcur">${s ? __t`${dot(s[0])}${dot(s[1])}<b>${CNAME[s[0]]}と${CNAME[s[1]]}</b>` : __("<b>まだ決めていません</b>")}</div>` +
    `<p class="set-p" style="margin:6px 0 2px">${sigPick === 0 ? __("1つめの色をえらぶ") : __("2つめの色をえらぶ")}</p><div class="sigpal">` +
    COLORS.map((col, c) => `<button style="background:${col}" data-c="${c}" aria-label="${CNAME[c]}">${save.cb ? CNAME[c] : ""}</button>`).join("") + `</div>` +
    (s ? __t`<div class="set-btns"><button id="sigClear">看板メニューをやめる</button></div>` : "");
  box.querySelectorAll(".sigpal button").forEach(b => b.onclick = () => { const c = +b.dataset.c;
    if (sigPick === 0){ save.sigDraft = c; sigPick = 1; } else { save.sig = [save.sigDraft, c]; delete save.sigDraft; sigPick = 0; persist(); play("kira", {gain:.4}); }
    play("pick", {gain:.3}); renderSig(); });
  const cl = $("sigClear"); if (cl) cl.onclick = () => { save.sig = null; sigPick = 0; persist(); renderSig(); };
}

/* ---------- 1週間のまとめ（日替わり・今日の仕込み） ---------- */
function weekDays(){ const out = [], now = Date.now() + 9*3600e3; for (let i=6;i>=0;i--){ const d = new Date(now - i*86400e3); out.push({key: `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,"0")}-${String(d.getUTCDate()).padStart(2,"0")}`, wd: PD_WD[d.getUTCDay()], md: `${d.getUTCMonth()+1}/${d.getUTCDate()}`}); } return out; }
function weekData(){
  const dh = save.dailyHist || {}, ph = save.prepDailyHist || {};
  return weekDays().map(d => ({...d, d: dh[d.key] || null, q: ph[d.key] || null}));
}
function renderWeek(){
  const w = weekData(), dn = w.filter(x => x.d && x.d.st >= 1).length, qn = w.filter(x => x.q && x.q.m).length;
  $("frWeek").innerHTML = __t`<p class="set-p" style="margin:0 0 6px">日替わり達成 <b>${dn}日</b>・今日の仕込み <b>${qn}日</b>（7日のうち）</p><table class="wk"><thead><tr><th></th>` + w.map(x => `<th>${x.md}<small>${x.wd}</small></th>`).join("") + `</tr></thead><tbody>` +
    __t`<tr><th>日替わり</th>` + w.map(x => `<td class="${x.d && x.d.st ? "ok" : ""}">${x.d ? "★".repeat(x.d.st) || __("・") : ""}</td>`).join("") + `</tr>` +
    __t`<tr><th>仕込み</th>` + w.map(x => `<td class="${x.q && x.q.m ? "ok" : ""}">${x.q && x.q.m ? x.q.m + __("手") : ""}</td>`).join("") + `</tr></tbody></table>`;
}
function weekText(){
  const w = weekData(), lines = [__t`${pShop()}（店主 ${pName()}）の1週間`, __t`ご注文は満タンで　${w[0].md}〜${w[6].md}`, ""];
  w.forEach(x => lines.push(__t`${x.md}(${x.wd}) 日替わり ${x.d ? yen(x.d.best) + " " + "★".repeat(x.d.st) : "—"}　仕込み ${x.q && x.q.m ? x.q.m + __("手") : "—"}`));
  const dn = w.filter(x => x.d && x.d.st >= 1).length, qn = w.filter(x => x.q && x.q.m).length;
  lines.push("", __t`日替わり達成 ${dn}日・今日の仕込み ${qn}日`, "", __("↓ ゲームの「友達と比べる」に貼ると、今日の記録を比べられます"), cardCode(myCard()));
  return lines.join("\n");
}
$("frWeekShare").onclick = () => { const b = $("frWeekShare"), t = weekText(), label = b.textContent;
  const done = ok => { b.textContent = ok ? __("コピーしました") : __("コピーできませんでした"); setTimeout(() => b.textContent = label, 1800); };
  if (navigator.share && /iPhone|iPad|Android/i.test(navigator.userAgent)) navigator.share({text: t}).catch(() => copyText(t).then(done)); else copyText(t).then(done); };
