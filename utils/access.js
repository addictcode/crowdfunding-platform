const isAdmin = (user) => user?.role === 'admin';
const canManageCampaign = (user, campaign) => isAdmin(user) || (campaign.ownerId !== null && campaign.ownerId === user?.id);
const canManagePledge = (user, pledge) => isAdmin(user) || pledge.userId === user?.id;

module.exports = { isAdmin, canManageCampaign, canManagePledge };
