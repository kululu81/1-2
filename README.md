# 영화 리뷰 SPA

React와 Supabase를 사용하는 영화 리뷰 단일 페이지 애플리케이션(SPA)입니다. 리뷰를 등록하고, 목록과 상세 내용을 조회하고, 수정하거나 삭제할 수 있습니다.

## 주요 기능

- 홈 화면과 리뷰 목록 제공
- 리뷰 등록, 상세 조회, 수정, 삭제
- 리뷰가 없거나 존재하지 않는 리뷰 ID에 접근했을 때 빈 상태 안내
- 데이터 요청 중 로딩 표시, 요청 실패 안내 및 재시도
- 리뷰 제목과 내용 필수 입력, 별점 1~5 정수 검증
- 장르와 관람일 선택 입력
- 정의되지 않은 경로를 위한 Not Found 페이지

## 기술 스택 및 개발 환경

| 기술 | 버전 또는 용도 |
|---|---|
| React | `package.json`: `^19.3.1` |
| React DOM | `package.json`: `^19.3.1` |
| Vite | `package.json`: `^8.4.3` (현재 lockfile 해석 버전: `8.4.4`) |
| React Router DOM | `^7.18.8` |
| Supabase JavaScript client | `^2.120.1` |
| JavaScript, JSX, CSS | 애플리케이션 구현 |

현재 lockfile에 설치된 Vite `8.4.4`의 Node.js 요구 버전은 `^20.19.0 || >=22.12.0`입니다. `package.json` 자체에는 `engines` 항목이 없으므로, Node.js 요구 버전은 현재 잠금된 Vite 버전 기준입니다.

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

프로젝트에서 사용할 수 있는 스크립트:

| 명령 | 설명 |
|---|---|
| `npm run dev` | Vite 개발 서버 실행 |
| `npm run build` | 배포용 파일을 `dist/`에 생성 |
| `npm run lint` | ESLint 검사 |
| `npm run preview` | 빌드 결과 로컬 미리보기 |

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

`VITE_` 접두사가 붙은 값은 브라우저에 전달될 수 있습니다. 클라이언트 앱에는 anon/public 키만 사용하고, `service_role` 키나 기타 비밀 키를 넣지 마세요. `.env`는 `.gitignore`에 포함되어 있으므로 저장소에 커밋하지 마세요. 실제 키 값은 문서나 코드에 기록하지 않습니다.

## Supabase 설정

클라이언트는 `src/lib/supabase.js`에서 위 환경 변수로 초기화됩니다. 데이터 테이블 이름은 코드에서 `reviews`로 사용합니다.

| 컬럼 | 코드에서의 사용 | 실제 DB 자료형 |
|---|---|---|
| `id` | 상세·수정·삭제 대상 식별 | 추가 확인 필요 |
| `title` | 필수 영화 제목 문자열 | 추가 확인 필요 |
| `rating` | 필수 1~5 정수 별점 | 추가 확인 필요 |
| `content` | 필수 리뷰 내용 문자열 | 추가 확인 필요 |
| `genre` | 선택 입력; 값이 비어 있으면 `null` 전송 | 추가 확인 필요 |
| `watched_at` | 선택 관람일 입력; 값이 비어 있으면 `null` 전송 | 추가 확인 필요 |
| `created_at` | 목록을 최신순으로 정렬 | 추가 확인 필요 |

코드에서 위 컬럼 이름을 사용하는 것은 확인했지만, 실제 DB 자료형, 기본값, 키 제약, null 허용 여부를 확인할 수 있는 스키마 정의는 저장소에서 찾지 못했습니다. 따라서 이 README에는 테이블 생성 SQL을 임의로 포함하지 않습니다. 실제 Supabase 프로젝트의 Table Editor에서 스키마를 확인하세요.

RLS 정책 정의도 저장소에서 확인되지 않았습니다. 이전 읽기 전용 확인에서는 anon 키를 사용한 `reviews` 조회가 성공했지만, 이것만으로 RLS 활성화 여부나 적용된 정책, 등록·수정·삭제 권한을 특정할 수는 없습니다. Supabase 대시보드에서 실제 정책을 확인하고, 앱의 익명 사용자 동작과 일치하는지 검증하세요.

## 프로젝트 구조

```text
src/
├── components/  공통 UI 및 리뷰 입력 폼
├── hooks/       리뷰 목록·상세 조회와 로딩/오류/재시도 상태
├── lib/         Supabase 클라이언트와 리뷰 변경 API
├── pages/       라우트별 페이지 컴포넌트
├── App.jsx      페이지 라우팅 설정
└── main.jsx     React 진입점 및 BrowserRouter 설정
```

## 페이지 경로

| 경로 | 화면 |
|---|---|
| `/` | 홈 |
| `/reviews` | 리뷰 목록 |
| `/reviews/new` | 리뷰 작성 |
| `/reviews/:id` | 리뷰 상세 |
| `/reviews/:id/edit` | 리뷰 수정 |
| 그 외 경로 (`*`) | Not Found |

## 배포

저장소의 배포 설정 파일과 GitHub Pages 설정을 확인했지만, 확인된 배포 URL은 없습니다. GitHub 저장소에서 배포 기록도 확인되지 않았습니다. Vercel 대시보드의 프로젝트 상태는 이 저장소에서 확인할 수 없으므로, 현재 실제 배포 여부와 주소는 **추가 확인 필요**입니다. 확인되지 않은 URL은 기재하지 않습니다.

Vercel에 배포할 때는 다음 순서로 진행합니다.

1. Vercel에서 GitHub 저장소를 가져옵니다.
2. Framework Preset을 Vite로 설정합니다. 빌드 명령은 `npm run build`, 출력 디렉터리는 `dist`입니다.
3. 프로젝트의 Environment Variables 설정에 `VITE_SUPABASE_URL`과 `VITE_SUPABASE_ANON_KEY`를 필요한 배포 환경에 등록합니다. 실제 값은 Vercel 설정 화면에만 입력하고 문서나 저장소에 기록하지 않습니다.
4. 배포 후 홈과 각 리뷰 경로, Supabase 요청을 확인합니다. 직접 리뷰 경로를 새로고침했을 때도 페이지가 열리는지 확인하고, 라우트 fallback 설정이 필요하면 Vercel 프로젝트 설정에서 추가로 구성합니다.
5. 환경 변수를 변경했다면 새 배포를 실행합니다.

실제 배포 주소가 확인되면 이 절에 추가하세요.
