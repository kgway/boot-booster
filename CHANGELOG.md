# Changelog

## 1.15.4

- Keep selected notes ahead of large backlogs on Windows and Android 1.16.2, even beyond 512 queued reads. Preserve the order of saves and other file operations.

## 1.15.3

- Prioritize Markdown opens over queued background reads on Windows and Android 1.16.2 without crossing a write or file watcher operation.
- Show the resolved note title while Obsidian reads the body in a new or restored tab.

## 1.15.2

- Keep rapid Markdown opens in order on Windows and Android, including after startup verification.
- Give late tab selections time to start before Android file watching begins.

## 1.15.1

- Keep desktop history, recording mode and language across full restarts using a stable vault identifier.
- Show metadata read times on desktop and display short phases in milliseconds.
- Explain skipped optimizations in history and hide comparisons on unaccelerated runs.

## 1.15.0

- Support Android Obsidian 1.16.2. Keep startup preferences, version choices and cached inventories accessible when resource URLs change between launches.
- Start metadata loading early on Windows Obsidian 1.16.2. Keep Android file scanning and tab optimizations separate.

## 1.14.10

- Give startup note creation, Daily Notes and tab selection time to finish before Android file monitoring starts.
- Show the native tab icons in lightweight previews on Android 1.15.1. Show a short loading message when a restored note takes time to open.
- Prepare cached files in one pass and record creation, deferred tab loads and monitoring start times in the local diagnostics.

## 1.14.9

- Preserve note-open requests that overlap another view's preparation, including tabs opened without selecting them and hidden-tab restoration.
- Give new note creation and mutation preflight checks priority over queued indexing checks during cached startup.

## 1.14.8

- Support Android Obsidian 1.15.1 and identify Boot Booster in the unverified-version prompt.
- Start Android file monitoring without waiting for input to stop, and let cached inventory checks make progress during continuous input.
- Check for missed external additions, edits and deletions when returning to Obsidian after a cached startup.

## 1.14.7

- Support Android Obsidian 1.15.0.
- Ask once when an unverified app version uses normal startup. Allow trying that version from the next startup, or automatically trying later versions through a device-local setting.
- Keep internal capability checks and file verification active when an unverified version is permitted.
- Show observed optimization results in the existing startup-history column, distinguishing applied, partially applied and unapplied runs. Exclude unapplied runs from speed comparisons.

## 1.14.6

- Folder renames, moves and deletions verify the requested subtree instead of waiting for the entire background inventory. Unexpected contents are reconciled before the operation can be retried.
- Discard stat results invalidated by concurrent changes, preventing removed folders from reappearing or newly created folders from disappearing.
- Preserve native no-op renames and check folder operations against concurrent child writes.
- Unchanged file reads no longer invalidate folder operations as if another process had edited their contents.

## 1.14.5

- Lightweight tab previews use Obsidian's native placeholder handling instead of CSS `!important` overrides. Normal image loading is restored when the option is disabled or the plugin unloads.
- CSS checks now reject `!important` before release builds.

## 1.14.4

First public release. Earlier entries describe development versions.

- Cached Android file lists with background verification and checks before opening or writing files.
- Workspace restoration hints, faster local reads for large plugin program files, and optional omission of tab preview images.
- Local startup records, progress reporting, and Japanese and English settings.
- Active note requests made during early verification are queued; repeated tab-overview taps share the in-flight display operation.

- 起動直後のファイル確認中に同じタブで別のノートを開いた場合、先の処理を待ってから要求されたノートを開きます。自動再描画が古いノートへ戻すことを防ぎつつ、ユーザーの表示要求を保持します。
- 起動直後にタブ一覧を連打しても、進行中の1回の表示を共有し、プレビュー作成と戻る履歴を重複させません。

## 1.14.3（非公開開発）

- 内部APIと保存データの型・検証を整理し、公式Obsidian lintのエラーと警告を解消しました。CIと候補作成時にも全件を検査します。
- 新しいObsidianでは設定検索に対応し、以前の対応版でも同じ設定を表示します。言語や範囲を繰り返し変更しても履歴表示を重複させず、画面を閉じたときに表示とタイマーを片付けます。
- 壊れた起動記録を読み飛ばし、計測対象のメソッドを変更できない場合も通常の起動を続けます。
- 起動・タブ復元・プラグイン読み取りのフックを検査してから適用し、部分的な適用を残さない構成に揃えました。
- 端末情報はObsidianの提供値を使い、User-Agentを記録しなくなりました。

## 1.14.2（非公開開発）

- 編集された日本語に合わせてコマンド名・英語・案内を調整しました。
- 作者表記をkgway、ライセンスをMITとし、配布JavaScriptにもライセンス全文を含めます。
- 英語READMEと日本語READMEを整理し、版とライセンスの検査、公開ファイルの許可リストと独立したソース書き出しを追加しました。
- 指定版の依存で型検査・テスト・公式lintの既存指摘の増加防止・再ビルド一致を確認するCIを追加しました。公式lintの全指摘の解消とコミュニティ審査は未完了です。

