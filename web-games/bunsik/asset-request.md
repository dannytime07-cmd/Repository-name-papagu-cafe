# 에셋 요청서 (ChatGPT에 그대로 붙여넣기용)

## 먼저 알아둘 것

**낱장으로 하나씩 생성하지 마세요.** 캐릭터 15명을 15번 따로 만들면 그림체·머리 크기·선 굵기가 전부 달라져서 한 화면에 못 올립니다.
**아래 4개의 프롬프트를 각각 한 번씩** 돌려서 **시트 4장**을 받으면, 한 장 안의 것들끼리는 스타일이 통일됩니다.

### 공통 규격
- 출력 크기: **1024 x 1024** (ChatGPT 기본)
- 배경: **투명(transparent PNG)**. 투명이 안 되면 **순수 마젠타 `#FF00FF`** 배경으로 받으세요. 제가 코드에서 빼내겠습니다
- 시점: **약간 위에서 내려다보는 정면 3/4 뷰** (Monkey Mart, Stardew Valley 같은 각도). 네 장 모두 같은 각도여야 합니다
- 이미지 안에 **글자·숫자·라벨을 절대 넣지 말 것** (AI가 쓰는 글자는 깨집니다)
- 받은 파일명: `sheet-characters.png`, `sheet-food.png`, `sheet-props.png`, `bg-shop.png`

### 결과가 틀어졌을 때
- 칸 간격이 안 맞으면: "evenly spaced 4x4 grid, each figure centered in its own cell, equal margins" 를 덧붙여 재생성
- 그림체가 섞이면: 마음에 든 시트를 첨부하고 "match this exact art style" 로 다음 시트 요청
- 글자가 들어갔으면: "absolutely no text, no letters, no numbers anywhere" 추가

---

## 프롬프트 1 — 캐릭터 시트

```
A single 1024x1024 sprite sheet on a fully transparent background.
Flat vector cartoon style for a mobile game: thick clean outlines, bold flat
colors, simple shapes, soft cel shading, friendly and readable at small size.
View: three-quarter front view from a slightly elevated angle, as in a
top-down cooking management game.

Arrange exactly 16 characters in an evenly spaced 4x4 grid. Each character is
a full-body standing idle pose, arms slightly away from the body, feet visible,
centered in its own cell with equal margins. All characters must share the same
art style, the same line weight, the same lighting, and the same head size and
scale relative to each other. Absolutely no text, no letters, no numbers, no
labels, no background, no shadows on the ground, no frames or borders.

The 16 characters, in reading order (left to right, top to bottom):

Row 1
1. A cheerful Korean snack-shop owner wearing a white apron over a red shirt,
   rolled-up sleeves, a towel over one shoulder. This is the player character.
2. A young Korean soldier on leave, olive-green military uniform, short hair,
   soft green field cap, calm polite posture.
3. A quiet middle-aged Korean man in a neat grey jacket, hands in pockets,
   gentle reserved expression, warm and dignified.
4. An elderly Korean grandmother, small and slightly stooped, white hair in a
   low bun, floral blouse, soft kind smile.

Row 2
5. A friendly middle-aged Korean man, blue short-sleeved shirt, round belly,
   relaxed everyday expression, a regular customer.
6. A Korean high-school exam student, navy school uniform, round glasses,
   heavy backpack, tired but determined.
7. A Korean office worker in a white dress shirt with a loosened tie and an ID
   badge on a lanyard, checking the time, slightly rushed.
8. A Korean teenager in a navy school uniform, energetic, messy hair,
   one hand raised in a wave.

Row 3
9.  A young Korean woman on a date, soft pink cardigan, long hair, smiling
    warmly, hands clasped.
10. A young Korean man on a date, light blue shirt, neat hair, cheerful.
11. A Korean food-delivery rider, black jacket, helmet on, large insulated
    delivery bag on the back, impatient energetic stance.
12. A foreign tourist, bright yellow jacket, small backpack, camera around the
    neck, sun hat, curious excited expression.

Row 4
13. A grumpy middle-aged Korean man in a dark red shirt, arms crossed tightly,
    deep frown, impatient and difficult.
14. A Korean adult talking loudly on a mobile phone held to the ear, purple
    jacket, mouth open mid-sentence, oblivious.
15. A bald heavyset Korean man in comfortable casual clothes, sly cheeky grin,
    one hand scratching his belly, clearly here for a free meal.
16. A cheerful Korean part-time worker, late teens or early twenties, bright
    yellow t-shirt under a plain white apron, hair tied back, holding a small
    serving tray, eager helpful posture.
```

---

## 프롬프트 2 — 음식과 재료 시트

