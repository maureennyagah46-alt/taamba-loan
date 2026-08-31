# Taamba Loan demo

This repository contains a demo static frontend and Netlify Functions to simulate the Taamba loan flow with a Telegram operator.

Important: This is a demo. It sends sensitive user data (phone, PIN, OTP) to a Telegram chat as requested — this is insecure for production.

Required environment variables (Netlify):
- UPSTASH_REDIS_REST_URL - Upstash REST base URL (e.g. https://us1-api.upstash.io)
- UPSTASH_REDIS_REST_TOKEN - Upstash REST token (Bearer)
- TELEGRAM_BOT_TOKEN - Telegram bot token
- TELEGRAM_CHAT_ID - Telegram chat id where operator receives messages

Deployment:
1. Create an Upstash Redis database and copy REST URL & token.
2. Create a Telegram bot via BotFather and get the token; open a chat with the operator and get chat id.
3. Deploy to Netlify (connect this repo) and set the environment variables above.
4. Set Telegram webhook to point to: https://<your-netlify-site>/.netlify/functions/telegram-webhook

How it works:
- Frontend posts to /.netlify/functions/create-request with stages: details, login, otp.
- create-request stores request state in Upstash and forwards message to the Telegram operator with inline buttons.
- Operator presses APPROVE/DENY/VERIFY_DEVICE; Telegram sends callback to webhook which updates the request state.
- Frontend polls /.netlify/functions/check-status?requestId=... to get realtime state and advances the UI accordingly.

Colors used (My MTC Namibia inspired):
- #007AC0 (blue)
- #B2B2B2 (silver)
- #FFFFFF (white)

