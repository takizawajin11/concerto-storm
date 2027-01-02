# 協奏の嵐 開発の手引き

## しくみ

公開しているのはリポジトリ直下の `index.html` 1枚です。これは手で編集せず、`src/` から組み立てます。

| 場所 | 中身 |
| --- | --- |
| `src/base/index.html` | 土台（第4版までの本体）。地図、演奏会、勢力、保存などの基本の仕組み |
| `src/mods/NNN_名前.js` | 追加部品。番号の小さい順に土台へ差し込む。土台の関数を包んで機能を足す |
| `src/css/NNN_名前.css` | 追加部品の見た目。番号順に差し込む |
| `snd/` | 楽器の音源 |
| `tools/build.py` | 組み立て。`index.html` を書き出す |
| `tools/audit_keys.py` | 保存データ（G）の名前のぶつかりを点検。結果は `docs/SAVE_KEYS.md` |
| `tools/i18n/` | 翻訳の道具（`all.sh` で英語版・フランス語版を作る。詳しくは `docs/I18N.md`） |
| `tests/` | 自動の通し確認 |

## いつもの手順

```
python3 tools/build.py          # 組み立て
bash tests/run_all.sh           # 組み立て＋点検＋5時代と挑戦シナリオ3本の通し確認
git add -A && git commit && git push
```

`bash tests/run_all.sh` がすべて `OK` になってから公開します。

## 部品を足すときの約束

1. 新しいファイルを `src/mods/` に、入れたい位置の番号で置く（例：`140_新機能.js`）。
2. 土台や前の部品の関数は、置き換えずに包む。
   ```js
   const _render_新機能=render;
   render=function(){_render_新機能();/* 足す処理 */};
   ```
   包むための変数名は、ほかと重ならないよう末尾に部品名をつける。
3. 保存データ `G` に名前を足すときは、`docs/SAVE_KEYS.md` にない名前にする。足したら `python3 tools/audit_keys.py` で点検する。
   （以前、音楽院の `G.cons` が演奏会の記録の `G.cons` とぶつかり、演奏会が止まる不具合が出た。）
4. 既存の遊びかけのデータで困らないよう、新しい名前は `G.xxx=G.xxx||{}` のように、無ければ作る形で読む。
5. `const` で定義された関数（`isAway` `charById` `moodOf` など）は包めない。必要なら呼び出し側を包む。

## 挑戦シナリオを足すには

`src/mods/130_chal.js` の `CHX` に1件足すだけで、タイトル画面・地図の残り時間・結果画面・自己ベストが自動で付く。
例は `136_chal_mozart.js`（モーツァルト）や、`130_chal.js` の中のショパン・マーラー。

| 項目 | 意味 |
| --- | --- |
| `sc` `pid` | 使う時代と主人公 |
| `target` | 救う相手（主人公自身でもよい）。`DEATH` と `FATE`（幻の名曲）が必要 |
| `y0` `m0` `endY` `endM` | 始まりと終わりの年月 |
| `care0` `decay` | 運命を越える見込みの初めの値と、月ごとの衰え |
| `ev` | 年月ごとの出来事と選択肢。`chCare(n)` で見込みを上げ下げする |
| `score` | 結果の点数の内訳 |
| `noRest` | 書けば、救う相手を休ませられない（理由の文） |

難しさは `python3 tests/challenge.py <名前> safe` と `greedy` で確かめる（慎重な遊び方でおよそ60〜80%が目安）。

## 翻訳（英語版・フランス語版）

`bash tools/i18n/all.sh` で日本語版・英語版（en/）・フランス語版（fr/）をまとめて作る。訳は `i18n/en.tr.json` `i18n/fr.tr.json`（日本語がキー）。文言を足したときの訳し方は `docs/I18N.md`。

## 180_street（街角・流行り歌・宮廷か民衆か）
- `G.pop[街]` 民衆の人気 0〜100（毎月-1）。演奏会で人気×規模×2.2fr の上乗せ
- `G.hits` 流行り歌。ROUTES づたいに毎月35%で隣の街へ。14か月まで楽譜収入
- `G.side={court,folk}` 宮廷と民衆の支持。宮廷70で宮廷楽長の打診、民衆70で「民衆の楽団」
- `G.street` 路上演奏の月回数（月2回まで）、`G.flags.prodigy` 神童デビュー済み
- `G.evb` お知らせ窓の予算：bondMonthly・akiMonthly・patronMonthly の窓は月2つまで。超えた分は通知と日誌だけ
- 地図の「遊びの棚」は `<details class="shelf">` にたたむ
- 関係の値は `G.rel` / `G.relT`（基本の `G.bond` は出演回数なので使わない）

