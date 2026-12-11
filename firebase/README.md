# 人気順の共有カウンター

集計先は既存 Firebase プロジェクト `rakugakisuma` の `(default)` Firestore です。既存の `/characters` と `/characters/{id}/reports` のルールは変更せず、`gallery-popularity.rules.inc` を `/databases/{database}/documents` の内側に追加しました。

| パス | 内容 | 権限 |
| --- | --- | --- |
| `galleryPopularity/v1/projects/{slug}` | `count`（整数）、`updatedAt`（サーバー時刻） | 合計は公開。増分1のみ、当日の本人の記録と同時に更新 |
| `galleryPopularity/v1/receipts/{day}/opens/{slug}_{uid}` | `slug`、匿名認証の `uid`、`openedAt`（サーバー時刻） | 本人のみ単件取得可。新規作成のみ、一覧・更新・削除は不可 |

`day` は日本時間の暦日を示す整数文字列です。サーバー時刻を9時間ずらして日付を取り、ミリ秒で表します。二つの文書は同じ commit で書き、`getAfter` で相互に検証します。単独での加算、合計の上書き・減算、同一匿名IDの同日同作品への再加算は拒否します。訪問者の名前・メール・ゲームの保存内容は送信しません。

作品を追加するときは `dist/projects.js` と、この追加ルールの `galleryProject`・`galleryOwnReceipt` にslugを追加します。既存ゲーム側のルールを再公開する場合も、ギャラリーの追加部分を含めてください。この断片単独で全ルールを置き換えないでください。

公開前に、Firebase公式 Rules API でコンパイルし、現行ルールのSHA256が調査時と一致することと、既存部分が完全に保持されることを確認しました。実通信でも、別の匿名ユーザーが同じ合計を読み、1→2へ加算できること、重複・不正書き換え・他人の記録の取得・記録一覧・削除が拒否されることを確認しています。実通信テスト用のカウンターと匿名ユーザーは除去しました。

2026-10-11 のデプロイ記録：

