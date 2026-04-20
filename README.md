# Encryption Frontend (Next.js + JWE Client)

This frontend demonstrates:
- Fetching backend public key
- Generating client RSA keypair in browser
- Encrypting request payloads as JWE
- Decrypting encrypted responses from backend
- Student CRUD UI

## Prerequisites
- Backend running at `http://localhost:8080`
- Node.js 20+

## Environment
Create `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

## Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Encrypted Flow
For each API call:
1. Frontend fetches backend public key from `/api/crypto/public-key` (once).
2. Frontend generates client RSA keypair in browser memory.
3. Write requests (`POST/PUT`) are sent as:
   - `Content-Type: application/jose+json`
   - Body: `{ "jwe": "<encrypted payload>" }`
4. Frontend sends headers:
   - `X-Use-Encryption: true`
   - `X-Client-Public-Key: <base64 SPKI>`
5. Backend returns encrypted response envelope `{ "jwe": "..." }`.
6. Frontend decrypts and renders plain JSON.
