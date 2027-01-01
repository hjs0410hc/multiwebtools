# Multi Web Tools

브라우저에서 바로 쓰는 웹 도구 모음입니다. HTML, CSS, JavaScript만 사용하며 외부 서버가 필요 없습니다.
다음 두 라이브러리만 각 도구의 `vendor` 폴더에 포함해 씁니다.

- QR 코드 생성기: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT)
- 동영상 GIF 변환: [gifenc](https://github.com/mattdesl/gifenc) (MIT)

## 도구 추가하기

1. `tools/_template` 폴더를 복사해 `tools/` 안에 새 폴더를 만듭니다. 예: `tools/url-encode/`
2. 그 안의 `index.html`에서 `<title>`, `<meta name="description">`, `<meta name="category">`를 바꾸고 기능을 작성합니다.

메인 화면 목록은 이 값들을 읽어 자동으로 만들어집니다. 루트의 `index.html`은 고치지 않아도 됩니다.
새 카테고리 이름을 쓰면 묶음이 새로 생기고, 카테고리를 적지 않으면 '기타'에 들어갑니다. 표시 순서는 `scripts/build.mjs`의 `categories`에서 정합니다.
`_`나 `.`으로 시작하는 폴더와 `index.html`이 없는 폴더는 목록에서 제외됩니다.

## 로컬에서 보기

Node.js가 필요합니다. 도구를 추가하거나 이름을 바꾼 뒤 목록을 다시 만듭니다.

```
node scripts/build.mjs
```

그다음 `index.html`을 브라우저로 엽니다.

## 배포

`main`에 푸시하면 GitHub Actions가 목록을 만들고 GitHub Pages에 배포합니다.
처음 한 번은 저장소의 Settings → Pages에서 Source를 **GitHub Actions**로 설정해야 합니다.
