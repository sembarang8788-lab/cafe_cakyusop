import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { createMemoryUserRepository } from '../src/auth/userRepository.memory.js';

const JWT_SECRET = 'test-secret-yang-panjangnya-lebih-dari-32-karakter';

async function withServer(run) {
  const app = createApp({
    userRepository: createMemoryUserRepository(),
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
  password: 'password-kuat',
  role: 'owner', // harus diabaikan: registrasi publik selalu kasir
};

test('register membuat akun kasir tanpa membocorkan password/hash', async () => {
  await withServer(async (base) => {
    const { status, body } = await postJson(`${base}/api/auth/register`, registerBody);
    assert.equal(status, 201);
    assert.equal(body.user.role, 'kasir');
    assert.equal(body.user.password, undefined);
    assert.equal(body.user.password_hash, undefined);
  });
});

test('register menolak email/username duplikat dan password pendek', async () => {
  await withServer(async (base) => {
    await postJson(`${base}/api/auth/register`, registerBody);
    const duplicate = await postJson(`${base}/api/auth/register`, registerBody);
    assert.equal(duplicate.status, 409);

    const weak = await postJson(`${base}/api/auth/register`, {
      ...registerBody,
      username: 'kasir.siang',
      email: 'kasir.siang@example.com',
      password: 'pendek',
    });
    assert.equal(weak.status, 400);
  });
});

test('login benar menerbitkan JWT; login salah ditolak generik', async () => {
  await withServer(async (base) => {
    await postJson(`${base}/api/auth/register`, registerBody);

    const ok = await postJson(`${base}/api/auth/login`, {
      identifier: 'kasir.pagi',
      password: 'password-kuat',
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.token_type, 'Bearer');
    assert.equal(ok.body.access_token.split('.').length, 3);

    const wrong = await postJson(`${base}/api/auth/login`, {
      identifier: 'kasir.pagi',
      password: 'password-salah',
    });
    assert.equal(wrong.status, 401);

    const unknown = await postJson(`${base}/api/auth/login`, {
      identifier: 'tidak-ada',
      password: 'password-kuat',
    });
    assert.equal(unknown.status, 401);
    assert.equal(unknown.body.error.message, wrong.body.error.message);
  });
});

test('RBAC: /me wajib token dan /admin menolak role kasir', async () => {
  await withServer(async (base) => {
    await postJson(`${base}/api/auth/register`, registerBody);
    const login = await postJson(`${base}/api/auth/login`, {
      identifier: 'kasir.pagi@example.com',
      password: 'password-kuat',
    });
    const headers = { authorization: `Bearer ${login.body.access_token}` };

    const me = await fetch(`${base}/api/auth/me`, { headers });
    assert.equal(me.status, 200);

    const anonymous = await fetch(`${base}/api/auth/me`);
    assert.equal(anonymous.status, 401);

    const admin = await fetch(`${base}/api/auth/admin`, { headers });
    assert.equal(admin.status, 403);
  });
});
