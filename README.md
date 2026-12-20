# 영화 리뷰 SPA

React와 Supabase를 사용하는 영화 리뷰 단일 페이지 애플리케이션(SPA)입니다. 리뷰를 등록하고, 목록과 상세 내용을 조회하고, 수정하거나 삭제할 수 있습니다.

- GitHub 저장소: https://github.com/kululu81/1-2
- 배포 URL: https://movie-review-nu-ecru.vercel.app/
- 배포 플랫폼: Vercel
- 배포 브랜치: `main`

## 주요 기능

- 홈 화면과 리뷰 목록 제공
- 리뷰 등록, 상세 조회, 수정, 삭제
- Supabase에 등록된 리뷰와 기존 로컬 영화 아카이브 데이터 함께 표시
- 리뷰가 없을 때 빈 상태 안내
- 존재하지 않는 리뷰 ID 및 정의되지 않은 경로에 대한 안내
- 데이터 요청 중 로딩 표시, 요청 실패 안내 및 재시도
- 폼 입력 검증: 영화 제목과 리뷰 내용 필수 입력, 별점 1~5 정수 검증
- 입력 오류 및 제출 오류 안내
- 제출 중 버튼 비활성화와 진행 상태 표시
- 필터·검색, 입력·별점 변경, 저장·재시도에 따른 화면 갱신
- 장르와 관람일 선택 입력
- React Router를 이용한 페이지 간 이동

## 기술 스택 및 개발 환경

| 기술 | 버전 또는 용도 |
|---|---|
| React | package.json: ^19.3.1 |
| React DOM | package.json: ^19.3.1 |
| Vite | package.json: ^8.4.3 (현재 lockfile 해석 버전: 8.4.4) |
| React Router DOM | ^7.18.8 |
| Supabase JavaScript client | ^2.120.1 |
| JavaScript, JSX, CSS | 애플리케이션 구현 |

현재 lockfile에 설치된 Vite 8.4.4의 Node.js 요구 버전은 ^20.19.0 또는 >=22.12.0입니다. package.json 자체에는 engines 항목이 없으므로, Node.js 요구 버전은 현재 잠금된 Vite 버전 기준입니다.

## 설치 및 실행

1. 저장소를 내려받거나 프로젝트 폴더를 준비한 뒤, 터미널에서 프로젝트 루트로 이동합니다.
2. 의존성을 설치합니다.

```bash
npm install
```

3. 아래 환경 변수 설정 절차를 따라 `.env` 파일을 준비합니다.
4. 개발 서버를 실행합니다.

```bash
npm run dev
```

터미널에 표시되는 로컬 주소를 브라우저에서 엽니다.

### 프로젝트 검증 명령

| 명령 | 설명 |
|---|---|
| `npm run dev` | Vite 개발 서버 실행 |
| `npm run build` | 배포용 파일을 dist/에 생성 |
| `npm run lint` | ESLint 검사 |
| `npm run preview` | 빌드 결과 로컬 미리보기 |
| `node --test tests/review-list-retry.test.js` | 리뷰 목록 오류·재시도·빈 상태 회귀 테스트 실행 |

## 환경 변수 설정

프로젝트 루트의 `.env.example`을 참고해 `.env` 파일을 만듭니다.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

macOS 또는 Linux:

```bash
cp .env.example .env
```

`.env`에서 다음 변수에 본인의 Supabase 프로젝트 값을 설정합니다.

| 변수 | 값 |
|---|---|
| `VITE_SUPABASE_URL` | Supabase 프로젝트 URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase의 anon/public 키 |

`VITE_` 접두사가 붙은 값은 브라우저에 전달될 수 있습니다. 클라이언트 앱에는 anon/public 키만 사용하고, `service_role` 키나 기타 비밀 키를 넣지 마세요.

`.env`는 `.gitignore`에 포함되어 있으므로 저장소에 커밋하지 않습니다. 실제 키 값은 문서나 코드에 기록하지 않습니다.

Vercel 배포 환경에서도 동일한 환경 변수를 프로젝트 설정에 등록해야 합니다. 환경 변수 변경 후에는 새 배포를 실행해야 변경 사항이 적용됩니다.

## Supabase 설정 및 선택 이유

### Supabase를 선택한 이유

이 프로젝트는 영화 리뷰를 등록하고 여러 화면에서 데이터를 조회·수정·삭제하는 기능이 필요합니다.

Supabase를 선택한 이유는 다음과 같습니다.