## 185_stage（街角向き・舞台向き、音楽家17人追加）
- `STAGE[id]=['street'|'hall',理由]`。路上の人だかり倍率は stageMul、機嫌は stageMood、結果の一言は stageNote（180_street から呼ぶ）
- 演奏会：舞台向きは規模5以上の街で+0.3、街角向きは民衆の人気40以上の街で+0.3（合計0.9まで）
- 路上の場所に「酒場」を追加。新しい演目：beggar / zauber / lannerw / trialjury / widow

## 190_live（生演奏：聴ける・振れる演奏会）
- `LIVE[曲id]` に名曲の一節を mel / mid / bass の3声で持つ。書き方は `lvParse`（例 `g4:1 r:.5 a4+c5:2 =.5 d5`）。3区切り（segs）で、区切りごとに各声部の拍の合計をそろえる（合わないと起動時に console.warn）
- 担当：指揮以外の最初の席が旋律、cb→vc→pf→tim の順で低音、残りが内声。担当のいない声部は「楽団」が小さく鳴らし、空席の声部は鳴らない
- 出来（ev.contrib の v）が低いほど音を外し、指揮者の出来でテンポが揺れる。指揮の席が空だと声部がずれる
- 判断は2回（テンポ／終わり方）。lvJudge1・lvJudge2 が評判（ev.q）に −1.0〜+1.8 を足す
- 自動テストでは出ない（navigator.webdriver）。`window.LIVE_FORCE=1` で出す。確認は `python3 tests/live.py s1781 k525`
- 注意：base の舞台は `.stage .stbg`。同じクラス名を別の用途に使わない（街角の背景は `.stbk`）

## 195_saga（もしもの音楽史：時代をつなぐ）
- 結末（saveReport）のたびに localStorage `concertoStormSaga` へ時代ごとの記録を残す（最高点の1件。挑戦シナリオは対象外）
- あとの時代の start() で sagaPieces（【遺産】【もしもの古典】を演目に追加）と sagaInherit（最初の月だけ：資金・名声・民謡の人気、案内の窓）
- 運命を越えた人があとの時代に残す曲は FATE の幻の曲＋ `SAGA_IF`（モーツァルト交響曲第42番など）
- 年表は sagaOpen（タイトル画面の「あなたの音楽史」）。sagaText で文章共有、sagaImage で画像保存。確認は `python3 tests/saga.py`

## 200_daily（今日の演奏会：1日1問の布陣パズル）
- 日本時間の日付から dyMake が曲・手札9人・客席の好み・今日の決まり（DY_RULES）を決める。乱数は dyRng（日付の種）だけを使い、Math.random は使わない（人によって変わってしまうため）
- 点数は dyScore（本編の evalLineup とは別。G を使わない）。最高の布陣は dyBest の総当たり
- 記録は localStorage `concertoStormDaily`。確認は `python3 tests/daily.py`
- 生演奏の曲は14曲（190_live.js の lvDef）。照合の記録は docs/FACTCHECK.md

## 205_creed（音楽観の論争）
- 説得の2小節目の返事（counter）の代わりに、相手が論点を問う。論点は `CREED`、時代ごとの出し分けは `CREED_ERA`、相手の立場は `creedOf`（史実の人は `CREED_X`、ほかは能力値と好みから）
- 答えは `G.creed[論点]={s,n}`。立場を変えた回数は `G.flags.creedFlip`。出典の文は時代ごとに変える（その時代にまだいない人を出典にしない）
- 案内中の最初の2か月と、挑戦シナリオでは出さない

## 210_first（最初の10分）
- はじめての人（セーブ・殿堂・各種記録がない）のタイトルは「はじめての方はここから」を先頭にし、ほかは `details.moreplay` に折りたたむ。テストで挑戦シナリオなどを押すときは evaluate の click を使う（見えていない要素は pg.click できない）
- firstStart → 1781年・モーツァルト・入門で開始 → firstConcert がトルコ行進曲の布陣画面を開く
- UNL に street（2か月目）と odai（3か月目）を追加。閉じている間は body に `lk-street` / `lk-odai` が付き、CSSで隠す

