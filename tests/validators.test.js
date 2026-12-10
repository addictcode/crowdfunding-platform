const test = require('node:test');
const assert = require('node:assert/strict');
const { validateCampaign, validateReward, validatePledge, validateCredentials, checkPledgeAgainst } = require('../validators');

test('корректный проект проходит проверку', () => {
  const errors = validateCampaign({ title: 'Игра', description: 'Описание', goalAmount: 1000, category: 'games' });
  assert.deepEqual(errors, []);
});

test('проект без названия и с отрицательной целью отклоняется', () => {
  const errors = validateCampaign({ title: ' ', description: 'Описание', goalAmount: -5 });
  assert.equal(errors.length, 2);
});

test('ошибки вложенных наград получают номер награды', () => {
  const errors = validateCampaign({ title: 'Игра', description: 'Описание', goalAmount: 10, rewards: [{ title: 'Ок', minAmount: 5 }, { title: '', minAmount: 0 }] });
  assert.ok(errors.every((e) => e.startsWith('Награда 2')));
});

test('количество наград должно быть целым положительным', () => {
  assert.equal(validateReward({ title: 'Футболка', minAmount: 50, stock: 0 }).length, 1);
  assert.equal(validateReward({ title: 'Футболка', minAmount: 50, stock: null }).length, 0);
});

test('сумма поддержки должна быть положительной', () => {
  assert.equal(validatePledge({ amount: 0 }).length, 1);
  assert.equal(validatePledge({ amount: 15, rewardId: 3 }).length, 0);
});

test('регистрация требует корректный email, пароль и имя', () => {
  assert.equal(validateCredentials({ email: 'bad', password: '123' }, { withName: true }).length, 3);
  assert.equal(validateCredentials({ email: 'a@b.by', password: '12345678', name: 'Анна' }, { withName: true }).length, 0);
});

test('поддержка меньше минимальной суммы награды отклоняется', () => {
  const campaign = { id: 1, status: 'active', deadline: '2099-01-01' };
  const reward = { campaignId: 1, title: 'Копия игры', minAmount: '2500.00' };
  assert.match(checkPledgeAgainst(campaign, reward, 1000), /от 2500 BYN/);
  assert.equal(checkPledgeAgainst(campaign, reward, 2500), null);
});

test('нельзя поддержать закрытый проект или проект с истёкшим сроком', () => {
  assert.match(checkPledgeAgainst({ id: 1, status: 'closed' }, null, 10), /закрыт/);
  assert.match(checkPledgeAgainst({ id: 1, status: 'active', deadline: '2020-01-01' }, null, 10), /истёк/);
});