- 별도의 백엔드 서버와 API를 처음부터 구축하지 않고 원격 데이터베이스를 사용할 수 있습니다.
- JavaScript 클라이언트를 통해 React 애플리케이션에서 데이터베이스에 접근할 수 있습니다.
- 리뷰 등록·조회·수정·삭제 기능을 하나의 데이터 서비스로 연결하기 적합합니다.
- 로컬 개발 환경과 Vercel 배포 환경에서 환경 변수만 다르게 설정해 같은 데이터 연동 구조를 사용할 수 있습니다.

### React와 Supabase의 연동 구조

클라이언트는 `src/lib/supabase.js`에서 환경 변수를 이용해 Supabase 클라이언트를 초기화합니다.

데이터 조회와 데이터 변경은 서로 다른 경로로 분리했습니다.

**1. 데이터 조회**

```text
React 페이지
    ↓
Custom Hook
    ↓
Supabase JavaScript Client
    ↓
Supabase reviews 테이블
```

목록과 상세 조회 훅인 `useReviews`와 `useReviewDetail`에서 Supabase 클라이언트를 사용해 데이터를 조회하고 로딩·오류 상태를 관리합니다.

**2. 데이터 변경**

```text
React 페이지
    ↓
reviewsApi.js
    ↓
Supabase JavaScript Client
    ↓
Supabase reviews 테이블
```

리뷰 등록·수정·삭제는 `reviewsApi.js`에서 처리합니다.

**3. 로컬 영화 아카이브 조회**

```text
React 페이지
    ↓
movieArchive.js
    ↓
로컬 JSON 데이터
```

기존 영화 아카이브 데이터는 로컬 JSON에서 읽어오며, Supabase에 등록한 리뷰와 구분해 관리합니다.

이처럼 데이터 조회, 데이터 변경, 로컬 아카이브 조회의 역할을 분리해 화면 구성 코드와 데이터 처리 코드를 구분했습니다.

### 데이터 테이블

데이터 테이블 이름은 코드에서 `reviews`로 사용합니다.

| 컬럼 | 코드에서의 사용 | 실제 DB 자료형 |
|---|---|---|
| `id` | 상세·수정·삭제 대상 식별 | 추가 확인 필요 |
| `title` | 필수 영화 제목 문자열 | 추가 확인 필요 |
| `rating` | 필수 1~5 정수 별점 | 추가 확인 필요 |
| `content` | 필수 리뷰 내용 문자열 | 추가 확인 필요 |
| `genre` | 선택 입력; 값이 비어 있으면 null 전송 | 추가 확인 필요 |
| `watched_at` | 선택 관람일 입력; 값이 비어 있으면 null 전송 | 추가 확인 필요 |
| `created_at` | 목록을 최신순으로 정렬 | 추가 확인 필요 |

코드에서 위 컬럼 이름을 사용하는 것은 확인했지만, 실제 DB 자료형, 기본값, 키 제약, null 허용 여부를 확인할 수 있는 스키마 정의는 저장소에서 찾지 못했습니다. 따라서 테이블 생성 SQL이나 자료형을 임의로 기재하지 않습니다. 실제 Supabase 프로젝트의 Table Editor에서 확인해야 합니다.

### 연동 과정에서 주의한 점

- Supabase 프로젝트 URL과 anon/public 키를 환경 변수로 관리합니다.
- 코드에서 사용하는 컬럼명과 실제 테이블의 컬럼명이 일치해야 합니다.
- 선택 입력값이 비어 있는 경우 코드에서는 null을 전송하므로 실제 DB의 null 허용 여부를 확인해야 합니다.
- RLS(Row Level Security) 정책에 따라 익명 사용자의 조회·등록·수정·삭제 가능 여부가 달라질 수 있습니다.
- `service_role` 키는 브라우저에 노출해서는 안 됩니다.

RLS 정책 정의는 저장소에서 확인되지 않았습니다. anon 키를 사용한 조회와 실제 배포 환경의 CRUD 동작은 테스트했지만, 이것만으로 RLS 활성화 여부나 정책 내용을 특정할 수는 없습니다. 실제 정책은 Supabase 대시보드에서 확인해야 합니다.

## 프로젝트 구조

- `public/images/` : 영화 포스터 등 정적 이미지 에셋
- `src/components/` : 공통 UI 및 리뷰 입력 폼
- `src/data/` : 초기·보조 데이터 및 매핑 파일
- `src/hooks/` : 리뷰 목록·상세 조회와 로딩·오류·재시도 상태 훅
- `src/lib/` : Supabase 클라이언트와 리뷰 변경 API
- `src/pages/` : 라우트별 페이지 컴포넌트
- `src/App.jsx` : 페이지 라우팅 설정
- `src/main.jsx` : React 진입점 및 BrowserRouter 설정
- `tests/review-list-retry.test.js` : 오류·재시도·빈 목록 회귀 테스트

