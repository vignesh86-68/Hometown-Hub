import apiClient from './client';

export const listPendingCommunities = async () => {
  const { data } = await apiClient.get('/admin/communities/pending');
  return data;
};

export const setCommunityApproval = async (id, status) => {
  const { data } = await apiClient.patch(`/admin/communities/${id}/approval`, { status });
  return data;
};

export const listAllUsers = async () => {
  const { data } = await apiClient.get('/admin/users');
  return data;
};

export const setUserActiveStatus = async (id, isActive) => {
  const { data } = await apiClient.patch(`/admin/users/${id}/status`, { isActive });
  return data;
};
