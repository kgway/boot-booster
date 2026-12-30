# Boot Booster — ローカル試用候補

このZIPは正式公開前の試用候補です。版は `manifest.json` で確認できます。
型検査・公式lint・自動テスト・再ビルド一致を確認して作成します。合成Vaultでの検証範囲は公開ソースの `docs/testing.md` と候補記録に記載しています。実機での短縮量は利用環境に依存します。

## 導入・更新

1. Vaultと既存プラグインのバックアップを取ってからObsidianを終了します。
2. ZIP内の `boot-booster` をVaultの `.obsidian/plugins/` に置きます。
3. 更新時は `main.js`・`manifest.json`・`styles.css` の3ファイルだけを置き換えます。
   既存の `data.json` を削除したり、プラグインのフォルダごと置き換えたりしないでください。
4. Obsidianを起動し、Boot Boosterを有効にします。確認済みのAndroid APIは1.13.8 / 1.14.4 / 1.15.0 / 1.15.1 / 1.16.2です。
   未確認版は通常起動し、起動後に使用するか尋ねます。初回は一覧とプラグイン本体のサイズを学習し、次回から利用します。

設定・通知・コマンドは日本語と英語に対応しています。Obsidianが日本語なら日本語、それ以外なら英語が初期表示です。「言語」で切り替えると即時反映し、この端末だけに保存します。

## 今回確認すること

- 1.15.1では、アプリを完全に終了して起動し直し、前の起動記録が残ることを確認してください。「未適用」を押すと理由が表示されます。

- Windows版1.16.2では、再起動後に「起動状態」で先読みを確認できます。Android版1.16.2では、次の起動にも設定が残ることを確認してください。

- 起動直後にタブ一覧から別のノートを開き、本文が表示されるか確認してください。デイリーノートを開く操作や、新規ノートの作成・編集・保存も試せます。

- 1.14.8では、Obsidianを閉じている間と別アプリに切り替えている間に、外部のファイル管理アプリで試しのノートをVaultのフォルダに追加し、Obsidianを開いた後で一覧へ出ることを確認してください。試しのノートを外部で編集・削除した場合も確認できます。

- Obsidian 1.15.1で起動し、起動記録の「適用」を確認してください。「自動」では、アプリ更新後に通常起動を測り直します。
- 設定の「未確認のバージョンでも自動で使う」は、今後の未確認版を許可する端末内の設定です。オンにすると確認画面は出ません。許可や取り消しは次回起動から有効です。
- 起動時のノート選択、ノートを開く操作、フォルダの作成・リネーム・削除が普段どおり使えることを確認してください。

## そのほかの機能

- プログラムのファイルサイズが大きいプラグインも普段どおり起動し、設定・ノート・タブの状態を保持する。
- 起動直後の入力、ノート切替、標準の画像付きタブ一覧が使える。
- 設定の最上部の「起動状態」で、現在の作業・進捗・待機理由・次の動作を確認できる。確認中は現在のフォルダも表示します。
- 起動時に保存した選択タブが復元され、入力やノート切替ができる。
- 起動記録は1項目に表・操作ボタン・JSONをまとめています。小さな「すべて表示」リンクで同じ表に続きが並び、「閉じる」で5回に戻る。JSONを閉じた状態でもコピー・消去できる。
- 比較する場合は「起動方法」を「通常起動を計測」「高速化」で切り替え、各回アプリを終了して開き直す。
  同じ設定の記録がそろうと、設定の先頭に通常起動と高速化の中央値・差・回数を表示します。比較後は「高速化」に戻します。
  参考値であり、今回の起動に高速化がなかった場合の時間を断定するものではありません。

「タブプレビューの省略」は初期設定オフです。高速化する範囲を「フォルダを選ぶ」にした場合は、対象フォルダを追加してください。未選択では一覧の高速化は働きません。一覧照合中の検索・Graph・クエリ結果は暫定です。
照合中のフォルダ操作では、そのフォルダの中身を先に確認します。予期しない変更が見つかると一覧を更新して操作を止めるため、最新の状態を確認してからやり直してください。

## 通信・保存

高速読み取りは端末内の `localhost/_capacitor_file_/` だけを使用します。
外部サービスへの送信、コードのダウンロード、自己更新は行いません。
ノート本文をキャッシュせず、一覧・ファイルサイズ・タブ表示情報・起動記録を端末内に保存します。
起動記録は直近20回で、Vault名・本文・ノートのパスを含みません。ラベルの機能は撤去しました。旧版の履歴に保存されたラベルは、履歴を消去するまでJSONに残る場合があります。
設定内の「起動記録」は直近5回を表示し、「すべて表示」で同じ表に続きを並べます。JSONも同じ項目内で開けます。表の下に「コピー」と「記録を消去」があり、JSONを閉じていても使えます。コピーはクリップボードへの保存です。消去後は次の起動から記録を再開します。起動状態と診断情報も設定内で確認できます。

## 戻し方

Obsidianを終了し、バックアップの本体3ファイルを戻します。`data.json` は保持します。
一覧照合に失敗する場合は「ファイル一覧の高速化」を「使わない」にして再起動すると通常読み取りに戻せます。
プラグイン本体の高速読み取りだけを止める場合も、設定をオフにして再起動してください。
ライセンスはMIT、作者表記はkgwayです。正式版はコミュニティ一覧から入手できます。

## English quick guide

Close Obsidian and back up your vault before installing. Extract `boot-booster` into `.obsidian/plugins/`. When updating, replace only `main.js`, `manifest.json` and `styles.css`, keeping `data.json`. Enable Boot Booster after reopening Obsidian. This is a trial candidate; the stable release is available in Community plugins.

Open a restored tab immediately after startup and check that its contents appear. Try opening today's daily note and creating, editing and saving a new note.

Windows 1.16.2 supports metadata preloading. Restart after enabling Boot Booster. Validated Android versions are Obsidian API 1.13.8 / 1.14.4 / 1.15.0 / 1.15.1 / 1.16.2. Other Android versions use normal startup until permitted on this device. The first startup builds a reference inventory. Automatic mode measures normal startup again after an app update. The interface starts in Japanese when Obsidian uses Japanese, and in English otherwise. The Language dropdown switches it immediately and saves the preference on this device.

History, its small Show all link, Copy, Clear history and JSON share one setting item. Copy and clear work with JSON closed. Startup status and diagnostics share another item. Measure normal startup disables optimizations for reference measurements; restart for each run. Timings are local observations, not native app launch time or predictions.

Notes are not cached or sent elsewhere. File inventories and the latest 20 path-free startup records stay on this device. Folder operations check their own subtree while background verification continues. Unexpected changes refresh the file list and refuse the operation; inspect the updated contents before retrying. Indexes can be provisional. Writes are checked again. This does not lock writes by external apps.

If verification fails, set File list optimization to Off and restart. To roll back, close Obsidian and restore the three backed-up plugin files, keeping `data.json`. Emulator checks do not establish physical-device speed or sync safety.
