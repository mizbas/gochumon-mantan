// ご注文は満タンで：ゲームのデータ（色・ワールド・ステージ・ショップの品・ほうびなど）
"use strict";
// CrazyGames版：季節イベント・オフライン用のしくみ・外部URLを使わない
const CG = true;
const $ = id => document.getElementById(id);
const COLORS = ["#e63946","#f6c945","#3a6ee8","#2fae74","#f06aa8","#9b5de5","#f4842d","#3cc6e4"];
const CNAME  = [__("赤"),__("黄"),__("青"),__("緑"),__("桃"),__("紫"),__("橙"),__("水")];
const CAP = 4;

/* ステージ表：色数・注文の本数・席・お客さんの人数・待てる時間(秒)・棚の瓶・空き瓶・目標・？の色・急ぎの客の割合 */
const WORLDS = [
  {w:1, name:__("夜のソーダスタンド"), note:""},
  {w:2, name:__("昼下がりのカフェ"), note:__("瓶の下のほうの色が「？」で隠れています。上の色を注ぎ出すと見えます。")},
  {w:3, name:__("夏祭りの屋台"),   note:__("「急ぎ」のお客さんが来ます。待てる時間は短いけれど、代金は1.4倍。")},
  {w:4, name:__("雪山のロッジ"),   note:__("ときどき<b>寒波</b>が来て、瓶が1本凍ります。凍った瓶は注ぐことも注がれることもできません（3秒前に「寒波が来る！」と出るので、中身を注ぎ出して逃がすこともできます）。12秒で溶けます（氷の数字は残りの秒数）。満タン瓶を渡すたびに4秒早まります。")},
  {w:6, name:__("ホテルのラウンジ"), note:__("棚の端に<b>レインボーグラス</b>があります。レインボードリンクの注文（ピンクの「レインボー」札のお客さん）が来たら、グラスに<b>下から順に1杯ずつ</b>注いで重ねます。注げるのはグラスの下に出る「次：〇〇」の色だけです。注文どおりに重ねると自動でお出しして、高い代金がもらえます。注文が来るまでグラスは使えません。")},
  {w:7, name:__("屋上のジュースガーデン"), note:__("棚に<b>ドリンクジャグ</b>があります。ジャグには<b>8杯（瓶2本分）</b>入り、1色で満タンにすると栓がされて、その色の注文を<b>2人分</b>出せます。ジャグから出すと<b>ジャグ出しボーナス</b>（代金1.3倍）。どの色をためるか見きわめよう。")},
  {w:8, name:__("からくり時計の喫茶店"), note:__("<b>カギのかかった瓶</b>があります。カギと同じ色の瓶を満タンにすると開きます（30秒たっても開きます）。ときどき別の瓶にもカギがかかります（3秒前に予告）。開くまでは注ぐことも注がれることもできません。")},
  {w:9, name:__("月夜の灯台カフェ"), note:__("ときどき<b>停電</b>します。暗い間は瓶の色が見えません。<b>灯台の光</b>が当たった瓶だけ色が見えます。停電の前に色を覚えておこう。後半はこれまでのお店のしかけが勢ぞろいします。")},
  {w:5, name:__("港町のパーラー"), note:__("仕入れは回数に限りがあります（残り回数は仕入れ台に表示）。「団体さん」は2色を2本ずつ、満タン瓶4本の大口注文で、待てる時間は長く、代金は2倍。")},
];
WORLDS.sort((a, b) => a.w - b.w);
const STAGES = [
  {w:1, colors:3, ord:[1,1], seats:2, guests:6,  pat:60, shelf:3, spare:2, goal:800},
  {w:1, colors:3, ord:[1,2], seats:2, guests:8,  pat:55, shelf:3, spare:2, goal:1600},
  {w:1, colors:4, ord:[1,2], seats:3, guests:9,  pat:52, shelf:4, spare:2, goal:1800},
  {w:1, colors:4, ord:[1,2], seats:3, guests:10, pat:50, shelf:4, spare:2, goal:2000},
  {w:1, colors:5, ord:[1,2], seats:3, guests:10, pat:46, shelf:5, spare:2, goal:2300},
  {w:1, colors:5, ord:[1,3], seats:3, guests:11, pat:48, shelf:5, spare:2, goal:2600},
  {w:1, colors:6, ord:[1,3], seats:3, guests:11, pat:52, shelf:6, spare:2, goal:2800},
  {w:1, colors:6, ord:[2,3], seats:3, guests:10, pat:58, shelf:6, spare:2, goal:3300},
  {w:2, colors:4, ord:[1,2], seats:3, guests:8,  pat:58, shelf:4, spare:2, goal:1500, hide:true},
  {w:2, colors:4, ord:[1,2], seats:3, guests:9,  pat:56, shelf:4, spare:2, goal:1700, hide:true},
  {w:2, colors:5, ord:[1,2], seats:3, guests:9,  pat:55, shelf:5, spare:2, goal:1900, hide:true},
  {w:2, colors:5, ord:[1,2], seats:3, guests:10, pat:54, shelf:5, spare:2, goal:2200, hide:true},
  {w:2, colors:5, ord:[1,3], seats:3, guests:10, pat:55, shelf:5, spare:2, goal:2400, hide:true},
  {w:2, colors:6, ord:[1,3], seats:3, guests:10, pat:57, shelf:6, spare:2, goal:2700, hide:true},
  {w:2, colors:6, ord:[1,3], seats:3, guests:11, pat:57, shelf:6, spare:2, goal:2800, hide:true},
  {w:2, colors:6, ord:[2,3], seats:3, guests:9,  pat:70, shelf:6, spare:2, goal:3100, hide:true},
  {w:3, colors:5, ord:[1,2], seats:3, guests:9,  pat:52, shelf:5, spare:2, goal:2400, rush:.25},
  {w:3, colors:5, ord:[1,2], seats:3, guests:10, pat:50, shelf:5, spare:2, goal:2900, rush:.3},
  {w:3, colors:6, ord:[1,2], seats:3, guests:10, pat:52, shelf:6, spare:2, goal:3100, rush:.3},
  {w:3, colors:6, ord:[1,3], seats:3, guests:10, pat:54, shelf:6, spare:2, goal:3300, rush:.3},
  {w:3, colors:6, ord:[1,3], seats:3, guests:11, pat:56, shelf:6, spare:2, goal:3600, rush:.3, hide:true},
  {w:3, colors:7, ord:[1,3], seats:3, guests:11, pat:56, shelf:7, spare:2, goal:4100, rush:.3},
  {w:3, colors:7, ord:[1,3], seats:3, guests:12, pat:58, shelf:7, spare:2, goal:4400, rush:.35, hide:true},
  {w:3, colors:7, ord:[2,3], seats:3, guests:11, pat:64, shelf:7, spare:2, goal:4800, rush:.35, hide:true},
  {w:4, colors:5, ord:[1,2], seats:3, guests:9,  pat:56, shelf:5, spare:2, goal:2700, ice:[1]},
  {w:4, colors:5, ord:[1,2], seats:3, guests:10, pat:55, shelf:5, spare:2, goal:2900, ice:[2]},
  {w:4, colors:6, ord:[1,2], seats:3, guests:10, pat:56, shelf:6, spare:2, goal:3000, ice:[2]},
  {w:4, colors:6, ord:[1,3], seats:3, guests:10, pat:62, shelf:6, spare:2, goal:3200, ice:[1,2]},
  {w:4, colors:6, ord:[1,3], seats:3, guests:11, pat:58, shelf:6, spare:2, goal:3400, ice:[2], hide:true},
  {w:4, colors:7, ord:[1,3], seats:3, guests:11, pat:58, shelf:7, spare:2, goal:3600, ice:[1,2]},
  {w:4, colors:7, ord:[1,3], seats:3, guests:11, pat:58, shelf:7, spare:2, goal:3800, ice:[2,2], rush:.3},
  {w:4, colors:7, ord:[2,3], seats:3, guests:10, pat:66, shelf:7, spare:2, goal:4000, ice:[2,3], hide:true},
  {w:5, colors:5, ord:[1,2], seats:3, guests:9,  pat:56, shelf:5, spare:2, goal:3600, supply:26, vip:.15},
  {w:5, colors:5, ord:[1,2], seats:3, guests:10, pat:55, shelf:5, spare:2, goal:3900, supply:28, vip:.2},
  {w:5, colors:6, ord:[1,2], seats:3, guests:10, pat:56, shelf:6, spare:2, goal:4100, supply:30, vip:.2},
  {w:5, colors:6, ord:[1,3], seats:3, guests:10, pat:64, shelf:6, spare:2, goal:4300, supply:32, vip:.2, rush:.2},
  {w:5, colors:6, ord:[1,3], seats:3, guests:11, pat:64, shelf:6, spare:2, goal:4200, supply:34, vip:.2, hide:true},
  {w:5, colors:7, ord:[1,3], seats:3, guests:11, pat:64, shelf:7, spare:2, goal:4400, supply:36, vip:.25, rush:.25},
  {w:5, colors:7, ord:[1,3], seats:3, guests:12, pat:64, shelf:7, spare:2, goal:4700, supply:38, vip:.25, rush:.25, hide:true},
  {w:5, colors:7, ord:[2,3], seats:3, guests:11, pat:72, shelf:7, spare:2, goal:4900, supply:36, vip:.3, hide:true, rush:.25},
  {w:6, colors:5, ord:[1,2], seats:3, guests:9,  pat:62, shelf:5, spare:2, goal:2800, cocktail:.3,  cockLen:[3,3]},
  {w:6, colors:5, ord:[1,2], seats:3, guests:10, pat:62, shelf:5, spare:2, goal:3200, cocktail:.35, cockLen:[3,3]},
  {w:6, colors:6, ord:[1,2], seats:3, guests:10, pat:62, shelf:6, spare:2, goal:3900, cocktail:.35, cockLen:[3,4]},
  {w:6, colors:6, ord:[1,3], seats:3, guests:11, pat:64, shelf:6, spare:2, goal:4300, cocktail:.4,  cockLen:[3,4]},
  {w:6, colors:6, ord:[1,3], seats:3, guests:11, pat:64, shelf:6, spare:2, goal:4500, cocktail:.4,  cockLen:[3,4], hide:true},
  {w:6, colors:7, ord:[1,3], seats:3, guests:11, pat:64, shelf:7, spare:2, goal:4800, cocktail:.4,  cockLen:[4,4], rush:.2},
  {w:6, colors:7, ord:[1,3], seats:3, guests:12, pat:66, shelf:7, spare:2, goal:5100, cocktail:.45, cockLen:[4,4], vip:.25},
  {w:6, colors:7, ord:[2,3], seats:3, guests:12, pat:72, shelf:7, spare:2, goal:5600, cocktail:.5,  cockLen:[4,4], hide:true, vip:.2},
  {w:7, colors:6, ord:[1,2], seats:3, guests:10, pat:60, shelf:6, spare:2, goal:3600, keg:true},
  {w:7, colors:6, ord:[1,2], seats:3, guests:11, pat:58, shelf:6, spare:2, goal:3900, keg:true},
  {w:7, colors:6, ord:[1,3], seats:3, guests:11, pat:60, shelf:6, spare:2, goal:4100, keg:true},
  {w:7, colors:7, ord:[1,3], seats:3, guests:11, pat:60, shelf:7, spare:2, goal:4400, keg:true},
  {w:7, colors:7, ord:[1,3], seats:3, guests:12, pat:60, shelf:7, spare:2, goal:4700, keg:true, rush:.25},
  {w:7, colors:7, ord:[1,3], seats:3, guests:12, pat:62, shelf:7, spare:2, goal:4900, keg:true, hide:true},
  {w:7, colors:7, ord:[2,3], seats:3, guests:12, pat:66, shelf:7, spare:2, goal:5100, keg:true, rush:.3},
  {w:7, colors:8, ord:[2,3], seats:3, guests:12, pat:70, shelf:8, spare:2, goal:5400, keg:true, hide:true},
  {w:8, colors:6, ord:[1,2], seats:3, guests:10, pat:62, shelf:6, spare:2, goal:4200, lock:1},
  {w:8, colors:6, ord:[1,2], seats:3, guests:11, pat:62, shelf:6, spare:2, goal:4500, lock:1, relock:true},
  {w:8, colors:6, ord:[1,3], seats:3, guests:11, pat:64, shelf:6, spare:2, goal:4800, lock:2},
  {w:8, colors:7, ord:[1,3], seats:3, guests:11, pat:64, shelf:7, spare:2, goal:5000, lock:1, relock:true},
  {w:8, colors:7, ord:[1,3], seats:3, guests:12, pat:64, shelf:7, spare:2, goal:5300, lock:2, relock:true, hide:true},
  {w:8, colors:7, ord:[1,3], seats:3, guests:12, pat:64, shelf:7, spare:2, goal:5500, lock:1, relock:true, rush:.25},
  {w:8, colors:7, ord:[2,3], seats:3, guests:12, pat:68, shelf:7, spare:2, goal:5800, lock:2, relock:true, hide:true},
  {w:8, colors:8, ord:[2,3], seats:3, guests:12, pat:72, shelf:8, spare:2, goal:6200, lock:2, relock:true, hide:true},
  {w:9, colors:6, ord:[1,2], seats:3, guests:10, pat:62, shelf:6, spare:2, goal:4400, dark:true},
  {w:9, colors:6, ord:[1,3], seats:3, guests:11, pat:62, shelf:6, spare:2, goal:4700, dark:true},
  {w:9, colors:7, ord:[1,3], seats:3, guests:11, pat:64, shelf:7, spare:2, goal:5000, dark:true, hide:true},
  {w:9, colors:7, ord:[1,3], seats:3, guests:12, pat:64, shelf:7, spare:2, goal:5300, dark:true, keg:true},
  {w:9, colors:7, ord:[1,3], seats:3, guests:12, pat:64, shelf:7, spare:2, goal:5500, dark:true, lock:1, relock:true},
  {w:9, colors:7, ord:[1,3], seats:3, guests:12, pat:66, shelf:7, spare:2, goal:5700, dark:true, ice:[1,2], rush:.25},
  {w:9, colors:7, ord:[1,3], seats:3, guests:12, pat:68, shelf:7, spare:2, goal:6000, dark:true, cocktail:.35, cockLen:[3,4], keg:true},
  {w:9, colors:8, ord:[2,3], seats:3, guests:12, pat:74, shelf:8, spare:2, goal:6500, dark:true, lock:1, relock:true, hide:true, keg:true, vip:.2},
];
STAGES.forEach(st => { const n = STAGES.filter(x => x.w === st.w).indexOf(st) + 1; st.id = st.w + "-" + n; st.n = n; });
const STORE_MAX = 3, RACK_COST = [200, 400], BUY_COST = [300, 600];
let storeCap = 1, paused = false, pendingStore = -1, sandUsed = false;
const storeMax = () => has("rack") ? 4 : STORE_MAX;
const RACK_COST_ALL = [200, 400, 800];
const PRICE = 150, DUMP_COST = 10, SUPPLY_COST = 60;
// 1回の営業の家賃・光熱費（目標の15%くらい）
const rentOf = st => st.mode === "endless" ? 300 : Math.round(st.goal*.15/50)*50;
let expSupply = 0;
const UPG = [
  {id:"pat",    name:__("くつろげる椅子"),   desc:__("お客さんの待てる時間 +12%。椅子がどんどん豪華に"),        max:6, cost:[400, 1000, 2000, 4000, 7000, 12000]},
  {id:"price",  name:__("上等なシロップ"),   desc:__("1本あたりの値段 +10%。壁の棚に高いシロップが並ぶ"),              max:8, cost:[500, 1200, 2500, 4500, 8000, 14000, 22000, 35000]},
  {id:"tip",    name:__("笑顔の接客"),       desc:__("早く出したときのチップ +10%。カウンターに花が増える"),       max:5, cost:[400, 1000, 2500, 5000, 9000]},
  {id:"refill", name:__("仕入れの目利き"),   desc:__("仕入れる瓶に入っている色の種類が少なくなる"), max:2, cost:[700, 2000]},
];
const BOTTLES = [
  {id:"classic", name:__("定番の瓶"),       cost:0},
  {id:"flask",   name:__("三角フラスコ"),   cost:1500},
  {id:"tube",    name:__("試験管"),         cost:2500},
  {id:"square",  name:__("角瓶"),           cost:4000},
  {id:"gold",    name:__("金の瓶"),         cost:120000, rank:12},
  {id:"crystal", name:__("クリスタルの瓶"), cost:250000, rank:15},
  {id:"meijin",  name:__("名人の瓶"),       cost:0, master:15},   // 仕込みの👑名人を集めるともらえる
  {id:"ouka",    name:__("王冠の瓶"),       cost:0, master:104},
];
const SPECIAL = [
  {id:"cat",    ic:"🐈", name:__("看板ねこ"),       desc:__("カウンターに猫が座ります。チップ +20%"),              cost:30000,  rank:7},
  {id:"spout",  ic:"✨", name:__("金の注ぎ口"),     desc:__("注ぐ速さが1.5倍に"),                                  cost:50000,  rank:9},
  {id:"ledger", ic:"📒", name:__("目利きの帳面"),   desc:__("仕入れ台で3本先まで中身が見える"),                    cost:60000,  rank:10},
  {id:"rack",   ic:"🗄️", name:__("大きな保管棚"),   desc:__("保管棚が最初から2つ（最大4つまで増やせる）"),         cost:90000,  rank:11},
  {id:"juke",   ic:"🎵", name:__("ジュークボックス"), desc:__("連続ボーナスの上限が2倍→3倍に"),                    cost:150000, rank:13},
  {id:"sand",   ic:"⏳", name:__("魔法の砂時計"),   desc:__("1ステージに1回、待っている全員の待ち時間を+10秒"),    cost:200000, rank:14},
  {id:"branch", ic:"🏪", name:__("二号店の看板"),   desc:__("毎回の売上の10%が「評判ボーナス」として財布に入る"),  cost:300000, rank:16},
];
const ROOMS = [
  {id:"walnut", name:__("木のカウンター"),         cost:0,    wall:["#5a3a24","#2a1b12","#140e0b"], counter:"#6a4129", ctop:"#8a5a3a", under:"#24170f", shelf:"#5b3c27", stop:"#7a5436", chair:"rgba(0,0,0,.25)"},
  {id:"marble", name:__("大理石のラウンジ"), cost:2000, wall:["#6b6a72","#34333a","#1a1a1f"], counter:"#d9d4cc", ctop:"#f4f1ea", under:"#26252b", shelf:"#8d8a86", stop:"#bdb8b0", chair:"rgba(0,0,0,.3)"},
  {id:"neon",   name:__("ネオンの夜"),       cost:3500, wall:["#5b2a7a","#22123a","#0d0818"], counter:"#2a2140", ctop:"#e94fd0", under:"#120b1f", shelf:"#3a2f5c", stop:"#4fd8e9", chair:"rgba(233,79,208,.18)"},
  {id:"wafu",   name:__("和の茶屋"),         cost:5000, wall:["#6b4a2a","#3a2a1a","#1a120b"], counter:"#c49a5c", ctop:"#e2c08a", under:"#2a1d12", shelf:"#8a6a3e", stop:"#b08a52", chair:"rgba(30,60,40,.35)"},
  {id:"palace", name:__("宮殿のサロン"),       cost:300000, rank:17, wall:["#8a2a3a","#4a1020","#1e050c"], counter:"#c9a03a", ctop:"#f3d77a", under:"#2a0a12", shelf:"#9a7a2a", stop:"#f3d77a", chair:"rgba(243,215,122,.18)"},
  {id:"space",  name:__("宇宙のカフェ"),       cost:500000, rank:20, wall:["#24305e","#0e1430","#04060f"], counter:"#3a4670", ctop:"#8fd3f4", under:"#0a0e20", shelf:"#2a3560", stop:"#8fd3f4", chair:"rgba(143,211,244,.15)"},
];
// ランク：累計売上で 1〜30。数ランクごとに称号が変わる
const RANK_MAX = 30;
// 後半ほど急に重くなる：全ステージを一通りクリアしてランク14〜15、最高ランク30は累計約410万円
const rankReq = n => n <= 1 ? 0 : Math.round(400*Math.pow(n-1, 2)*Math.pow(1.09, n-1)/100)*100;
const rankOf = total => { let r = 1; while (r < RANK_MAX && total >= rankReq(r+1)) r++; return r; };
const rankReward = n => Math.max(150*n, Math.round((rankReq(n) - rankReq(n-1))*.05/50)*50);
const TITLES = [[1,__("見習い")],[3,__("新人ドリンク係")],[6,__("一人前のドリンク係")],[9,__("ミキサーの達人")],[12,__("名店の店長")],[15,__("街の人気者")],[18,__("満タン職人")],[21,__("伝説のマスター")],[25,__("満タンの神様")],[30,__("永遠の看板")]];
const titleOfRank = r => { let t = TITLES[0][1]; for (const [n, name] of TITLES) if (r >= n) t = name; return t; };
const has = id => (save.special || []).includes(id);
/* ---------- インテリア（ごほうびでもらえる。天井・壁・カウンターに1つずつ飾れる） ---------- */
const SLOTS = [["ceil",__("天井")],["wall",__("壁")],["counter",__("カウンター")]];
const DECOR = [
  {id:"lights",     slot:"ceil",    name:__("きらきらライト")},
  {id:"garland",    slot:"ceil",    name:__("旗のガーランド")},
  {id:"chandelier", slot:"ceil",    name:__("金のシャンデリア")},
  {id:"mobile",     slot:"ceil",    name:__("星のモビール")},
  {id:"clock",      slot:"wall",    name:__("振り子時計")},
  {id:"painting",   slot:"wall",    name:__("夕焼けの絵")},
  {id:"darts",      slot:"wall",    name:__("ダーツボード")},
  {id:"calendar",   slot:"wall",    name:__("日めくりカレンダー")},
  {id:"record",     slot:"wall",    name:__("金のレコード")},
  {id:"plaque",     slot:"wall",    name:__("満タン賞の盾")},
  {id:"neonsign",   slot:"wall",    name:__("「満タン」ネオンサイン")},
  {id:"plant",      slot:"counter", name:__("観葉植物")},
  {id:"register",   slot:"counter", name:__("レトロなレジ")},
  {id:"lamp",       slot:"counter", name:__("ランプ")},
  {id:"globe",      slot:"counter", name:__("地球儀")},
  {id:"maneki",     slot:"counter", name:__("金の招き猫")},
  {id:"alembic",    slot:"counter", name:__("仕込みのサイフォン")},
];
// 到達ほうび：それぞれ1回だけ。何度到達しても2回目はない
const REWARDS = [
  {id:"el3",   k:"elv",  v:3,     give:{decor:"lights"}},
  {id:"el4",   k:"elv",  v:4,     give:{cos:"fit:stripe"}},
  {id:"el6",   k:"elv",  v:6,     give:{cos:"acc:star"}},
  {id:"el8",   k:"elv",  v:8,     give:{cos:"ava:8"}},
  {id:"el18",  k:"elv",  v:18,    give:{cos:"ava:13"}},
  {id:"el5",   k:"elv",  v:5,     give:{money:3000}},
  {id:"el7",   k:"elv",  v:7,     give:{decor:"darts"}},
  {id:"el10",  k:"elv",  v:10,    give:{decor:"clock", title:__("眠らない店主")}},
  {id:"el12",  k:"elv",  v:12,    give:{money:10000}},
  {id:"el15",  k:"elv",  v:15,    give:{decor:"chandelier", title:__("不夜城の主")}},
  {id:"el20",  k:"elv",  v:20,    give:{decor:"maneki", title:__("伝説の夜番")}},
  {id:"el25",  k:"elv",  v:25,    give:{money:30000, title:__("夜明けまで満タン")}},
  {id:"el30",  k:"elv",  v:30,    give:{money:50000, title:__("満タンの神話")}},
  {id:"em5",   k:"emon", v:5000,  give:{decor:"plant"}},
  {id:"em15",  k:"emon", v:15000, give:{cos:"acc:hearts"}},
  {id:"em40",  k:"emon", v:40000, give:{cos:"ava:11"}},
  {id:"em60",  k:"emon", v:60000, give:{cos:"fit:kimono"}},
  {id:"em100", k:"emon", v:100000, give:{cos:"acc:halo"}},
  {id:"em10",  k:"emon", v:10000, give:{money:2000}},
  {id:"em20",  k:"emon", v:20000, give:{decor:"painting"}},
  {id:"em30",  k:"emon", v:30000, give:{money:8000}},
  {id:"em50",  k:"emon", v:50000, give:{decor:"record", title:__("エンドレスの帝王")}},
  {id:"em80",  k:"emon", v:80000, give:{decor:"mobile", money:20000}},
  {id:"em150", k:"emon", v:150000, give:{money:30000}},
  {id:"em200", k:"emon", v:200000, give:{decor:"neonsign", title:__("エンドレスの覇者")}},
  {id:"rk5",   k:"rank", v:5,     give:{decor:"garland"}},
  {id:"rk10",  k:"rank", v:10,    give:{decor:"register"}},
  {id:"rk15",  k:"rank", v:15,    give:{decor:"lamp"}},
  {id:"rk20",  k:"rank", v:20,    give:{decor:"globe"}},
  {id:"rk30",  k:"rank", v:30,    give:{decor:"plaque", title:__("満タンの伝説")}},
  {id:"pp8",   k:"prep", v:8,     give:{cos:"fit:lab"}},
  {id:"pp24",  k:"prep", v:24,    give:{cos:"acc:monocle"}},
  {id:"pp40",  k:"prep", v:40,    give:{decor:"alembic", title:__("仕込みの名人")}},
  {id:"pp60",  k:"prep", v:60,    give:{money:20000}},
  {id:"pp80",  k:"prep", v:80,    give:{money:30000, title:__("満タンの錬金術師")}},
  {id:"ms1",   k:"master", v:1,   give:{title:__("はじめての名人")}},
  {id:"ms5",   k:"master", v:5,   give:{money:5000}},
  {id:"ms15",  k:"master", v:15,  give:{bottle:"meijin"}},
  {id:"ms30",  k:"master", v:30,  give:{money:15000, title:__("手数の魔術師")}},
  {id:"ms52",  k:"master", v:52,  give:{money:30000, title:__("仕込みの大名人")}},
  {id:"ms80",  k:"master", v:80,  give:{money:50000}},
  {id:"ms104", k:"master", v:104, give:{bottle:"ouka", title:__("満タンの名人王")}},
  {id:"dy1",   k:"day",  v:1,     give:{cos:"ava:9"}},
  {id:"dy3",   k:"day",  v:3,     give:{title:__("今日のおすすめ担当")}},
  {id:"dy5",   k:"day",  v:5,     give:{cos:"acc:flower"}},
  {id:"dy10",  k:"day",  v:10,    give:{cos:"ava:10"}},
  {id:"dy20",  k:"day",  v:20,    give:{cos:"fit:happi"}},
  {id:"dy7",   k:"day",  v:7,     give:{decor:"calendar"}},
  {id:"dy14",  k:"day",  v:14,    give:{money:10000}},
  {id:"dy30",  k:"day",  v:30,    give:{title:__("毎日が特別営業")}},
];
const KNAME = {master: v => __t`仕込みの👑名人を${v}問`, prep: v => __t`仕込みを${v}問クリア`, elv: v => __t`エンドレス レベル${v}`, emon: v => __t`エンドレス 売上${yen(v)}`, rank: v => __t`ランク${v}`, day: v => __t`日替わりの目標を${v}日達成`};
const cosOfKey = k => { const [t, id] = k.split(":"); return cosFind(t, t === "ava" ? +id : id); };
const giveText = g => [g.bottle && __t`瓶「${BOTTLES.find(b => b.id === g.bottle).name}」`, g.cos && __t`着せかえ「${cosName(cosOfKey(g.cos))}」`, g.decor && __t`インテリア「${DECOR.find(d => d.id === g.decor).name}」`, g.title && __t`称号「${g.title}」`, g.money && yen(g.money)].filter(Boolean).join(__("＋"));
function claim(k, val){
  const got = [];
  REWARDS.forEach(r => { if (r.k !== k || val < r.v || save.claimed[r.id]) return;
    save.claimed[r.id] = Date.now(); const g = r.give;
    if (g.money) save.wallet += g.money;
    if (g.decor && !save.decor.owned.includes(g.decor)) save.decor.owned.push(g.decor);
    if (g.cos && !save.cos.includes(g.cos)) save.cos.push(g.cos);
    if (g.bottle && !save.owned.includes(g.bottle)) save.owned.push(g.bottle);
    if (g.title && !save.titles.includes(g.title)) save.titles.push(g.title);
    got.push(r); toastQ.push({ic:"🎁", name: giveText(g), sub: __t`${KNAME[k](r.v)} のほうび`}); });
  if (got.length){ persist(); runToast(); }
  return got;
}
function titleShown(){ const r = rankOf(save.total), own = TITLES.filter(([n]) => n <= r).map(t => t[1]).concat(save.titles || []);
  return save.titleSel && own.includes(save.titleSel) ? save.titleSel : titleOfRank(r); }
