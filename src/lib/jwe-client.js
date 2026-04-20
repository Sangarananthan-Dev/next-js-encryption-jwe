import {
  CompactEncrypt,
  compactDecrypt,
  generateKeyPair,
  importSPKI,
} from "jose";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function randomNonce() {
  return crypto.randomUUID();
}

export async function createJweClient(serverPublicKeyPem) {
  const serverPublicKey = await importSPKI(serverPublicKeyPem, "RSA-OAEP-256");
  const clientKeys = await generateKeyPair("RSA-OAEP-256", {
    modulusLength: 2048,
  });
  const clientPublicKeyPem = await crypto.subtle
    .exportKey("spki", clientKeys.publicKey)
    .then((key) => {
      const bytes = new Uint8Array(key);
      const binary = Array.from(bytes)
        .map((byte) => String.fromCharCode(byte))
        .join("");
      return btoa(binary);
    });

  return {
    clientPublicKeyBase64: clientPublicKeyPem,
    async encryptRequest(data) {
      const payload = {
        data,
        timestamp: Date.now(),
        nonce: randomNonce(),
      };
      return new CompactEncrypt(encoder.encode(JSON.stringify(payload)))
        .setProtectedHeader({ alg: "RSA-OAEP-256", enc: "A256GCM" })
        .encrypt(serverPublicKey);
    },
    async decryptResponse(jwe) {
      const { plaintext } = await compactDecrypt(jwe, clientKeys.privateKey);
      return JSON.parse(decoder.decode(plaintext));
    },
  };
}

export function decodePublicKey(payload) {
  if (payload?.pem) {
    return payload.pem;
  }
  if (payload?.base64Spki) {
    const chunked =
      payload.base64Spki.match(/.{1,64}/g)?.join("\n") ?? payload.base64Spki;
    return `-----BEGIN PUBLIC KEY-----\n${chunked}\n-----END PUBLIC KEY-----`;
  }
  throw new Error("Server public key is missing.");
}