## 페이지 경로

| 경로 | 화면 | 주요 역할 |
|---|---|---|
| `/` | 홈 | 애플리케이션 진입 화면 |
| `/reviews` | 리뷰 목록 | 리뷰 목록 조회 |
| `/reviews/new` | 리뷰 작성 | 새 리뷰 등록 |
| `/reviews/:id` | 리뷰 상세 | 특정 리뷰 조회 및 삭제 |
| `/reviews/:id/edit` | 리뷰 수정 | 기존 리뷰 수정 |
| 그 외 경로 (`*`) | Not Found | 정의되지 않은 경로 안내 |

`BrowserRouter`를 사용해 URL에 따라 화면을 전환합니다. 정의되지 않은 주소로 이동하면 와일드카드 경로가 Not Found 페이지를 표시합니다.

## CRUD 데이터 흐름

| 기능 | 화면 | 동작 |
|---|---|---|
| Create | 리뷰 작성 | 입력값 검증 후 Supabase에 리뷰 등록 |
| Read | 리뷰 목록 | Supabase 리뷰와 로컬 영화 아카이브 데이터를 함께 표시 |
| Read | 리뷰 상세 | 리뷰 ID를 기준으로 Supabase 리뷰 또는 로컬 아카이브 데이터 조회 |
| Update | 리뷰 수정 | Supabase 리뷰 데이터를 불러와 수정 내용 저장 |
| Delete | 리뷰 상세 | Supabase 리뷰 삭제 후 목록에서 결과 확인 |

리뷰 목록은 Supabase에 등록된 리뷰뿐 아니라 기존 로컬 영화 아카이브 데이터도 함께 표시하도록 구성했습니다. 로컬 아카이브 데이터는 Supabase CRUD 대상과 구분해 처리합니다.

목록과 상세 조회는 커스텀 훅을 통해 비동기 요청 상태를 관리합니다. 리뷰 등록·수정·삭제는 `reviewsApi.js`를 통해 Supabase에 반영하고, 화면에서는 변경 결과를 확인할 수 있도록 구성했습니다.

## 컴포넌트와 상태 관리

### 컴포넌트 분리 기준

페이지 전체를 하나의 컴포넌트에 작성하지 않고, 여러 화면에서 공통으로 사용할 수 있는 UI와 각 화면의 역할을 분리했습니다.

| 구성 요소 | 역할 |
|---|---|
| `Loading` | 데이터 요청 중 로딩 상태 표시 |
| `ErrorState` | 요청 실패 메시지와 재시도 기능 표시 |
| `EmptyState` | 표시할 데이터가 없는 경우 안내 |
| `ReviewForm` | 리뷰 제목·내용·별점·장르·관람일 입력 및 검증 |
| `pages/` | URL에 대응하는 화면 구성 |
| `hooks/` | 데이터 요청 및 비동기 상태 관리 |
| `lib/` | Supabase 연결 및 데이터 요청 처리 |

### 공통 컴포넌트의 실제 사용 위치

- `Loading`: 리뷰 목록·상세·수정 화면에서 데이터를 불러오는 동안 사용합니다.
- `ErrorState`: 리뷰 목록·상세·수정 화면에서 데이터 요청이 실패했을 때 사용하며, 재시도 기능을 제공합니다.
- `EmptyState`: 리뷰 목록이 비어 있거나 존재하지 않는 리뷰에 접근한 경우, 또는 로컬 아카이브 항목의 수정이 제한되는 경우 사용합니다.
- `ReviewForm`: 리뷰 등록 화면과 Supabase 리뷰 수정 화면에서 공통으로 사용합니다.

공통 컴포넌트를 분리하면 화면마다 반복되는 UI와 상태 처리 방식을 통일할 수 있습니다. 각 페이지는 해당 화면에 필요한 데이터와 이벤트 처리에 집중하도록 구성했습니다.

### Props와 State의 차이

React에서 props는 부모 컴포넌트가 자식 컴포넌트에 전달하는 값이고, state는 컴포넌트 내부에서 변경하며 관리하는 값입니다.

이 프로젝트의 `ReviewForm`에서 두 개념을 다음과 같이 사용합니다.

- **Props:** `initialValues`는 부모 컴포넌트에서 전달하는 초기 입력값입니다. 새 리뷰 작성에서는 기본값을 사용하고, 리뷰 수정에서는 기존 리뷰 데이터를 초기값으로 전달할 수 있습니다.
- **State:** `values`는 `useState`로 관리하는 폼 입력 상태입니다. 사용자가 제목이나 내용을 입력하거나 별점을 변경하면 상태가 업데이트됩니다.
- **렌더링:** state가 변경되면 React가 컴포넌트를 다시 렌더링해 변경된 입력값과 검증 결과를 화면에 반영합니다.

