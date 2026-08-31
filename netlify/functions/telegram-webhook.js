const fetch = global.fetch;
const UPSTASH_URL = process.env.UPSTASH_REDIS_REST_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

function upstashSet(key, value) {
  if (!UPSTASH_URL || !UPSTASH_TOKEN) throw new Error('UPSTASH not configured');
  const url = `${UPSTASH_URL}/set/${encodeURIComponent(key)}/${encodeURIComponent(JSON.stringify(value))}`;
  return fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` } }).then(r => r.json());
}

function upstashGet(key) {
  if (!UPSTASH_URL || !UPSTASH_TOKEN) throw new Error('UPSTASH not configured');
  const url = `${UPSTASH_URL}/get/${encodeURIComponent(key)}`;
  return fetch(url, { headers: { Authorization: `Bearer ${UPSTASH_TOKEN}` } }).then(r => r.json()).then(j => j.result ? JSON.parse(j.result) : null);
}

// Telegram webhook handler
exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body || '{}');
    // handle callback_query
    if (body.callback_query) {
      const cb = body.callback_query;
      const data = cb.data; // e.g. APPROVE:requestId:stage
      const [action, rest] = [data.split(':')[0], data.split(':').slice(1).join(':')];
      // rest is requestId:stage or requestId:stage:... ensure parse
      const parts = rest.split(':');
      const requestId = parts[0];
      const stage = parts[1];
      const key = `request:${requestId}`;
      const state = await upstashGet(key) || { requestId };
      if (action === 'APPROVE') {
        if (stage === 'details') state.details = 'APPROVED';
        if (stage === 'login') state.login = 'APPROVED';
        if (stage === 'otp') state.otp = 'APPROVED';
      }
      if (action === 'DENY') {
        if (stage === 'details') state.details = 'DENY';
        if (stage === 'login') state.login = 'DENY';
        if (stage === 'otp') state.otp = 'DENY';
      }
      if (action === 'VERIFY_DEVICE') {
        state.login = 'VERIFY_DEVICE';
      }
      await upstashSet(key, state);

      // answer callback to Telegram
      const token = process.env.TELEGRAM_BOT_TOKEN;
      await fetch(`https://api.telegram.org/bot${token}/answerCallbackQuery`, { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ callback_query_id: cb.id, text: `Operator action: ${action} (${stage})` }) });
      return { statusCode: 200, body: JSON.stringify({ ok:true }) };
    }

    // simple ping for webhook setup
    return { statusCode: 200, body: JSON.stringify({ ok:true }) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ ok:false, error: err.message }) };
  }
}
