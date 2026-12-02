# Moroccan White Gold — 원 스크롤 웹사이트

`index.html`을 더블클릭하면 브라우저에서 바로 열려요. 인터넷 연결은 필요해요(폰트와 GSAP/Lenis 라이브러리를 CDN에서 불러옴).

## 사진 넣는 법
아래 경로에 **같은 파일명**으로 사진을 넣으면 자동으로 바뀌어요. 사진이 없는 자리는 회색 박스에 경로가 적혀 보여요.

| 섹션 | 파일 경로 | 비고 |
|---|---|---|
| 인트로 (검은 박스) | `assets/images/intro/phosphate.jpg` | 화면 전체 크기로 커지므로 가로 1920px 이상 권장 |
| 모로코 소개 (사진 띠) | `assets/images/morocco/01.jpg` ~ `04.jpg` | 아주 넓은 가로형 (약 3:1). 문구는 `js/data.js`의 `morocco` |
| 카드뉴스 | `assets/images/resource/01.jpg` ~ `05.jpg` | 가로형 (16:10 정도) |
| 채굴 과정 | `assets/images/process/01.jpg` ~ `04.jpg` | 채굴 · 정제 · 이송 · 가공 순서 |
| 가공 갤러리 | `assets/images/gallery/01.jpg` ~ `05.jpg` | 클릭 시 모달에도 같은 사진이 나옴 |
| 활용 분야 원 | `assets/images/uses/agriculture.jpg`, `industry.jpg`, `daily.jpg` | 마우스를 올리면 원 안에 차오름 (서브페이지 상단에도 사용) |

- `.png`를 쓰고 싶으면 `js/data.js`(카드뉴스·채굴·갤러리) 또는 `index.html`(인트로·원 카드)에서 확장자만 바꾸면 돼요.
- 카드뉴스·갤러리 개수를 늘리거나 줄이려면 `js/data.js`에서 항목을 추가/삭제하면 점(•)과 사진 칸도 같이 바뀌어요.

## 문구 수정
- **메인 문구, 인트로 문구, 활용 분야 제목**: `index.html`
- **모로코 소개 문구, 카드뉴스 설명, 채굴 4단계 설명, 가공 갤러리 제목/설명**: `js/data.js`
- 지금 들어간 영어 문장은 모두 **임시 문구**예요. 수치(70% 등)는 사실 확인 후 수정하세요.

## 자주 바꿀 만한 값
| 무엇 | 위치 |
|---|---|
| 강조색(카드뉴스 활성 점) | `css/style.css` 맨 위 `--accent` |
| 메인 문구 하이라이트 박스 색 | `css/style.css` 맨 위 `--hl` |
| 로딩 시간 | `js/loader.js`의 `DUR` (초) |
| 로딩 사막 아이콘 모양 | `index.html`의 `loader__icon` SVG |
| 메인 분자가 마우스에 끌리는 정도 | `js/main.js`의 `setupMolecule` 안 `reach` |
| 메인 모래 알갱이 수 / 바람 세기 | `js/main.js`의 `setupDust` 안 `N`, `wind` |
| 각 섹션이 고정되는 스크롤 길이 | `js/main.js`에서 `end: () => '+=' + window.innerHeight * 숫자` |
| 모로코 소개 물방울 개수 / 확대 배율 | `js/main.js`의 `setupMorocco` 안 `COUNT`, `MAG` |
| 우측 내비 항목 이름 | `index.html`의 `side-nav__list` |

## 로고
`assets/logo/logo.svg` — 원본 로고를 따라 그린 벡터예요. 원 5개와 팔 4개를 그린 뒤 필터로 이음새를 부드럽게 녹이는 구조라, `index.html` 상단의 `<symbol id="mol">` 좌표를 바꾸면 사이트 전체 로고가 같이 바뀌어요. (메인의 움직이는 큰 로고는 `js/main.js`의 `setupMolecule` 안 좌표를 함께 바꿔야 해요)

## 폴더 구조
```
index.html
css/style.css        메인 스타일
css/sub.css          서브페이지 스타일
js/data.js           콘텐츠(문구·사진 경로)
js/loader.js         로딩 (사막 아이콘이 흰색으로 차오름 → 해)
js/cursor.js         원형 커서
js/main.js           스크롤 인터랙션 전체
sub/agriculture.html, industry.html, daily.html   서브페이지 틀
assets/logo/logo.svg
assets/images/...    사진 넣는 곳
```

## 아직 비어 있는 것
- 서브페이지 3개의 실제 내용