개념적으로 다음과 같은 흐름입니다.

```jsx
function ReviewForm({ initialValues = emptyValues }) {
  const [values, setValues] = useState({
    ...emptyValues,
    ...initialValues,
  });

  // 입력 이벤트에 따라 values를 변경하고
  // 변경된 state를 화면에 반영합니다.
}
```

즉, 부모가 전달하는 초기값은 props이고, 사용자의 입력에 따라 계속 변경되는 현재 입력값은 state입니다.

### Custom Hook을 사용하는 이유

`useReviews`와 상세 조회용 훅은 데이터 요청과 비동기 상태 관리를 담당합니다.

페이지 컴포넌트가 직접 모든 데이터 요청과 로딩·오류 처리를 담당하면 화면 코드가 복잡해지고 같은 로직이 반복될 수 있습니다.

커스텀 훅으로 데이터 처리 로직을 분리하면 다음과 같은 장점이 있습니다.

- 페이지는 데이터 표시와 사용자 이벤트에 집중할 수 있습니다.
- 데이터 요청과 로딩·오류·재시도 처리를 한 곳에서 관리할 수 있습니다.
- 같은 데이터 처리 로직을 여러 화면에서 재사용하기 쉽습니다.
- API 구현과 화면 구현을 독립적으로 수정하기 쉬워집니다.

### useEffect와 비동기 요청 흐름

목록 조회 훅에서는 `useEffect`를 사용해 데이터 요청 시점을 관리합니다.

`useReviews`의 `reloadKey`는 재조회가 필요한 경우 변경되는 값입니다. 이 값이 바뀌면 `useEffect`가 다시 실행되어 리뷰 목록을 요청합니다.

상세 조회에서는 URL에서 전달받은 리뷰 ID가 요청 대상이 됩니다. 리뷰 ID가 바뀌면 해당 ID에 맞는 데이터를 다시 조회해야 합니다.

전체적인 흐름은 다음과 같습니다.

```text
URL 또는 사용자 이벤트 변경
          ↓
페이지 및 라우트 파라미터 확인
          ↓
Custom Hook의 요청 조건 변경
          ↓
useEffect 실행 및 API 요청
          ↓
로딩 / 성공 / 오류 상태 변경
          ↓
React가 상태에 맞는 화면 렌더링
```

### 상태별 화면 처리

| 상태 | 화면 처리 | 사용 예시 |
|---|---|---|
| Loading | `Loading` 표시 | 리뷰 목록 및 상세 데이터 요청 중 |
| Error | `ErrorState` 표시 | 조회 실패 및 재시도 필요 |
| Empty | `EmptyState` 표시 | 리뷰 목록이 비어 있거나 조회 대상이 없는 경우 |
| Success | 조회 데이터 표시 | 리뷰 목록 및 상세 내용 표시 |
| Submitting | 제출 중 표시 및 버튼 비활성화 | 리뷰 등록 또는 수정 요청 중 |

오류 상태에서는 재시도 핸들러를 연결해 사용자가 다시 요청할 수 있도록 했습니다. 빈 목록은 요청 실패와 구분해 별도의 안내를 표시합니다.

## 이벤트와 렌더링 연결

사용자의 이벤트에 따라 state를 변경하고, 변경된 state를 기반으로 화면을 다시 렌더링합니다.

| 사용자 이벤트 | 상태 변경 | 화면 반응 |
|---|---|---|
| 리뷰 제목 입력 | 폼 입력 state 변경 | 입력한 제목 표시 및 검증 결과 반영 |
| 별점 변경 | 별점 state 변경 | 선택한 별점 반영 |
| 리뷰 검색·필터 변경 | 검색·필터 관련 state 변경 | 조건에 맞는 목록 표시 |
| 재시도 버튼 클릭 | 재조회 트리거 변경 | 데이터를 다시 요청하고 로딩 상태 표시 |
| 등록·수정 버튼 클릭 | 제출 상태 변경 | 제출 중 버튼 비활성화 및 진행 상태 표시 |
| 요청 완료 | 로딩·제출 상태 변경 | 성공 결과 또는 오류 안내 표시 |

이벤트 핸들러가 state를 변경하고, React가 변경된 state를 바탕으로 UI를 갱신하는 구조입니다.

## 테스트 및 검증

### 개발 환경 검증

