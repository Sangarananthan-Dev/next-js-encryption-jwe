import { createJweClient, decodePublicKey } from "./jwe-client";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";
const ENCRYPTION_HEADER = "X-Use-Encryption";
const CLIENT_PUBLIC_KEY_HEADER = "X-Client-Public-Key";

let encryptionClientPromise;

async function getEncryptionClient() {
  if (!encryptionClientPromise) {
    encryptionClientPromise = (async () => {
      const response = await fetch(`${API_BASE_URL}/api/crypto/public-key`);
      if (!response.ok) {
        throw new Error("Unable to fetch backend public key.");
      }
      const payload = await response.json();
      const publicKeyPem = decodePublicKey(payload);
      return createJweClient(publicKeyPem);
    })();
  }
  return encryptionClientPromise;
}

async function parseResponse(response, decryptResponse) {
  if (response.status === 204) {
    return null;
  }
  const text = await response.text();
  if (!text) {
    return null;
  }
  const payload = JSON.parse(text);
  if (payload?.jwe) {
    return decryptResponse(payload.jwe);
  }
  return payload;
}

export async function encryptedFetch(path, options = {}) {
  const { method = "GET", body } = options;
  const client = await getEncryptionClient();
  const headers = new Headers(options.headers ?? {});
  headers.set(ENCRYPTION_HEADER, "true");
  headers.set(CLIENT_PUBLIC_KEY_HEADER, client.clientPublicKeyBase64);

  const request = {
    method,
    headers,
  };

  if (body !== undefined && body !== null) {
    const jwe = await client.encryptRequest(body);
    headers.set("Content-Type", "application/jose+json");
    request.body = JSON.stringify({ jwe });
  }

  const response = await fetch(`${API_BASE_URL}${path}`, request);
  const parsed = await parseResponse(response, client.decryptResponse);
  if (!response.ok) {
    throw new Error(parsed?.message ?? "Encrypted request failed.");
  }
  return parsed;
}

export const StudentApi = {
  list: () => encryptedFetch("/api/students"),
  getById: (id) => encryptedFetch(`/api/students/${id}`),
  create: (body) => encryptedFetch("/api/students", { method: "POST", body }),
  update: (id, body) =>
    encryptedFetch(`/api/students/${id}`, { method: "PUT", body }),
  delete: (id) => encryptedFetch(`/api/students/${id}`, { method: "DELETE" }),
};