## 1.14.1（ローカル試用候補）

- 起動記録の開閉表示を「閉じる」に変更し、表・操作・JSONの間に余白を設けました。
- 言語選択を日本語・英語の2つにしました。初期表示はObsidianの言語から選びます。
- 日本語と英語を別々のJSONへ分離しました。日本語を編集して英語を合わせる手順と、キー・差し込み値の検査を追加しました。設定項目名を名詞形に整えました。
- 一覧キャッシュとタブプレビューのパッチを途中まで適用して失敗した場合、適用済みのフックも元へ戻します。書き込み前確認を適用できない場合は一覧キャッシュを使い始めません。Workspaceのパッチやイベント登録を利用できない場合も通常の復元を続けます。
- 任意のフック解除では元のプロパティ定義を戻し、後から追加された別のラッパーを維持します。プラグイン読み取りの重複適用も防ぎます。

## 1.14.0（ローカル試用候補）

- 起動の状態・診断情報を1つの標準設定項目にまとめました。起動記録の表・開閉・コピー・消去・JSONも1項目内に配置しました。
- 記録の開閉を小さなリンクにし、見出しの間隔を標準の設定表示に揃えました。
- 日本語・英語に対応しました。初期表示はObsidianの言語に従い、設定途中の言語選択で即時変更できます。通知とコマンドも切り替わります。
- 説明を見直し、通常の一覧を読み終えた段階で、まだ保存していない次回用一覧を「保存済み」と表示しなくなりました。
- 保存前の確認中に変更通知が届いた場合と、移動先の確認中に移動元が変わった場合に、古い確認結果で操作を許可する競合を修正しました。通常の読み取り回数は増やしません。
- 記録表示の更新で詳細データ全体を毎回比較しないようにし、日時の書式設定も再利用します。

## 1.13.0（ローカル試用候補）

- ノートを開く事前確認と本文読み取りで、同じファイルを重ねて確認する処理を削減しました。同じ表示操作の間だけ結果を共有し、次の操作・変更通知・ファイル情報の変化で再確認します。書き込み前の確認は省略しません。
- 確認中に変更通知が届いた結果は再利用せず、続く読み取りで確認し直します。再利用した回数を起動記録に追加しました。
- 設定の見出し・状態・ボタンをObsidian標準の部品に揃え、独自の装飾を減らしました。
- 起動記録は1つの表で直近5回を表示し、「すべて表示」で続きを並べます。コピー・消去はJSON欄の外に置きました。
- JSONが閉じた状態でコピーに失敗した場合も、手動コピー用の選択を維持します。

## 1.12.1（ローカル試用候補）

- 起動記録は直近5回を表示し、それ以前をまとめて開閉できるようにしました。
- コピー・消去を標準のボタンにし、JSON欄へ移しました。
- 消去した今回の記録が、自動保存や再表示で復活する問題を修正しました。次の起動は通常どおり記録します。
- 起動の状態と記録の説明を短くしました。

## 1.12.0（ローカル試用候補）

- 隠れた新規タブがObsidian標準の遅延ビューになる場合は、起動時の追加ファイル確認を省きます。実際に開くときと書き込み前の実ファイル確認は維持します。
- 起動の状態・診断情報・記録を設定内で確認できるようにし、専用ポップアップを撤去しました。記録は折りたたまない表、選択フォルダは小さな一覧にしました。おすすめ表記と、比較材料がない場合の未計測表示を取り除きました。
- 画面準備時点の件数と操作・非表示の状態を保存します。その後のタブ変更や記録中断が、有効な起動時間の比較を妨げないようにしました。
- 起動中の個別確認件数・実行時間・キュー待ち、ファイル監視の準備時間と背景確認の工程を記録に追加しました。パスやノート本文は含めません。

## 1.11.1（ローカル試用候補）

- 設定の最上部に「起動の状態」を設け、現在の作業・完了状態・次の動作・起動時間をまとめました。下部の状態項目をなくし、詳細へのボタンも上部に移しました。
- 範囲の選択肢を「フォルダを選ぶ」に変更しました。プラグインの読み込み設定は、プログラムのファイルサイズが対象だと分かる説明にしました。
- 一覧準備の比較元を「過去の通常読み込み」と表記し、直前の起動とは限らないことを明確にしました。

## 1.11.0（ローカル試用候補）

- 設定の先頭に、一覧確認の作業・フォルダ・照合数・待機理由を自動更新する状態表示を追加しました。対象未選択と次回起動待ちも明示します。
- 同じ端末・版・プラグイン構成・高速化設定の通常起動と高速化起動を、履歴の中央値で比較します。条件が違う記録や未完了・非表示・起動前操作のある記録を除き、差は参考値として表示します。
- 一覧準備の時間も、過去の通常読み込みと比較できる場合だけ別に表示します。提示された記録の値は組み込んでいません。
- 設定の名称と説明を整理し、記録のラベルを撤去しました。記録画面をモバイルで読みやすくし、画面準備済みと後続記録の未完了を区別します。
- 表示中・保存時に選択されていたタブへ追加の遅延復元をかけません。ファイル確認中の同じタブの再描画が元の復元を追い越す競合を防ぎます。

