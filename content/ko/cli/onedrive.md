---
title: "공유 폴더용 OneDrive·SharePoint CLI(co onedrive) | ConnectOnion"
description: "누군가 링크로 공유한 OneDrive나 SharePoint 폴더의 파일을 나열하고, 다운로드하고, 업로드하세요. 1.9.9 프리뷰에 포함되어 있습니다."
heading: "OneDrive와 SharePoint CLI(`co onedrive`)"
source: "51da4a78aba4"
anchors: ["who-can-do-what","what-it-changes","for-agents"]
---

누군가 링크로 공유한 OneDrive나 SharePoint 폴더의 파일을 다룹니다. 상대가 보낸 `https://<tenant>-my.sharepoint.com/:f:/g/personal/...` 또는 `https://1drv.ms/...` 링크를 쓰면 됩니다.

```bash
co auth microsoft                                             # once
co onedrive ls  <share-link>                                  # what the folder holds
co onedrive get <share-link> report.pdf --to ~/Downloads      # download one file
co onedrive put signed-letter.pdf --to <share-link>           # upload into the folder
co onedrive put v2.pdf --to <share-link> --replace            # replace a file of the same name
```

## 누가 무엇을 할 수 있나요

접근 권한은 링크와 Microsoft 로그인이 함께 결정합니다.

- 누구나 **편집**할 수 있는 링크라면 `put`에 충분합니다. `co teams`가 동작하지 않는 개인 계정(outlook.com)에서도 됩니다.
- **보기**만 허용하는 링크에서는 `ls`와 `get`을 쓸 수 있습니다. 이때 `put`은 HTTP 403으로 멈추고, 이 링크로는 내 계정이 파일을 추가할 수 없다고 알려 줍니다.
- **특정 사용자**에게 공유된 링크는 그중 한 사람으로 로그인했을 때만 동작합니다. 그렇지 않으면 Microsoft가 404로 응답하며, 오류 메시지는 링크를 확인하거나 공유받은 계정으로 로그인하라고 안내합니다.

전체 권한을 요청하는 `co auth microsoft` 로그인은 OneDrive와 SharePoint 접근을 요청합니다. `co auth microsoft --core`는 요청하지 않으므로, 이 경우 `co onedrive`가 다시 로그인하라고 요청합니다.

## 무엇을 바꾸나요

- `ls`는 읽기만 합니다.
- `get`은 새 로컬 파일 하나를 쓰며, 기존 파일은 절대 덮어쓰지 않습니다.
- `put`은 공유 폴더에 파일 하나를 추가합니다. 같은 이름의 파일이 이미 있으면 `--replace`를 붙이지 않는 한 아무것도 업로드하지 않습니다. 4 MB가 넘는 파일은 업로드 세션으로 5 MiB씩 나눠 올립니다.

`put`을 되돌리려면 OneDrive나 SharePoint에서 파일을 삭제하세요. `co onedrive`는 삭제하지 않습니다.

## 에이전트용

```python
from connectonion import Agent, OneDrive
agent = Agent("files", tools=[OneDrive()])
```

이 도구에는 `list_shared(link)`, `download_shared(link, name, to)`, `upload_to_shared(path, link, replace=False)`가 있습니다.
