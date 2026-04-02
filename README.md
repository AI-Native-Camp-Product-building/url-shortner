# URL Shortener

Next.js 기반 개인용 URL 단축 서비스.

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Prisma 7 + SQLite
- Tailwind CSS 4

## 시작하기

```bash
# 의존성 설치
npm install

# DB 마이그레이션
npx prisma migrate dev

# 개발 서버
npm run dev
```

`http://localhost:3000`에서 접속.

## API

### POST /api/shorten

URL 단축 요청.

```bash
curl -X POST http://localhost:3000/api/shorten \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/long/path"}'
```

```json
{
  "shortCode": "a1b2c3",
  "shortUrl": "http://localhost:3000/a1b2c3",
  "originalUrl": "https://example.com/long/path"
}
```

### GET /:shortCode

단축 URL 접속 시 원본 URL로 302 리다이렉트.

## 프로젝트 구조

```
app/
├── page.tsx                 # 웹 UI (입력 폼 + 결과 + 히스토리)
├── [shortCode]/route.ts     # 리다이렉트 핸들러
└── api/shorten/route.ts     # URL 단축 API
lib/
├── prisma.ts                # Prisma 클라이언트 싱글턴
└── shortcode.ts             # Base62 단축코드 생성 (crypto)
prisma/
└── schema.prisma            # DB 스키마
```

## 데이터 모델

```prisma
model Url {
  id          Int      @id @default(autoincrement())
  shortCode   String   @unique
  originalUrl String
  createdAt   DateTime @default(now())
}
```
