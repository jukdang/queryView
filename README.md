# QueryView

QueryView는 **DB에 직접 연결하여 SQL 쿼리를 입력하면 테이블 노드를 기반으로 물리 모델과 논리 모델을 시각적으로 확인할 수 있는 도구**입니다.

백엔드는 **FastAPI**, 프론트엔드는 **React**, 그리고 이를 하나의 데스크톱 애플리케이션으로 묶기 위해 **Electron**을 사용합니다.

---

## 주요 기능

* 데이터베이스 연결 설정
* SQL 쿼리 입력을 통한 테이블/컬럼 분석
* 테이블 노드 기반 시각화

  * 물리 모델 (실제 테이블 / 컬럼 / FK 관계)
  * 논리 모델 (엔티티 중심 표현)
* React Flow 기반 노드/엣지 시각화
* 웹 기반 실행 + Electron 기반 통합 앱 제공

---

## 아키텍처 구성

```
QueryView
 ├─ front/        # React (UI, 시각화)
 ├─ server/       # FastAPI (DB 연결, 메타데이터 분석)
```

---

## 지원 DB (예시)

* PostgreSQL
* MySQL / MariaDB
* ~~Oracle *(확장 가능)*~~

> 실제 지원 DB는 FastAPI 쪽 드라이버 설정에 따라 달라질 수 있습니다.

---

## 실행 방법

### 1. Backend (FastAPI)

#### 필수 요구사항

* Python 3.10+
* 가상환경 권장

#### 실행

```bash
python -m venv venv
source venv/bin/activate  
# Windows: venv\\Scripts\\activate

cd server && pip install -r requirements.txt

sh run.sh
# Windows: run.bat
# Or You can run directly by uvicorn
# ex) uvicorn main:app --reload --host 0.0.0.0 --port 8000
```


### 2. Frontend (React)

#### 필수 요구사항

* Node.js 22+
* npm 또는 yarn

#### 실행

```bash
cd front/my-react-app
npm install
npm run dev # for test-run
```

* 기본 접속 주소: `http://localhost:5173`

---

## Electron 통합 앱

QueryView는 웹 기반 UI를 그대로 활용하여 **Electron 기반 데스크톱 앱**으로 빌드할 수 있습니다.

### 구조

```
electron
 ├─ main.cjs
 └─ preload.cjs
```

### 개발 모드 실행

```bash
cd front/my-react-app
npm install
npm run electron
```

* 실행 전, 먼저 react dev server를 로드해햐 합니다.(`npm run dev`)

### 빌드 (EXE 생성)

```bash
npm run electron-build
```

* Windows 기준 `.exe` 파일 생성
* 단일 앱으로 Front + Back 연동 사용 가능

> ⚠️ Windows 배포 시 코드 서명 여부에 따라 보안 경고가 발생할 수 있습니다.

---

## 사용 흐름

1. QueryView 실행 (웹 또는 Electron)
2. DB 접속 정보 입력
2-1. (SQL 쿼리 입력)
3. 테이블 노드 자동 생성
4. 물리 / 논리 모델 시각화 확인
5. 시각화 상태-스냅샷 저장

---

## 기술 스택

### Frontend

* React
* React Flow
* TypeScript
* Vite / CRA

### Backend

* FastAPI
* SQLAlchemy
* DB Driver (psycopg2, pymysql 등)

### Desktop

* Electron
* electron-builder

---

## 라이선스

This project is licensed under the MIT License.

---

## 작성자

* jukdang

---

> QueryView는 **DB 및 쿼리 기반 데이터 모델을 빠르게 이해하고 공유하기 위한 도구**를 목표로 합니다.
