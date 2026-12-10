const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { authenticate, isAdmin } = require('../middleware/auth');
const { canManageCampaign, canManagePledge } = require('../utils/access');

process.env.JWT_SECRET = 'test-secret';

const run = (middleware, req) => new Promise((resolve) => middleware(req, {}, resolve));

test('запрос без токена получает 401', async () => {
  const err = await run(authenticate, { headers: {} });
  assert.equal(err.status, 401);
});

test('валидный токен передаёт пользователя дальше', async () => {
  const token = jwt.sign({ id: 7, role: 'user' }, process.env.JWT_SECRET);
  const req = { headers: { authorization: `Bearer ${token}` } };
  const err = await run(authenticate, req);
  assert.equal(err, undefined);
  assert.equal(req.user.id, 7);
});

test('истёкший токен отклоняется с понятным сообщением', async () => {
  const token = jwt.sign({ id: 7 }, process.env.JWT_SECRET, { expiresIn: -10 });
  const err = await run(authenticate, { headers: { authorization: `Bearer ${token}` } });
  assert.equal(err.status, 401);
  assert.match(err.message, /истёк/);
});

test('isAdmin пропускает только администратора', async () => {
  assert.equal((await run(isAdmin, { user: { role: 'user' } })).status, 403);
  assert.equal(await run(isAdmin, { user: { role: 'admin' } }), undefined);
});

test('проектом управляет автор или администратор', () => {
  const campaign = { ownerId: 3 };
  assert.ok(canManageCampaign({ id: 3, role: 'user' }, campaign));
  assert.ok(canManageCampaign({ id: 9, role: 'admin' }, campaign));
  assert.ok(!canManageCampaign({ id: 9, role: 'user' }, campaign));
  assert.ok(!canManagePledge({ id: 9, role: 'user' }, { userId: 3 }));
});