## 名曲を弾く（src/mods/220_play.js・src/css/090_play.css）

タイトルの「🎹 名曲を弾く」から入る演奏モード。生演奏（190_live.js）の `LIVE[曲id]` の譜面をそのまま使う。

- 旋律（mel）の音符が落ちてくる。線に重なった瞬間にその列を叩くと、その音がその瞬間に鳴る。外すと音が抜ける。伴奏（mid・bass）は一定のテンポで先に予約して鳴らす
- 難しさ（`PLAY_DIFF`）は「自分で弾く音どうしの最小の間隔（秒）」で決まる。弾かない音は楽団が鳴らす
- 列は音の高さの順位で4つに割る（`plChart`）。判定の幅は `PLAY_WIN`
- 記録は localStorage の `concertoStormPlay`（言語ごと）。★の合計で曲が開く（`plNeed`）。「今日の一曲」は日付から決まり、連続日数を数える
- 本編とのつながり：★4以上の曲は `evalLineup` で評判 +0.5（`plMastered`）。演目の一覧に「🎹 弾き込んだ曲」の印
- 曲を足すとき：190_live.js に `lvDef` で譜面を足し、`PLAY_META` と `PLAY_ORDER` に1行ずつ足す
- 確認：`python3 tests/play.py`（`window.PLAY_AUTO=1` で全部ぴったり叩く）

### 歴史の競演（同じファイル）

`PLAY_DUELS` に史実の弾き比べを1件1行で持つ。相手は同じ音符を確率（`rp`）で弾き、曲の終わりに点の多いほうが勝ち。
曲の45〜80%が「見せ場」で、`g` の仕掛け（flee／late／flip／fast／dense）が効き、得点が2倍になる。勝ちは `concertoStormPlay.duel[id][難しさ]`。
史実の説明（`fact`）は「〜と伝えられる」の範囲で書く。断定できない逸話を断定しない。

### 本編の演奏会を自分で弾く（同じファイル）

布陣の画面（`lineup`）に「🎹 自分で弾いて本番」。あなた（`you`）が舞台に乗っていて、曲が `LIVE` にあるときだけ押せる。
弾き終えると `PLAY_CB` に出来（`PLAY_CONB` の表・難しさ別）を入れ、生演奏の指揮を止めて `perform()` を呼ぶ。`evalLineup` がその分を評判に足し、新聞に1行出す。
伴奏は `lvCast` でいまの編成から決める（空席の声部は鳴らず、出来の悪い奏者は音を外す）。途中でやめれば布陣に戻るだけで、体力は減らない。
叩くタイミングの癖は結果画面に出て、ワンタップで補正できる（`concertoStormPlay.off`、ミリ秒）。確認：`python3 tests/playcon.py s1781 k525`

## 奏者の層（src/mods/047_roster.js）

席に対して人数が少なかった楽器（コントラバス・クラリネット・ハープ・オーボエ・金管・フルート・歌手・ヴィオラ・ティンパニ）に、各時代の実在の奏者を足す表。1行1人。
ひとこと・加入の言葉は創作、豆知識は史実の範囲で書く。足したら `i18n/names.json` に名前の欧文表記を入れてから訳す。
人数の確認は、ブラウザの開発者ツールで `SCEN.s1781.chars.filter(c=>typesOf(c.id).includes('cb')).length` など。

## 譜面の追加（src/mods/192_live2.js）

白鳥の湖・交響曲第40番・きらきら星変奏曲・メヌエット ト長調・エリーゼのために。演目（`Pc`）と譜面（`lvDef`）を同じファイルに置く。各区切りで3声の拍数をそろえること。

### 挑戦状・演奏証明カード・楽器えらび（220_play.js）

- 挑戦状：結果画面から `?vs=<base64url(JSON{p,d,s,n,i})>` のリンクを作る。開いた人は同じ曲で送り主の点と競う（`plVsOpen`→`plStart(...,{ghost:true})`）。サーバーは使わない。名前は `<>&"'` を落として16文字まで
- 演奏証明カード：1080×1080の画像を canvas で作り、共有か保存（`plCard`）
- 楽器えらび：`concertoStormPlay.inst`。ひとりで弾くときと挑戦状のときだけ旋律の音色が変わる（チェロは高い曲を1オクターブ下げる）

