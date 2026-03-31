-- =============================================
-- AX Academy Supabase 테이블 설정
-- Supabase 대시보드 > SQL Editor에서 실행하세요
-- =============================================

-- 1. 수강 신청 테이블
CREATE TABLE IF NOT EXISTS applications (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  phone       TEXT,
  company     TEXT,
  position    TEXT,
  motivation  TEXT,
  message     TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 뉴스레터 구독 테이블
CREATE TABLE IF NOT EXISTS subscribers (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. RLS(행 수준 보안) 활성화 — 외부에서 직접 읽기 차단
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscribers  ENABLE ROW LEVEL SECURITY;

-- 4. service_role만 모든 작업 허용 (백엔드 서버용)
CREATE POLICY "service_role_all_applications"
  ON applications FOR ALL
  USING (auth.role() = 'service_role');

CREATE POLICY "service_role_all_subscribers"
  ON subscribers FOR ALL
  USING (auth.role() = 'service_role');
