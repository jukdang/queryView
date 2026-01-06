# QueryView Electron App

React + Vite + Electron 기반의 데이터베이스 스키마 뷰어

## 설치

```bash
# 모든 의존성 설치
npm run install:all

# 또는 개별 설치
npm install
cd my-react-app && npm install
```

## 개발 모드 실행

```bash
npm run dev
```

Vite 개발 서버와 Electron 앱이 동시에 실행됩니다.

## 빌드

```bash
npm run build
```

`dist-electron` 폴더에 실행 파일이 생성됩니다.

## 구조

- `electron/` - Electron 메인 프로세스
- `my-react-app/` - React 앱
- `my-react-app/dist/` - 빌드된 React 앱
- `dist-electron/` - 패키징된 Electron 앱