## 1.10.1（ローカル試用候補）

- プラグイン本体の部分応答・不正な長さ・HTML応答を通常読み取りへ戻します。UTF-8とBOMの扱いは維持します。
- 本文の読み取り中にも32MiBの上限と2秒の期限を適用し、失敗した応答を中止します。初期化順と元のキューは維持します。
- ローカル候補の作成を一本化し、ビルド・テスト・再ビルドの一致、ファイルの許可リスト、SHA-256とソースの保存を自動化しました。
- ZIPには本体3ファイルと導入案内だけを含め、キット・作業資料・生の検証ログを含めません。

## 1.10.0

- Boot Booster自身だけを先頭に配置します。他プラグインの相対順序と有効状態は維持し、現在の起動中には並べ替えません。
- 大きいプラグイン本体をAndroidのローカルファイル経路で読み、ネイティブブリッジの文字列転送を減らします。サイズを観測して適用し、小さい本体は通常経路を保ちます。
- 本体のコードはキャッシュせず、毎回ディスクから元の処理キュー内で読みます。初期化の先送り・優先読み込み・並列化は行いません。
- 読み取り失敗・非対応の場所では通常経路へ戻し、起動記録に実読み取りの件数と時間を追加しました。

## 1.9.0

- コミュニティプラグインの先送り・優先読み込み・依存関係による並べ替えを撤去しました。Obsidianや併用するローダーの処理順を保ちます。
- Boot Boosterを先頭にする処理とプラグイン別の読み込み設定を削除しました。旧版の制御設定は適用しません。
- プラグイン初期化・イベント登録・操作方法を判定する監視も撤去し、読み込み時間の観測だけを残しました。
- ファイル一覧キャッシュ・Workspace表示情報・操作を優先する背景確認・標準メタデータの先行読み込みは維持します。軽いタブ一覧は引き続き初期設定オフです。
- 起動記録は観測中のネイティブプラグイン読み込みが終わるまで完了扱いにしません。

## 1.8.1

- 軽いタブ一覧を初期設定オフにしました。通常はObsidian標準の画像表示を維持します。
- プラグイン設定をページ内の検索付き名前順一覧に変更し、管理ポップアップと判定別のグループ分けを廃止しました。
- 名前・ID・同期という語による即時読み込み指定を削除しました。実際に観測したイベント・書き込み・操作変更・表示形式・依存関係で判定します。
- 手動選択でも未観測のプラグインは通常起動で確認します。
- 完了した観測の保存が操作待ちで遅れ、次回起動で再計測される余地を減らしました。表示ラベルだけの更新では観測を無効にしません。

## 1.8.0

- タブ一覧をアイコンとタイトルで表示し、ネイティブ画像保存の待ちとタブ画像の読み込みを省く「軽いタブ一覧」を追加しました。標準のタブ操作を保ち、設定で画像表示へ戻せます。
- 先送りしたプラグインの開始前に標準メタデータの処理も確認し、索引処理と初期化の重なりを減らします。必要な表示・依存先・明示的な有効化は優先します。
- 次回以降Boot Boosterを最初に読み込むよう起動順を整えます。有効なプラグインは増減しません。設定で順序調整を止められます。
- 完了したプラグイン判定をバックグラウンド移行時・無効化時にも保存します。初期化・非同期レイアウト確認が途中なら未確定のまま残します。
- プラグイン設定を検索付きの管理画面へまとめ、グループごとに折りたためるようにしました。
- 記録にタブ画像保存を省いた回数と新しい設定値を追加しました。

速度・入力・ノート切替・索引の比較は [VALIDATION.md](VALIDATION.md) を参照してください。

## 1.7.5

- 無効化・再有効化で一覧照合が重複しないようにしました。
- 起動中の無効化後にフックを追加したり、保護のない暫定一覧を作ったりしないようにしました。
- 照合終了直前の外部変更、進行中の書き込みと個別確認を完了判定に含めました。
- フォルダ操作が前面処理と背景照合の待ち合わせで停止するケースを修正しました。
- 無効化後の残りの読み取り確認にも、既存ノートのテンプレート保護を維持します。
- 照合失敗後の自動再試行を防ぎ、再起動まで保護を残します。
- 障害時も設定の読み書きを維持し、不正なパス表記による保護の迂回を防ぎます。
- 読み込み直前のプラグイン無効化を再確認し、待機処理の障害でプラグインが未読み込みのまま残るケースを修正しました。
- 他プラグインのフックに参照されていても、無効化済みの起動制御・観測処理を動かしません。
- ファイル一覧の高速化がオフの場合も、終了時に背景の待機を停止します。

起動と操作の高速化方式は1.7.4を継承しています。今回の版の検証は [VALIDATION.md](VALIDATION.md)、以前の比較は [1.7.4の検証](docs/history/validation-1.7.4.md) を参照してください。
