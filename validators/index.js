const CATEGORIES = ['games', 'tech', 'film', 'art', 'music', 'other'];
const STATUSES = ['active', 'funded', 'closed'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isPositive = (value) => typeof value === 'number' && Number.isFinite(value) && value > 0;
const isText = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;

function validateCredentials(body, { withName = false } = {}) {
  const errors = [];
  if (!body.email || typeof body.email !== 'string' || !EMAIL_RE.test(body.email.trim())) {
    errors.push('Поле "email" обязательно и должно быть корректным адресом');
  }
  if (!body.password || typeof body.password !== 'string' || body.password.length < 8) {
    errors.push('Поле "password" обязательно и должно содержать не менее 8 символов');
  }
  if (withName && !isText(body.name, 60)) {
    errors.push('Поле "name" обязательно, не длиннее 60 символов');
  }
  return errors;
}

function validateReward(body) {
  const errors = [];
  if (!isText(body.title, 120)) errors.push('Название награды обязательно, не длиннее 120 символов');
  if (!isPositive(body.minAmount)) errors.push('Минимальная сумма награды должна быть положительным числом');
  if (body.stock !== undefined && body.stock !== null && !(Number.isInteger(body.stock) && body.stock > 0)) {
    errors.push('Количество наград должно быть целым числом больше 0');
  }
  return errors;
}

function validateCampaign(body) {
  const errors = [];
  if (!isText(body.title, 150)) errors.push('Поле "title" обязательно, не длиннее 150 символов');
  if (!isText(body.description, 5000)) errors.push('Поле "description" обязательно');
  if (!isPositive(body.goalAmount)) errors.push('Поле "goalAmount" должно быть положительным числом');
  if (body.category !== undefined && !CATEGORIES.includes(body.category)) {
    errors.push(`Категория должна быть одной из: ${CATEGORIES.join(', ')}`);
  }
  if (body.status !== undefined && !STATUSES.includes(body.status)) {
    errors.push(`Статус должен быть одним из: ${STATUSES.join(', ')}`);
  }
  if (body.deadline && Number.isNaN(Date.parse(body.deadline))) {
    errors.push('Поле "deadline" должно быть датой в формате ГГГГ-ММ-ДД');
  }
  if (body.rewards !== undefined) {
    if (!Array.isArray(body.rewards)) errors.push('Поле "rewards" должно быть массивом');
    else body.rewards.forEach((r, i) => validateReward(r).forEach((e) => errors.push(`Награда ${i + 1}: ${e}`)));
  }
  return errors;
}

function validatePledge(body) {
  const errors = [];
  if (!isPositive(body.amount)) errors.push('Сумма поддержки должна быть положительным числом');
  if (body.rewardId !== undefined && body.rewardId !== null && !Number.isInteger(body.rewardId)) {
    errors.push('Поле "rewardId" должно быть целым числом');
  }
  if (body.comment !== undefined && body.comment !== null && (typeof body.comment !== 'string' || body.comment.length > 300)) {
    errors.push('Комментарий должен быть строкой не длиннее 300 символов');
  }
  return errors;
}

function checkPledgeAgainst(campaign, reward, amount, today = new Date()) {
  if (campaign.status === 'closed') return 'Сбор средств по проекту закрыт';
  if (campaign.deadline && new Date(`${campaign.deadline}T23:59:59`) < today) return 'Срок сбора средств истёк';
  if (reward) {
    if (reward.campaignId !== campaign.id) return 'Награда не относится к этому проекту';
    if (amount < Number(reward.minAmount)) return `Для награды «${reward.title}» нужна сумма от ${Number(reward.minAmount)} BYN`;
  }
  return null;
}

module.exports = {
  CATEGORIES, STATUSES, validateCredentials, validateCampaign, validateReward, validatePledge, checkPledgeAgainst
};
