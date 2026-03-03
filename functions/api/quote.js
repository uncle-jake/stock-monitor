export interface Env {
  KIS_APP_KEY: string;
  KIS_APP_SECRET: string;
  KIS_BASE_URL: string; // 실전: https://openapi.koreainvestment.com:9443
}

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getKisAccessToken(env: Env): Promise<string> {
  const now = Date.now();

  // 간단 캐시(런타임 메모리). 만료 1분 전이면 재발급
  if (cachedToken && cachedToken.expiresAt > now + 60_000) return cachedToken.token;

  const res = await fetch(`${env.KIS_BASE_URL}/oauth2/tokenP`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      grant_type: "client_credentials",
      appkey: env.KIS_APP_KEY,
      appsecret: env.KIS_APP_SECRET,
    }),
  });

  const data: any = await res.json();
  if (!res.ok) {
    return Promise.reject(
      new Error(`tokenP failed: ${res.status} ${JSON.stringify(data)}`)
    );
  }

  // 문서상 access_token + 만료 정보가 함께 내려옴 :contentReference[oaicite:3]{index=3}
  const token = String(data.access_token);

  // expires_in이 있는 경우가 많아 그걸 우선 사용(없으면 24h로 가정)
  const expiresInSec = Number(data.expires_in ?? 86400);
  cachedToken = { token, expiresAt: now + expiresInSec * 1000 };

  return token;
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export const onRequest: PagesFunction<Env> = async (ctx) => {
  const url = new URL(ctx.request.url);

  // 예: /api/quote?code=005930  (삼성전자)
  const code = url.searchParams.get("code");
  if (!code) return json({ error: "code is required" }, 400);

  const token = await getKisAccessToken(ctx.env);

  // 국내주식 현재가: /uapi/domestic-stock/v1/quotations/inquire-price
  // 필수 파라미터:
  // - FID_COND_MRKT_DIV_CODE: J (주식/ETF/ETN)
  // - FID_INPUT_ISCD: 6자리 종목코드
  // tr_id: FHKST01010100 :contentReference[oaicite:4]{index=4}
  const kisUrl = new URL(
    `${ctx.env.KIS_BASE_URL}/uapi/domestic-stock/v1/quotations/inquire-price`
  );
  kisUrl.searchParams.set("FID_COND_MRKT_DIV_CODE", "J");
  kisUrl.searchParams.set("FID_INPUT_ISCD", code);

  const kisRes = await fetch(kisUrl.toString(), {
    method: "GET",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
      appkey: ctx.env.KIS_APP_KEY,
      appsecret: ctx.env.KIS_APP_SECRET,
      tr_id: "FHKST01010100",
    },
  });

  const body = await kisRes.json();
  return json(body, kisRes.ok ? 200 : kisRes.status);
};