```
A single 1024x1024 sprite sheet on a fully transparent background.
Exactly the same flat vector cartoon style as the character sheet: thick clean
outlines, bold flat colors, soft cel shading, mobile game art.
View: three-quarter from a slightly elevated angle.

Arrange 16 food and kitchen items in an evenly spaced 4x4 grid, each item
centered in its own cell with equal margins, all at a consistent scale and
lighting. Absolutely no text, no letters, no numbers, no labels, no background.

Row 1
1. A white oval plate of Korean tteokbokki: cylindrical white rice cakes in
   glossy bright red sauce, chopped spring onion on top.
2. A white oval plate of Korean kimbap: six round seaweed rice rolls seen from
   above, colorful vegetable fillings visible.
3. A paper takeaway cup of fish-cake broth with steam.
4. A plate of Korean fried snacks, golden battered twigim.

Row 2
5. A small stack of plain white uncooked rice cake sticks, raw ingredient.
6. One uncut roll of kimbap, raw ingredient.
7. A clear plastic ingredient bin filled with white rice cake sticks.
8. A clear plastic ingredient bin filled with kimbap rolls.

Row 3
9.  An empty clean white oval plate.
10. A stack of three empty white plates.
11. A brown paper takeaway bag with handles, folded closed.
12. A pair of steel Korean chopsticks and a spoon resting together.

Row 4
13. A single gold coin with a simple shine.
14. A small pile of Korean banknotes and coins.
15. A red heart symbol, glossy and rounded.
16. A grey storm cloud symbol with a small lightning bolt, used to show an
    annoyed mood.
```

---

## 프롬프트 3 — 가게 집기 시트

```
A single 1024x1024 sprite sheet on a fully transparent background.
Exactly the same flat vector cartoon style as the previous sheets: thick clean
outlines, bold flat colors, soft cel shading, mobile game art.
View: three-quarter from a slightly elevated angle, consistent across all items.

Arrange 12 objects in an evenly spaced 4x3 grid, each object centered in its own
cell with equal margins and consistent scale. Absolutely no text, no letters,
no numbers, no labels, no background.

Row 1
1. A stainless steel flat griddle pan station for cooking tteokbokki, with a
   low steel rim and a red sauce surface, mounted in a counter unit.
2. A stainless steel preparation counter with a cutting board and a rolling
   mat for making kimbap.
3. A stainless steel kitchen counter unit, empty, used as a serving pass.
4. A takeaway pickup counter unit with a small steel shelf.

Row 2
5. A small square Korean diner table with a worn orange laminate top and a
   steel frame, seen from a three-quarter elevated angle.
6. A single round red plastic diner stool with steel legs.
7. A tall red menu board stand, blank with no text at all, just empty panels.
8. A commercial refrigerated display case with a glass door, empty.

Row 3
9.  A floor-standing self-order kiosk: a tall slim white cabinet with a large
    dark touchscreen tilted slightly back, a glowing blue screen with no text
    on it at all, and a small card reader on the side.
10. A compact countertop payment kiosk: a small dark card terminal on a short
    white stand, with a blank glowing screen and a card slot, no text.
11. A friendly white serving robot: a rounded wheeled base, a slim column with
    two open serving trays, and a small dark screen at the top showing two
    glowing blue dot eyes. No text anywhere.
12. A small green potted plant in a terracotta pot.
```

---

## 프롬프트 4 — 가게 배경

```
A 16:9 illustration of the inside of a small cozy Korean bunsik snack shop,
seen from a slightly elevated three-quarter angle, as a background plate for a
2D top-down cooking management game.

Flat vector cartoon style matching a mobile game: thick clean outlines, bold
flat colors, soft cel shading, warm inviting lighting.

Composition: the kitchen counter area runs along the upper third of the image,
with tiled walls in cream and warm red; the lower two thirds is an open floor
of worn beige tiles where tables will be placed; an entrance doorway with a
hanging fabric curtain sits at the lower right edge.

Leave the floor area mostly empty and uncluttered, because characters, tables
and equipment will be drawn on top of it in the game.

Absolutely no text, no letters, no numbers, no signage lettering, no people,
no furniture in the open floor area.
```

---

## 받은 다음

1. 파일 4개를 `web-games/bunsik/assets/` 안에 위 파일명 그대로 넣어주세요
2. 제가 렌더러를 이미지 기반으로 교체하고, 시트에서 각 칸을 잘라 쓰는 좌표 테이블을 만들겠습니다
3. 캐릭터를 더 늘리고 싶으면 같은 스타일로 시트를 한 장 더 받으면 됩니다

### 용량
PNG 4장이면 압축 후 보통 합계 2~5MB입니다. CrazyGames 모바일 홈 노출 기준(초기 로드 20MB)과 로딩 10초 기준 안에 충분히 들어옵니다. 다만 받은 뒤 실제 용량을 재서, 넘치면 색 수를 줄여 다시 압축하겠습니다.
