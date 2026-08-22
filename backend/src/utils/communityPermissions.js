// Returns true if the given member entry has moderation rights (moderator or admin, approved)
const isCommunityStaff = (member) => {
  return Boolean(member) && member.status === 'approved' && ['moderator', 'admin'].includes(member.role);
};

const isApprovedMember = (member) => {
  return Boolean(member) && member.status === 'approved';
};

module.exports = { isCommunityStaff, isApprovedMember };
