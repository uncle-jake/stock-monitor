// functions/api/quote.js

let cachedToken = null;

/**
 * KIS 모의투자 토큰 발급
 */
async function getKisAccessToken(env) {
  const now = Date.now();

  // 간단 메모리 캐시 (만료 1분 전이면 재발급)
  if (cachedToken && cachedToken.expiresAt > now + 60 * 1000) {
    return cachedToken.token;
  }

  const response = await fetch(`${env.KIS_BASE_URL}/oauth2/tokenP`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      grant_type: "client_credentials",
      appkey: env.KIS_APP_KEY,
      appsecret: env.KIS_APP_SECRET,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      `Token 발급 실패: ${response.status} ${JSON.stringify(data)}`
    );
  }

  const token = data.access_token;
  const expiresIn = Number(data.expires_in || 86400);

  cachedToken = {
    token,
    expiresAt: now + expiresIn * 1000,
  };

  return token;
}

/**
 * Pages Function 핸들러
 */
export const onRequest = async (context) => {
  try {
    const { request, env } = context;
    const url = new URL(request.url);

    const code = url.searchParams.get("code");

    if (!code) {
      return new Response(
        JSON.stringify({ error: "code 파라미터가 필요합니다." }),
        { status: 400, headers: { "content-type": "application/json" } }
      );
    }

    const token = await getKisAccessToken(env);

    const kisUrl = new URL(
      `${env.KIS_BASE_URL}/uapi/domestic-stock/v1/quotations/inquire-price`
    );

    kisUrl.searchParams.set("FID_COND_MRKT_DIV_CODE", "J");
    kisUrl.searchParams.set("FID_INPUT_ISCD", code);

    const kisResponse = await fetch(kisUrl.toString(), {
      method: "GET",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
        appkey: env.KIS_APP_KEY,
        appsecret: env.KIS_APP_SECRET,
        tr_id: "FHKST01010100",
      },
    });

    const result = await kisResponse.json();

    return new Response(JSON.stringify(result), {
      status: kisResponse.ok ? 200 : kisResponse.status,
      headers: {
        "content-type": "application/json",
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: "서버 내부 오류",
        detail: String(error),
      }),
      {
        status: 500,
        headers: { "content-type": "application/json" },
      }
    );
  }
};