### 勲章と称号（220_play.js）

`PLAY_ACH` の各行が勲章。`f(o)` が［いまの数, 目標］を返し、保存データだけから判定する。称号は勲章の数で決まる（`PLAY_RANK`）。
結果画面で新しく取れた分を出す（`plAchNew`）。競演を足すときは `PLAY_DUELS` に年代順で1行と、相手の強さ `PLAY_RP` に1つ。

### 聖夜の曲集（src/mods/193_carols.js）と、ふたりで対決（220_play.js）

- 聖夜の曲集：きよしこの夜／ひいらぎかざろう／ジングル・ベル／もろびとこぞりて。`PLAY_XMAS` に並べる。★は解禁の合計に数えない。12月1日〜1月6日（`plSeason`）は一覧の上に出て雪が降り、12/24・25の「今日の一曲」は「きよしこの夜」、12/31は第九、1/1は「もろびとこぞりて」。日付は `window.PLAY_DATE='2026-12-24'` で確かめられる
- ふたりで対決：1台を左右に分けて同じ曲を弾く（`plStart(...,two=true)`）。各音符は左右それぞれが叩く（`n.h[side]`）。右のひとの音は1オクターブ下で鳴る。記録は残さず、回数だけ数える
- 翻訳の補助：長いテンプレートを少し変えたときは、タグと差し込みで区切った断片ごとに既存の訳を引き当てると早い（`tools/i18n/fragments.py`）

## 小品（pop/）：真面目版とは別の「一文で伝わる」遊び

本体（index.html・src/）とは切り離したページ。`tools/build.py` も翻訳の仕組みも通さず、直接編集する。2本は1本に混ぜない。

**催促係** `pop/saisoku/`（日本語だけ。笑いは訳さず、作るなら書き直す）
- `data.js`：先生6人（モーツァルト→ロッシーニ→ベートーヴェン→サティ→ブラームス→バッハ）。1人につき3×3×3＝27通り、言い訳40本、結末4つ（S史実・A成功・B一部・C失敗）、自由な返事への返し `re`。会話は創作、S の説明だけは伝わっている話にもとづく。言い訳の並び順はリンク `?c=先生&d=番号` に使うので変えない（足すなら木の形ごと見直す）
- `game.js`：次の先生は、回収1回か催促3回で開く。「自分ならこう返す」は言葉の種類（`TYPES`）で返しを選ぶだけで、どこにも送らない。共有の画像は `chatCard`
- `music.js`：顔と音楽。be2・br1f・br1a・br1i は `tools/pop_score_saisoku.json` から、ほかは本体の譜面と手書きの短い編曲（『ドン・ジョヴァンニ』『ウィリアム・テル』『泥棒かささぎ』の小太鼓）

**拍手10番勝負** `pop/hakushu/`（日 `index.html`・英 `en/`・仏 `fr/`。ことばは `text.js` に3つ並べる）
- `scores.js` は自動生成：`python3 -I tools/pop_score.py <Hauptstimmeの場所> <StringQuartetsの場所> pop/hakushu/scores.js`。元は CC0 の譜面（MarkGotham/Hauptstimme、OpenScore String Quartets）。使う小節と速さは `tools/pop_score.json`。速さの変化だけは手で決めた
- 1問目「冗談」だけは `game.js` の `joke()`（作品33の2終楽章142〜173小節を手で写したもの。休みの長さは楽譜どおり）
- 結果：win 一番乗り／early・mid 早すぎ／fly 最後の音にかぶった／late 客席に合流。10問の成績は、初めて聴いたときだけを数える。「あと○小節」は本当の小節番号の差（中略もまたぐ）
- 抜き打ち：曲・始まる小節・速さを変えて、一番乗りが続くかぎり続く。友だちへの挑戦は `?q=問&r=w43`（w秒×100・e残り小節・l・f）

**共通** `pop/snd.js`：音（本体の `snd/` を読む。金管・ティンパニ・小太鼓は合成）、少しずつ予約する再生 `roll`、共有 `share`。録音は約2秒なので、長い音は重ねてつなぐ
- 記録は localStorage の `popSaisoku2`・`popHakushu2`。確認：`python3 tests/pop.py`（約3分）
- どちらを育てるかは、人に見せた反応で決める（AI-LINK 案件 AL-20261231-H7Q2）

