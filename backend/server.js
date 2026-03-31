require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;

// Supabase 클라이언트 초기화
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

// 미들웨어
app.use(express.json());
app.use(cors({
  origin: [
    'https://soulharbor-kr.github.io',
    'http://127.0.0.1:5500',
    'http://localhost:5500',
    'http://localhost:3000',
    'null' // file:// 로컬 테스트용
  ],
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

// ─────────────────────────────────────
// 헬스 체크
// ─────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─────────────────────────────────────
// POST /api/apply  — 수강 신청 저장
// ─────────────────────────────────────
app.post('/api/apply', async (req, res) => {
  const { name, email, phone, company, position, motivation, message } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: '이름과 이메일은 필수입니다.' });
  }

  const { data, error } = await supabase
    .from('applications')
    .insert([{ name, email, phone, company, position, motivation, message }])
    .select();

  if (error) {
    console.error('Supabase error:', error);
    return res.status(500).json({ error: '신청 저장 중 오류가 발생했습니다.' });
  }

  res.json({ success: true, id: data[0]?.id });
});

// ─────────────────────────────────────
// POST /api/subscribe  — 뉴스레터 구독
// ─────────────────────────────────────
app.post('/api/subscribe', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: '이메일을 입력해주세요.' });
  }

  // 중복 확인
  const { data: existing } = await supabase
    .from('subscribers')
    .select('id')
    .eq('email', email)
    .single();

  if (existing) {
    return res.json({ success: true, message: '이미 구독 중입니다.' });
  }

  const { data, error } = await supabase
    .from('subscribers')
    .insert([{ email }])
    .select();

  if (error) {
    console.error('Supabase error:', error);
    return res.status(500).json({ error: '구독 처리 중 오류가 발생했습니다.' });
  }

  res.json({ success: true, id: data[0]?.id });
});

// ─────────────────────────────────────
// 서버 시작
// ─────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ AX Academy API running on port ${PORT}`);
});
