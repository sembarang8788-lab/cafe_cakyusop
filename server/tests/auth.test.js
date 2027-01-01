import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { hashPassword } from '../src/auth/password.js';
import { createMemoryUserRepository } from '../src/auth/userRepository.memory.js';

/**
 * Matriks pengujian endpoint autentikasi server (T41, Peran B).
 * TC-B01..TC-B12 mencakup skenario positif, negatif, dan batas (boundary)
 * untuk register, login, dan RBAC. Repository in-memory dipakai agar
 * pengujian deterministik dan tidak menyentuh basis data produksi.
 */
const JWT_SECRET = 'test-secret-yang-panjangnya-lebih-dari-32-karakter';

async function withServer(run, seedUsers = []) {
  const app = createApp({
    userRepository: createMemoryUserRepository(seedUsers),
    jwtSecret: JWT_SECRET,
  });
  const server = app.listen(0);
  const { port } = server.address();
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function postJson(url, body, headers = {}) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

const registerBody = {
  full_name: 'Kasir Pagi',
  username: 'kasir.pagi',
  email: 'kasir.pagi@example.com',
  password: 'rahasia-kuat',
  role: 'owner', // harus diabaikan: registrasi publik selalu kasir
};

async function registerAndLogin(base) {
  await postJson(`${base}/api/auth/register`, registerBody);
  const login = await postJson(`${base}/api/auth/login`, {
    identifier: 'kasir.pagi',
    password: 'rahasia-kuat',
  });
  return login.body.access_token;
}

test('TC-B01 register sukses: HTTP 201, role kasir, tanpa membocorkan password/hash', async () => {
  await withServer(async (base) => {
    const { status, body } = await postJson(`${base}/api/auth/register`, registerBody);
    assert.equal(status, 201);
    assert.equal(body.user.role, 'kasir');
    assert.equal(body.user.password, undefined);
    assert.equal(body.user.password_hash, undefined);
  });
});

test('TC-B02 register email/username duplikat ditolak HTTP 409', async () => {
  await withServer(async (base) => {
    await postJson(`${base}/api/auth/register`, registerBody);
    const duplicate = await postJson(`${base}/api/auth/register`, registerBody);
    assert.equal(duplicate.status, 409);
  });
});

test('TC-B03 register password di bawah batas minimal 8 karakter ditolak HTTP 400', async () => {
  await withServer(async (base) => {
    const weak = await postJson(`${base}/api/auth/register`, {
      ...registerBody,
      password: '1234567', // 7 karakter: satu di bawah batas minimal
    });
    assert.equal(weak.status, 400);
  });
});

test('TC-B04 register email tidak valid ditolak HTTP 400', async () => {
  await withServer(async (base) => {
    const invalid = await postJson(`${base}/api/auth/register`, {
      ...registerBody,
      email: 'bukan-email',
    });
    assert.equal(invalid.status, 400);
  });
});

test('TC-B05 login benar: HTTP 200 dan menerbitkan JWT Bearer', async () => {
  await withServer(async (base) => {
    await postJson(`${base}/api/auth/register`, registerBody);
    const ok = await postJson(`${base}/api/auth/login`, {
      identifier: 'kasir.pagi@example.com',
      password: 'rahasia-kuat',
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.token_type, 'Bearer');
    assert.equal(ok.body.access_token.split('.').length, 3);
    assert.equal(ok.body.user.role, 'kasir');
  });
});

test('TC-B06 login password salah ditolak HTTP 401', async () => {
  await withServer(async (base) => {
    await postJson(`${base}/api/auth/register`, registerBody);
    const wrong = await postJson(`${base}/api/auth/login`, {
      identifier: 'kasir.pagi',
      password: 'salah-password',
    });
    assert.equal(wrong.status, 401);
  });
});

test('TC-B07 login akun tidak terdaftar ditolak HTTP 401 dengan pesan generik yang sama', async () => {
  await withServer(async (base) => {
    await postJson(`${base}/api/auth/register`, registerBody);
    const wrong = await postJson(`${base}/api/auth/login`, {
      identifier: 'kasir.pagi',
      password: 'salah-password',
    });
    const unknown = await postJson(`${base}/api/auth/login`, {
      identifier: 'tidak-ada',
      password: 'salah-password',
    });
    assert.equal(unknown.status, 401);
    // Pesan identik agar keberadaan akun tidak bocor ke penyerang.
    assert.equal(unknown.body.error.message, wrong.body.error.message);
  });
});

test('TC-B08 akses /me tanpa token ditolak HTTP 401', async () => {
  await withServer(async (base) => {
    const anonymous = await fetch(`${base}/api/auth/me`);
    assert.equal(anonymous.status, 401);
  });
});

test('TC-B09 /me dengan token valid: HTTP 200 dan profil sesuai', async () => {
  await withServer(async (base) => {
    const token = await registerAndLogin(base);
    const me = await fetch(`${base}/api/auth/me`, {
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(me.status, 200);
    const body = await me.json();
    assert.equal(body.user.username, 'kasir.pagi');
    assert.equal(body.user.role, 'kasir');
  });
});

test('TC-B10 RBAC: role kasir ditolak dari /admin dengan HTTP 403', async () => {
  await withServer(async (base) => {
    const token = await registerAndLogin(base);
    const admin = await fetch(`${base}/api/auth/admin`, {
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(admin.status, 403);
  });
});

test('TC-B11 RBAC: role admin diizinkan mengakses /admin dengan HTTP 200', async () => {
  const seedAdmin = {
    id: 'admin-1',
    full_name: 'Admin Toko',
    username: 'admin.toko',
    email: 'admin.toko@example.com',
    password_hash: await hashPassword('admin-kuat-123'),
    role: 'admin',
    is_active: true,
    created_at: new Date().toISOString(),
  };
  await withServer(async (base) => {
    const login = await postJson(`${base}/api/auth/login`, {
      identifier: 'admin.toko',
      password: 'admin-kuat-123',
    });
    assert.equal(login.status, 200);
    const admin = await fetch(`${base}/api/auth/admin`, {
      headers: { authorization: `Bearer ${login.body.access_token}` },
    });
    assert.equal(admin.status, 200);
  }, [seedAdmin]);
});

test('TC-B12 token JWT yang diubah isinya ditolak HTTP 401', async () => {
  await withServer(async (base) => {
    const token = await registerAndLogin(base);
    const [header, , signature] = token.split('.');
    const forgedPayload = Buffer.from(
      JSON.stringify({ sub: 'kasir.pagi', role: 'owner' }),
    ).toString('base64url');
    const forged = `${header}.${forgedPayload}.${signature}`;
    const me = await fetch(`${base}/api/auth/me`, {
      headers: { authorization: `Bearer ${forged}` },
    });
    assert.equal(me.status, 401);
  });
});
