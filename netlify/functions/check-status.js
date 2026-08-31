const fetch = global.fetch;
const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

function upstashGet(key) {
  if (!UPSTASH_URL || !UPSTASH_TOKEN) throw new Error('UPSTASH not configured');
  const url = `${UPSTASH_URL}/get/${encodeURIComponent(key)}`;
  return fetch(url, { headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` } }).then(r => r.json()).then(j => j.result ? JSON.parse(j.result) : null);
}

exports.handler = async (event) => {
  try {
    const q = event.queryStringParameters || {};
    const requestId = q.requestId;
    if (!requestId) return { statusCode: 400, body: JSON.stringify({ ok:false, error:'requestId required' }) };
    const key = `request:${requestId}`;
    const state = await upstashGet(key);
    return { statusCode: 200, body: JSON.stringify({ ok:true, state }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ ok:false, error: err.message }) };
  }
}