// 仕込みの👑名人の数（今日の仕込みは入れない）
const masterCount = s => Object.keys((s.prep||{}).master||{}).filter(id => id !== "pd" && /^p\d+-\d+$/.test(id)).length;
const TROPHIES = [
  {id:"first",   ic:"🥤", name:__("はじめてのお客さん"), desc:__("お客さんの注文に1回応える"),  ok: s => s.stats.served >= 1},
  {id:"c5",      ic:"🔥", name:__("5連続"),              desc:__("5人続けて満足させる"),        ok: s => s.stats.maxCombo >= 5},
  {id:"c15",     ic:"🔥", name:__("15連続"),             desc:__("15人続けて満足させる"),       ok: s => s.stats.maxCombo >= 15},
  {id:"allhappy",ic:"😊", name:__("全員満足"),           desc:__("1人も帰さずにステージを終える"), ok: s => s.stats.allHappy >= 1},
  {id:"star3",   ic:"⭐", name:__("3つ星"),              desc:__("どこかのステージで★3"),       ok: s => Object.values(s.stars).some(v => v >= 3)},
  {id:"w1",      ic:"🏁", name:__("ワールド1制覇"),      desc:__("1-8 をクリアする"),           ok: s => (s.stars["1-8"]||0) >= 1},
  {id:"w1all",   ic:"👑", name:__("夜のスタンドの主"),       desc:__("ワールド1をすべて★3"),        ok: s => STAGES.filter(x => x.w === 1).every(x => (s.stars[x.id]||0) >= 3)},
  {id:"w2",      ic:"☕", name:__("カフェ制覇"),          desc:__("2-8 をクリアする"),           ok: s => (s.stars["2-8"]||0) >= 1},
  {id:"w3",      ic:"🏮", name:__("お祭り制覇"),          desc:__("3-8 をクリアする"),           ok: s => (s.stars["3-8"]||0) >= 1},
  {id:"w4",      ic:"❄️", name:__("ロッジ制覇"),          desc:__("4-8 をクリアする"),           ok: s => (s.stars["4-8"]||0) >= 1},
  {id:"w7",      ic:"🧃", name:__("ジュースガーデン制覇"),    desc:__("7-8 をクリアする"),           ok: s => (s.stars["7-8"]||0) >= 1},
  {id:"w8",      ic:"🔑", name:__("からくり制覇"),        desc:__("8-8 をクリアする"),           ok: s => (s.stars["8-8"]||0) >= 1},
  {id:"w9",      ic:"🌙", name:__("灯台制覇"),            desc:__("9-8 をクリアする（全ステージ制覇）"), ok: s => (s.stars["9-8"]||0) >= 1},
  {id:"w6",      ic:"🌈", name:__("ラウンジ制覇"),        desc:__("6-8 をクリアする"),           ok: s => (s.stars["6-8"]||0) >= 1},
  {id:"w5",      ic:"⚓", name:__("港町制覇"),            desc:__("5-8 をクリアする"),           ok: s => (s.stars["5-8"]||0) >= 1},
  {id:"s100",    ic:"📦", name:__("100本出荷"),          desc:__("満タンの瓶を累計100本渡す"),  ok: s => s.stats.bottles >= 100},
  {id:"rich",    ic:"💰", name:__("売上5万円"),          desc:__("累計売上 ¥50,000"),           ok: s => s.total >= 50000},
  {id:"r10",     ic:"🥉", name:__("ランク10"),           desc:__("ランク10になる"),             ok: s => rankOf(s.total) >= 10},
  {id:"r20",     ic:"🥈", name:__("ランク20"),           desc:__("ランク20になる"),             ok: s => rankOf(s.total) >= 20},
  {id:"r30",     ic:"🥇", name:__("ランク30"),           desc:__("最高ランクになる"),           ok: s => rankOf(s.total) >= 30},
  {id:"special", ic:"🌟", name:__("すごいもの"),         desc:__("「特別」の品を全部そろえる"),   ok: s => SPECIAL.every(x => (s.special||[]).includes(x.id))},
  {id:"maxup",   ic:"🛠️", name:__("こだわりの店"),       desc:__("強化をひとつ最大にする"),     ok: s => UPG.some(u => (s.upg[u.id]||0) >= u.max)},
  {id:"fashion", ic:"🎨", name:__("おしゃれ好き"),       desc:__("スキンを3つ買う"),            ok: s => s.owned.length - 2 >= 3},
  {id:"end5",    ic:"🌙", name:__("夜ふかし営業"),       desc:__("エンドレス営業でレベル5"),     ok: s => (s.endless||{}).lv >= 5},
  {id:"end10",   ic:"🌌", name:__("眠らない店"),         desc:__("エンドレス営業でレベル10"),    ok: s => (s.endless||{}).lv >= 10},
  {id:"end15",   ic:"🌠", name:__("不夜城"),             desc:__("エンドレス営業でレベル15"),    ok: s => (s.endless||{}).lv >= 15},
  {id:"daily1",  ic:"📅", name:__("今日のおすすめ"),     desc:__("日替わり特別営業で目標達成"),   ok: s => (s.dailyClears||0) >= 1},
  {id:"zoo14",   ic:"📖", name:__("みんなの店"),         desc:__("図鑑の14種類のお客さん全員を満足させる"), ok: s => GUESTS.every((_, g) => s.zoo && s.zoo[g] && s.zoo[g].ok > 0)},
  {id:"pd7",     ic:"📅", name:__("毎日の仕込み"),       desc:__("「今日の仕込み」を7日クリアする"), ok: s => (s.prepDailyClears || 0) >= 7},
  {id:"friend1", ic:"👥", name:__("遊び仲間"),           desc:__("「友達と比べる」に友達の記録を入れる"), ok: s => Object.keys(s.friends || {}).length >= 1},
  {id:"cos10",   ic:"👕", name:__("おしゃれ店主"),       desc:__("着せかえアイテムを10個そろえる"), ok: s => COS.filter(c => c.src !== "free" && cosOwned(c)).length >= 10},
  {id:"prep1",   ic:"🧪", name:__("はじめての仕込み"),   desc:__("仕込みを1問クリア"),          ok: s => Object.keys((s.prep||{}).stars||{}).length >= 1},
  {id:"prep3",   ic:"⚗️", name:__("仕込みの達人"),       desc:__("仕込みを30問★3"),             ok: s => Object.values((s.prep||{}).stars||{}).filter(v => v >= 3).length >= 30},
  {id:"mst1",    ic:"👑", name:__("名人の第一歩"),       desc:__("仕込みで👑名人を1問とる"),      ok: s => masterCount(s) >= 1},
  {id:"mst8",    ic:"🎖️", name:__("章の名人"),           desc:__("仕込みのどれか1章で、8問すべて👑名人"), ok: s => { const m = (s.prep||{}).master||{}; for (let c=1;c<=13;c++){ let k = 0; for (let n=1;n<=8;n++) if (m[`p${c}-${n}`]) k++; if (k >= 8) return true; } return false; }},
  {id:"mst52",   ic:"🏅", name:__("半分の名人"),         desc:__("仕込みで👑名人を52問とる"),     ok: s => masterCount(s) >= 52},
  {id:"mst104",  ic:"🏆", name:__("名人王"),             desc:__("仕込みの104問すべてで👑名人"),  ok: s => masterCount(s) >= 104},
  {id:"daily7",  ic:"🗓️", name:__("常連さん"),           desc:__("日替わりの目標を7日達成"),      ok: s => (s.dailyClears||0) >= 7},
];