- 変更前 ruleset: `projects/rakugakisuma/rulesets/c03fe5ba-2d76-49b5-adf2-3787c60801f9`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/46ab979a-d2fa-434e-830c-cdff4e304d54`
- 既存ソース SHA256: `d170fcb4d47491a62a95d8ad13cd7167bf069bb7f24e0d0ac538280f1a7ad9e4`

変更前の ruleset はゲームルールを復元するための参照です。戻す場合は、その後の変更がないことを確認してから操作してください。ギャラリーの集計データはルール変更で消去されません。

仕様の確認元：[Firebase Auth REST API](https://firebase.google.com/docs/reference/rest/auth)、[Firestore Write](https://firebase.google.com/docs/firestore/reference/rest/v1/Write)、[原子的な書き込みとgetAfter](https://firebase.google.com/docs/firestore/manage-data/transactions)。


2026-10-21: 既存のゲームとギャラリーの制限を保持し、`souiuimi`・`kanji-tower`・`leaf-stream-race`・`guchitter`・`mato` の5件を集計対象に追加しました。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/46ab979a-d2fa-434e-830c-cdff4e304d54`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/fbe3c7c4-5d28-4d36-8acb-f922cbea343d`
- 既存ルール SHA256: `7dd46a02be150c0e2eb2d1e4290a1a0e5ba9741c9e9308204c42a51de0e25e03`

2026-10-21: `BOUNCEPARADE` を18番目の集計対象に追加しました。既存ゲームと17作品の集計制限は保持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/fbe3c7c4-5d28-4d36-8acb-f922cbea343d`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/aa9887f7-6a1c-4aca-bc59-fa7e4d665c68`
- 既存ルール SHA256: `c377a134e0064e7936d8af622a9303912f4646f37da0ef12ef3422c89762ae6c`

2026-10-27: `garbage-truck` を19番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、18作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/aa9887f7-6a1c-4aca-bc59-fa7e4d665c68`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/6a2d0e1d-c720-4950-9767-82a606a8a1d8`
- 変更前 SHA256: `ceaee099cb8183eb032236303917d62f64c39056ee622efcea45fefabf2547ac`
- 変更後 SHA256: `168397c294c39d8dc19b502e0bbef4568fd9f5ce57b1cb488f42d7a1ed3cd770`
- 公式 Rules API のコンパイル結果: エラー・警告なし。公開直前の現行ソース一致と、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの書き込みは行っていません。

2026-10-27: `senju-otedama` を20番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、19作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/6a2d0e1d-c720-4950-9767-82a606a8a1d8`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/66f86624-0db0-4a6c-8d82-e6ea1a296f59`
- 変更前 SHA256: `168397c294c39d8dc19b502e0bbef4568fd9f5ce57b1cb488f42d7a1ed3cd770`
- 変更後 SHA256: `e4df4e8469dc299bfc5ea0c759f265b890e2530a2a323ad9077d0e0b09478183`
- 公式 Rules API のコンパイル結果: エラー・警告なし。調査時と公開直前のルール一致、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-10-28: `climbing-the-mast` を21番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、20作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/66f86624-0db0-4a6c-8d82-e6ea1a296f59`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/882bb150-35b5-42ed-bd70-eb034aa38bf5`
- 変更前 SHA256: `e4df4e8469dc299bfc5ea0c759f265b890e2530a2a323ad9077d0e0b09478183`
- 変更後 SHA256: `0b81a08f607825d89eb624bb81ffceb1ee15c973ac4c53b04382eda9d35bd92a`
- 公式 Rules API のコンパイル結果: エラー・警告なし。調査時と公開直前のルール一致、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-10-28: `ishikoro`・`command`・`baby-race`・`antlion`・`hokorichan` の5作品を追加し、集計対象を26作品にしました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、21作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/882bb150-35b5-42ed-bd70-eb034aa38bf5`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/decbbf8d-3b19-4cb6-846e-80a91d0d9900`
- 変更前 SHA256: `0b81a08f607825d89eb624bb81ffceb1ee15c973ac4c53b04382eda9d35bd92a`
- 変更後 SHA256: `402e9a97e9d53400967d04702b06c38c73359f05aa8b5413a2fdf454935e8384`
- 公式 Rules API のコンパイル結果: エラー・警告なし。調査時と公開直前のルール一致、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-10-29: `pancake` を27番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、26作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/decbbf8d-3b19-4cb6-846e-80a91d0d9900`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/7123a2a9-4bc9-4d6d-a8de-4a3cd7fd063c`
- 変更前 SHA256: `402e9a97e9d53400967d04702b06c38c73359f05aa8b5413a2fdf454935e8384`
- 変更後 SHA256: `ad30a32b0e3f7085c2e78057a088c9c706de4f2494bec30e22ffbfbabf768f6e`
- 公式 Rules API のコンパイル結果: エラー・警告なし。調査時と公開直前のルール一致、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-10-30: `nira` を28番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、27作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/7123a2a9-4bc9-4d6d-a8de-4a3cd7fd063c`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/26e79e9c-5caf-49e8-85c1-98c91a6e5018`
- 変更前 SHA256: `ad30a32b0e3f7085c2e78057a088c9c706de4f2494bec30e22ffbfbabf768f6e`
- 変更後 SHA256: `c0597de6d610ffab1998a5f778e13e9fe9288666549f1c432045171b0b25c3e1`
- 公式 Rules API のコンパイル結果: エラー・警告なし。調査時と公開直前のルール一致、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-10-30: `horse10-000` を29番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、28作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/26e79e9c-5caf-49e8-85c1-98c91a6e5018`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/48f48384-a02b-4e75-8483-cc2a379e3f9c`
- 変更前 SHA256: `c0597de6d610ffab1998a5f778e13e9fe9288666549f1c432045171b0b25c3e1`
- 変更後 SHA256: `6dfbff80652ed124a1722554a8bb21189d40d3b177dab27893c63352b5b17e01`
- 公式 Rules API のコンパイル結果: エラー・警告なし。調査時と公開直前のルール一致、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-10-31: `akashiro` を30番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、29作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/48f48384-a02b-4e75-8483-cc2a379e3f9c`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/cc838998-ba4d-421e-b9cf-05d468a105ff`
- 変更前 SHA256: `6dfbff80652ed124a1722554a8bb21189d40d3b177dab27893c63352b5b17e01`
- 変更後 SHA256: `c200bc8c2c496e3eeb25c2d635f2ea0d3f7ac6640da91f9deac9414ce62b7d53`
- 公式 Rules API のコンパイル結果: エラー・警告なし。調査時と公開直前のルール一致、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-11-01: `seesaw_jump` を31番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、30作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/cc838998-ba4d-421e-b9cf-05d468a105ff`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/9ed25684-c97f-4f49-aab3-ddd12e1079b1`
- 変更前 SHA256: `c200bc8c2c496e3eeb25c2d635f2ea0d3f7ac6640da91f9deac9414ce62b7d53`
- 変更後 SHA256: `e6e2ed5a264cc4d8a52b32ade6931fcfd7d70a2fa565595e7827354bcd26b5e2`
- 公式 Rules API のコンパイル結果: エラー・警告なし。調査時と公開直前のルール一致、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-11-03: `plant` を32番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、31作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/9ed25684-c97f-4f49-aab3-ddd12e1079b1`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/d2914386-6f70-4d97-bfa4-41a8002fc332`
- 変更前 SHA256: `e6e2ed5a264cc4d8a52b32ade6931fcfd7d70a2fa565595e7827354bcd26b5e2`
- 変更後 SHA256: `1a37b30cadb0c355cb4246b54ffe90691f342e2403d1774353c9e82f0361f1d1`
- 公式 Rules API のコンパイル結果: エラー・警告なし。調査時と公開直前のルール一致、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-11-04: `seesaw-sky` を33番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、32作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/d2914386-6f70-4d97-bfa4-41a8002fc332`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/a3f69a6b-26e1-4950-b40a-98abcacceb14`
- 変更前 SHA256: `1a37b30cadb0c355cb4246b54ffe90691f342e2403d1774353c9e82f0361f1d1`
- 変更後 SHA256: `dda2a402fceb801032a95caedd7452953fee08a06d21d5ebe9f4afeded2e1d6d`
- 公式 Rules API のコンパイル結果: エラー・警告なし。調査時と公開直前のルール一致、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-11-04: `Crab-sumo` を34番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。URLと同じ大文字小文字を維持しています。既存ゲーム、33作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/a3f69a6b-26e1-4950-b40a-98abcacceb14`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/261a02a7-4f92-46ae-b83d-6c0ac10289d0`
- 変更前 SHA256: `dda2a402fceb801032a95caedd7452953fee08a06d21d5ebe9f4afeded2e1d6d`
- 変更後 SHA256: `306aa4c1108c312b961fe4d2653e63fa7bbc9ca7617c6b1c4056a6b6aaec4614`
- 公式 Rules API のコンパイル結果: エラー・警告なし。調査時と公開直前のルール一致、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-11-07: `581run` を35番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、34作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/261a02a7-4f92-46ae-b83d-6c0ac10289d0`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/3b9c9dfe-90fe-4718-bb58-dbf2f169aebc`
- 変更前 SHA256: `306aa4c1108c312b961fe4d2653e63fa7bbc9ca7617c6b1c4056a6b6aaec4614`
- 変更後 SHA256: `50266d11feef754ebf180456c1f7484024416370964d776cc009e618db03da8f`
- 公式 Rules API のコンパイル結果: エラー・警告なし。中断後の本番再確認、公開直前の競合確認、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-11-08: `geddan` を36番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、35作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/3b9c9dfe-90fe-4718-bb58-dbf2f169aebc`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/ef37e70d-a9df-497a-a207-f4a91531cfef`
- 変更前 SHA256: `50266d11feef754ebf180456c1f7484024416370964d776cc009e618db03da8f`
- 変更後 SHA256: `138172e941344dfb894e5eaa5de824a02d69f51912f4b61c515585a13ddad0f6`
- 公式 Rules API のコンパイル結果: エラー・警告なし。本番基準と公開直前の競合確認、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-11-09: `donburi_maker` を37番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、36作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/ef37e70d-a9df-497a-a207-f4a91531cfef`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/fba5606d-c828-423f-93cc-36bffa1bd99a`
- 変更前 SHA256: `138172e941344dfb894e5eaa5de824a02d69f51912f4b61c515585a13ddad0f6`
- 変更後 SHA256: `253a175af3a1491360630f5719a3af187be704dae406c608280ba408e29c4a73`
- 公式 Rules API のコンパイル結果: エラー・警告なし。本番基準と公開直前の競合確認、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-11-10: `chirimen` を38番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。既存ゲーム、37作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/fba5606d-c828-423f-93cc-36bffa1bd99a`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/f0deba6e-6076-4b61-b8f9-a74b4d21545f`
- 変更前 SHA256: `253a175af3a1491360630f5719a3af187be704dae406c608280ba408e29c4a73`
- 変更後 SHA256: `6b32c19c9918b9ceba32692be8dad060b8cc55e1c01182446f865adeb8e3f19d`
- 公式 Rules API のコンパイル結果: エラー・警告なし。本番基準と公開直前の競合確認、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-11-11: `THE_MENKO` を39番目の集計対象に追加しました。変更は `galleryProject`・`galleryOwnReceipt` の許可リストへの追加のみです。URLと同じ大文字小文字を維持しています。既存ゲーム、38作品の集計、日本時間での同日重複防止、本人だけの記録取得、加算以外の書き込み拒否は維持しています。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/f0deba6e-6076-4b61-b8f9-a74b4d21545f`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/53c62a8f-afe1-44c6-a3d7-1b7c148f2012`
- 変更前 SHA256: `6b32c19c9918b9ceba32692be8dad060b8cc55e1c01182446f865adeb8e3f19d`
- 変更後 SHA256: `fdf0e4fd3eae5cf25c2f17a906a8a4f018aa4a439012c72fd6eaaac99db46413`
- 公式 Rules API のコンパイル結果: エラー・警告なし。本番基準と公開直前の競合確認、許可リスト2箇所だけの変更、公開後のルールセット・ソース一致を確認しました。ゲームや集計のデータへの読み書きは行っていません。

2026-11-13: `shodo` を40番目の集計対象に追加しました。カウンターと当日記録の許可リストの2箇所を更新しました。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/53c62a8f-afe1-44c6-a3d7-1b7c148f2012`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/25b75925-0132-4c05-8725-8a3141a13361`
- 変更前 SHA256: `fdf0e4fd3eae5cf25c2f17a906a8a4f018aa4a439012c72fd6eaaac99db46413`
- 変更後 SHA256: `21b64787361b77ea0594af370650843a3e80fc2a690cc9f9b1e0e5da55f81cd6`
- 公式 Rules API のコンパイル結果: エラー・警告なし。公開前後のソースを照合し、既存ルールが保たれていることを確認しました。

2026-11-14: `3DSTG` を41番目の集計対象に追加しました。カウンターと当日記録の許可リストの2箇所を更新しました。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/25b75925-0132-4c05-8725-8a3141a13361`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/47927397-219e-4e91-bd59-d5709b70c112`
- 変更前 SHA256: `21b64787361b77ea0594af370650843a3e80fc2a690cc9f9b1e0e5da55f81cd6`
- 変更後 SHA256: `54ef0d16454bc4cd2dd33a9f58e27b02ba680a4ea47c7b3535910751f05b4081`
- 公式 Rules API のコンパイル結果: エラー・警告なし。公開前後のソースを照合し、既存ルールが保たれていることを確認しました。

2026-11-19: `otoyoke` を42番目の集計対象に追加しました。カウンターと当日記録の許可リストの2箇所を更新しました。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/47927397-219e-4e91-bd59-d5709b70c112`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/e9bf9336-d060-4125-8bd6-094a8ab8ed5c`
- 変更前 SHA256: `54ef0d16454bc4cd2dd33a9f58e27b02ba680a4ea47c7b3535910751f05b4081`
- 変更後 SHA256: `c9525482de59c9ca0f78f663ba8dc7a5594e2e6509144bcc0b8e1c8247e6c098`
- 公式 Rules API のコンパイル結果: エラー・警告なし。公開前後のソースを照合し、既存ルールが保たれていることを確認しました。

2026-11-21: `katsuo` を43番目の集計対象に追加しました。カウンターと当日記録の許可リストの2箇所を更新しました。

- 変更前 ruleset: `projects/rakugakisuma/rulesets/e9bf9336-d060-4125-8bd6-094a8ab8ed5c`
- 変更後 ruleset: `projects/rakugakisuma/rulesets/58e63565-cd3f-42ca-b061-a0f550819287`
- 変更前 SHA256: `c9525482de59c9ca0f78f663ba8dc7a5594e2e6509144bcc0b8e1c8247e6c098`
- 変更後 SHA256: `9b2d3a4605cc904cf787b80b6ebf2aa594b4092d6cee311b4c3cab03ce507a9e`
- 公式 Rules API のコンパイル結果: エラー・警告なし。公開前後のソースを照合し、既存のルールと42作品の集計条件が保たれていることを確認しました。

2026-11-22: 第44作 CHAIN SLASH（issen）を集計対象に追加。公式 Rules API の検証と公開後の照合に成功。公開ルールセット 964e32b7-ebd6-46c5-9fa9-270207dbcc84、SHA256 4af91f2f57a16a2e34464074573a8aff2d568e2af0e3003ef01a96b8d6d72de9。

2026-11-23: 第45作 天空パルクール SKY STAIRS RUSH（parkour）を集計対象に追加。公式 Rules API の検証と公開後の照合に成功。公開ルールセット f1c7c696-ed43-41a6-bb1f-a1b154b9909f、SHA256 e3f5d5b76b983267edb2f4b39af6158568fa353880501644f3e9fb7971e51de5。

2026-11-29: 第46作 絶対に勝つな。（marubatsu）を集計対象に追加。公式 Rules API の検証と公開後の照合に成功。公開ルールセット ea194a66-4daa-4229-babf-81b00041f77d、SHA256 910ea2458d9988160e41f61d5393776e57af39dbcfc050b54e55e820e1e3a68d。

2026-12-03: 第47作 ヒトそだて（human）を集計対象に追加。公式 Rules API で検証し、公開後のソースを照合。公開ルールセット 58651db3-2853-4f5a-9da5-8881123c1f8f、SHA256 0ca6bd7e5eb05dc89c88b8415a476cc51bea6642603135c136185cda2289fc2b。

2026-12-12: 第48〜51作（Major-battle、earphone、unko-snake、kachimori）を集計対象に追加。公式 Rules API で検証し、公開後のソースを照合。公開ルールセット 27644b3c-b354-4c6e-abbe-849944705592、SHA256 36d992afc4187dff04a5cf838f378613a65e027ad84a3dffe3b7ffa08cd8f0c1。
