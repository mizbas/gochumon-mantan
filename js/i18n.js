// ご注文は満タンで：ことばの切り替え（日本語／英語）
// コードの中の日本語は __("...")（ふつうの文字列）と __t`...${x}...`（埋め込みのある文字列）で包んであり、
// 英語のときは js/i18n-en.js の EN から訳を引く。訳がないときは日本語のまま出す。
// 英語の訳の中の {0} {1} … は、__t`` の ${} の中身（左から順）に置きかわる。
"use strict";
const LANG_KEY = "mantan.lang";
const LANG = (() => {
  try { const s = localStorage.getItem(LANG_KEY); if (s === "ja" || s === "en") return s; } catch(e){}
  const l = String(window.CG_LOCALE || navigator.language || "en").toLowerCase();
  return l.startsWith("ja") ? "ja" : "en";
})();
const IS_EN = LANG === "en";
document.documentElement.lang = LANG;
const I18N_JP = /[぀-ヿ㐀-鿿]/;
const I18N_MISS = new Set();
const I18N_EN = typeof EN === "object" ? EN : {};
function __(s){
  if (!IS_EN || typeof s !== "string") return s;
  const t = I18N_EN[s]; if (t != null) return t;
  if (I18N_JP.test(s)) I18N_MISS.add(s);
  return s;
}
function __t(strs, ...vals){
  const ja = () => strs.reduce((a, s, i) => a + s + (i < vals.length ? vals[i] : ""), "");
  if (!IS_EN) return ja();
  const key = strs.raw.join("{}"), t = I18N_EN[key];
  if (t == null){ I18N_MISS.add(key); return ja(); }
  return t.replace(/\{(\d+)\}/g, (m, k) => vals[+k] !== undefined ? vals[+k] : "");
}
function setLang(l){ try { localStorage.setItem(LANG_KEY, l); } catch(e){} location.reload(); }

// HTMLに直接書いてある日本語（見出し・ボタンなど）を置きかえる
// 要素の中に日本語の文字が直接あるとき、その要素の中身（innerHTML）まるごとを1つの訳にする
function i18nKey(html){ return html.replace(/\s+/g, " ").trim(); }
function translateDom(root){
  if (!IS_EN) return;
  const walk = el => {
    if (el.nodeType !== 1 || el.tagName === "SCRIPT" || el.tagName === "STYLE") return;
    ["placeholder", "title", "aria-label", "alt"].forEach(a => { const v = el.getAttribute(a); if (v && I18N_JP.test(v)) el.setAttribute(a, __(v)); });
    const own = [...el.childNodes].some(n => n.nodeType === 3 && I18N_JP.test(n.nodeValue));
    if (own){
      const key = i18nKey(el.innerHTML), t = I18N_EN[key];
      if (t != null){ el.innerHTML = t; return; }
      I18N_MISS.add(key);
    }
    [...el.children].forEach(walk);
  };
  walk(root);
}
{ const b = document.getElementById("langTog"); if (b){ b.textContent = IS_EN ? "English" : "日本語"; b.onclick = () => setLang(IS_EN ? "ja" : "en"); } }
if (IS_EN){
  document.title = __(document.title);
  translateDom(document.body);
}
