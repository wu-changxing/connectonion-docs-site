---
title: "Google Sheets CLI: 행 읽고 업데이트하기(co gsheet) | ConnectOnion"
description: "스크립트와 AI 에이전트를 위한 Google Sheets(구글 시트) CLI입니다. 행을 JSON으로 읽고, 행을 추가하고, 열 이름으로 행을 업데이트하세요. 1.9.9 프리뷰에 있습니다."
heading: "Google Sheets CLI(`co gsheet`)"
source: "1e2cdb420e0a"
anchors: ["commands"]
---

Google Sheet를 머리글 행의 열 이름을 기준으로 한 행씩 읽고 씁니다. 그래서 에이전트가 행 하나를 추가하거나 상태 하나를 바꿀 때, 파일 전체를 내려받아 다른 사람이 편집 중인 파일 위에 사본을 올릴 필요가 없습니다. `co gdrive`와 같은 Google 로그인을 사용합니다. Drive에 읽기 권한만 있으면 읽을 수는 있지만 쓸 수는 없습니다.

## 명령어

```bash
co gsheet list                                           # Sheets you can open
co gsheet read "Video tracker" --tab Videos              # JSON rows keyed by the header row
co gsheet read <sheet-id> --where status=filming         # only rows where a column equals a value
co gsheet append <sheet-id> --tab Videos --row '{"topic":"Teaser","status":"to film"}'
co gsheet update <sheet-id> --tab Videos --row 7 --set status=published --set views_7d=1200
```

- 시트는 URL, ID, 또는 정확한 제목으로 지정합니다. 제목이 둘 이상의 시트와 일치하면 거부하고 해당 ID들을 보여 줍니다.
- `read`는 행마다 JSON 객체 하나를 출력하며, `update`에 넣을 행 번호인 `_row`가 들어 있습니다. 빈 행은 빠집니다. `--range A1:F50`은 대신 원래 행을 그대로 읽습니다.
- `append`와 `update`에는 1행의 열 이름을 씁니다. 알 수 없는 열은 거부하고 아무것도 쓰지 않습니다. `update`는 `--set`으로 지정한 셀만 바꾸며, 1행은 바꿀 수 없습니다.
- 값은 시트에 직접 입력한 것처럼 들어갑니다. 그래서 `=SUM(B2:B9)`는 수식으로 남고 `1200`은 숫자가 됩니다.
