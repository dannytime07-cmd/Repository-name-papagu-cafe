# 어디서든 이어서 작업하기

게임은 빌드 과정이 없습니다. 파일을 그대로 띄우면 돌아갑니다. 그래서 필요한 건 **저장소를 받는 것**과 **정적 파일을 서빙할 무언가**, 둘뿐입니다.

`file://` 로 직접 열면 안 됩니다. ES 모듈이 막힙니다. 서버가 있어야 합니다.

---

## 집 노트북

Git 과 Python 만 있으면 됩니다.

```
git clone -b master https://github.com/dannytime07-cmd/Repository-name-papagu-cafe.git
cd Repository-name-papagu-cafe/web-games/bunsik
python dev-server.py
```

**`-b master` 를 빼면 안 됩니다.** 저장소의 기본 브랜치가 아직 `main` 인데, 거기에는 게임이 없습니다 — `index.html` 과 `pagu.jpg` 뿐입니다. 작업은 전부 `master` 에 있어서, 그냥 `git clone` 하면 빈 저장소를 받은 것처럼 보입니다.

기본 브랜치를 `master` 로 바꾸면(아래) `-b master` 없이도 됩니다. 붙여둬서 손해는 없습니다.

### 기본 브랜치 바꾸기 (한 번만, 브라우저에서)

> **설정 페이지가 404 로 나오면** 로그인이 안 된 것입니다. 저장소가 공개여도 설정은 주인만 볼 수 있어서, 로그아웃 상태면 "없는 페이지" 가 뜹니다 — 권한 없음이 아니라 404 입니다.
>
> 폰에서 하신다면 **GitHub 앱 말고 브라우저**로 열어야 하고, Settings 탭이 안 보이면 브라우저 메뉴에서 **데스크톱 사이트 요청** 을 켜세요. 노트북에서 하는 쪽이 훨씬 편합니다.

1. https://github.com/dannytime07-cmd/Repository-name-papagu-cafe/settings/branches
2. Default branch 의 ⇄ 버튼 → **master** → Update
3. 바꾸고 나면 `main` 은 지워도 됩니다. `main` 의 커밋은 전부 `master` 안에 들어와 있어서 잃는 게 없습니다.

`http://localhost:8777` 로 열립니다. 저장소 전체가 6MB 남짓이라 금방 받습니다.

`dev-server.py` 는 캐시를 끄고 서빙합니다. 브라우저가 옛날 모듈을 붙들고 있어서 **고친 게 반영이 안 되는데 콘솔은 멀쩡한** 상황을 한 번 겪고 넣은 것입니다.

작업을 마치면 늘 하던 대로입니다.

```
git add <파일>
git commit
git push
```

회사 노트북에서 이어서 할 때는 `git pull` 부터.

### 테스트

```
node test/loop-test.mjs
```

브라우저 없이 돕니다. 손대고 나서 이것부터 돌리면 됩니다.

---

## 폰

### 보기만 할 때

GitHub Pages 를 켜면 폰 브라우저에서 바로 됩니다. 터치 조작은 이미 들어가 있습니다.

> **설정 페이지가 404 로 나오면** 로그인이 안 된 것입니다. 저장소가 공개여도 설정은 주인만 볼 수 있어서, 로그아웃 상태면 "없는 페이지" 가 뜹니다 — 권한 없음이 아니라 404 입니다.
>
> 폰에서 하신다면 **GitHub 앱 말고 브라우저**로 열어야 하고, Settings 탭이 안 보이면 브라우저 메뉴에서 **데스크톱 사이트 요청** 을 켜세요. 노트북에서 하는 쪽이 훨씬 편합니다.

**켜는 법** (한 번만, 브라우저에서):

1. https://github.com/dannytime07-cmd/Repository-name-papagu-cafe/settings/pages
2. Source → **Deploy from a branch**
3. Branch → **master** (`main` 아닙니다 — 거기엔 게임이 없습니다), 폴더는 **/ (root)**
4. Save

몇 분 뒤부터 이 주소로 열립니다.

```
https://dannytime07-cmd.github.io/Repository-name-papagu-cafe/web-games/bunsik/
```

하위 경로로 서빙해도 그대로 돕니다. 저장소에 절대 경로가 한 군데도 없어서, 어느 폴더에 올려도 에셋을 제대로 찾아갑니다. (이건 CrazyGames 가 요구하는 조건이기도 합니다.)

푸시하면 Pages 가 알아서 다시 올립니다.

### 고칠 때

- **Claude Code (claude.ai/code)** — 폰 브라우저에서 저장소를 열고 그대로 작업합니다. 폰에서 제대로 개발하는 길은 사실상 이것뿐입니다.
- **github.dev** — 저장소 페이지에서 `.` 키. 브라우저 안에서 VS Code 가 뜹니다. 폰에서는 화면이 좁아 한두 줄 고치는 정도.
- **GitHub 앱** — 오타 고치는 수준.

---

## 회사 노트북에서 폰으로 바로 보기 (같은 와이파이)

Pages 없이, 지금 고친 걸 폰에서 즉시 확인할 때.

```
python dev-server.py --lan
```

바깥에서 접속할 주소를 찍어줍니다. 폰에서 그 주소를 열면 됩니다. **같은 와이파이에 있어야** 하고, 회사 네트워크가 기기 간 통신을 막아두면 안 됩니다.