- `npm run lint` 실행 및 통과
- `npm run build` 실행 및 통과
- 리뷰 목록 오류·재시도·빈 상태 회귀 테스트 실행 및 통과
- Node.js 테스트 결과: 2개 테스트 통과

회귀 테스트에서는 다음 항목을 확인했습니다.

- Supabase 요청 실패 시 오류 상태 표시
- 재시도 후 요청이 성공하면 정상 데이터 표시
- 빈 배열을 반환하면 오류가 아닌 빈 상태 표시

### Production 배포 환경 검증

2026-12-20 Vercel Production URL에서 직접 확인했습니다.

| 검증 항목 | 확인 결과 |
|---|---|
| 홈 화면 접속 | 정상 |
| `/reviews` 직접 접속 | 정상 |
| `/reviews` 새로고침 | 정상 |
| `/reviews/new` 직접 접속 | 정상 |
| 존재하지 않는 경로 접속 | Not Found 화면 표시 |
| Supabase 데이터 조회 | 정상 |
| 리뷰 등록(Create) | 정상 |
| 리뷰 상세 조회(Read) | 정상 |
| 리뷰 수정(Update) | 정상 |
| 리뷰 삭제(Delete) | 정상 |

실제 CRUD 테스트에서는 테스트용 리뷰를 등록하고 상세 화면에서 조회한 다음, 별점과 리뷰 내용을 수정했습니다. 이후 해당 테스트 리뷰를 삭제하고 목록에서 더 이상 표시되지 않는 것을 확인했습니다.

테스트용 데이터는 확인 후 삭제했으며, 현재 운영 데이터로 남겨두지 않았습니다.

## 구현 메모 (과제 목표 요약)

- **SPA 구현:** React Router를 사용해 페이지 전체를 다시 로드하지 않고 URL에 따라 화면을 전환합니다.
- **컴포넌트 분리:** 라우트 단위 화면(`pages`)과 재사용 UI(`components`), 비동기 상태(`hooks`), 원격 연동(`lib`)을 분리했습니다.
- **Props와 State:** 부모에서 전달하는 초기값과 컴포넌트 내부에서 변경되는 입력 상태를 구분해 사용합니다.
- **상태 흐름:** 폼 입력·제출 상태와 목록·상세 조회 상태를 구분하고 로딩·빈 상태·오류 및 재시도를 일관된 패턴으로 렌더링합니다.
- **비동기 처리:** 라우트 파라미터나 재시도 트리거 변경에 맞춰 요청을 수행하고, 실패 시 오류 상태와 재시도 핸들러로 복구합니다.
- **이벤트 처리:** 입력·검색·필터·별점·저장·재시도 이벤트에 따라 state를 변경하고 UI를 갱신합니다.
- **원격 데이터 관리:** Supabase를 이용해 리뷰 CRUD를 구현했습니다.
- **선택 및 보너스 항목:** 전역 상태, 메모이제이션, 인증·보호 라우트 적용 여부는 저장소 기준 추가 확인이 필요합니다.

## 배포

- 배포 플랫폼: Vercel
- Production URL: https://movie-review-nu-ecru.vercel.app/
- GitHub 저장소: https://github.com/kululu81/1-2
- 배포 브랜치: `main`

### Vercel 배포 설정

| 항목 | 설정 |
|---|---|
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Environment Variables | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |

React Router의 하위 경로에 직접 접근하거나 새로고침할 때도 앱이 정상적으로 표시되도록 `vercel.json`에 rewrite 설정을 적용했습니다.

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/"
    }
  ]
}
```

실제 배포 주소에서 홈, 리뷰 목록, 리뷰 작성, Not Found 화면과 Supabase CRUD 기능을 확인했습니다.

환경 변수의 실제 값은 Vercel 프로젝트 설정에만 입력하며 문서나 저장소에 기록하지 않습니다.

### Production CRUD 실행 화면

Vercel Production 환경에서 리뷰 등록·조회·수정·삭제 기능을 직접 실행하고 다음 화면을 캡처했습니다.

**1. 리뷰 등록 화면 (Create)**

![리뷰 작성 화면](public/images/01-review-create.png)

**2. 리뷰 목록 화면 (Read - List)**

![리뷰 목록 화면](public/images/02-review-list.png)

**3. 리뷰 상세 화면 (Read - Detail)**

![리뷰 상세 화면](public/images/03-review-detail.png)

**4. 리뷰 수정 화면 (Update)**

![리뷰 수정 화면](public/images/04-review-edit.png)

**5. 리뷰 삭제 후 목록 화면 (Delete)**

![리뷰 삭제 확인 화면](public/images/05-review-delete.png)

위 화면은 실제 Vercel 배포 사이트에서 CRUD 기능을 수행한 결과입니다.