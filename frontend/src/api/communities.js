import apiClient from './client';

export const listCommunities = async (params = {}) => {
  const { data } = await apiClient.get('/communities', { params });
  return data;
};

export const listMyCommunities = async () => {
  const { data } = await apiClient.get('/communities/mine');
  return data;
};

export const getCommunity = async (id) => {
  const { data } = await apiClient.get(`/communities/${id}`);
  return data;
};

export const createCommunity = async (payload) => {
  const { data } = await apiClient.post('/communities', payload);
  return data;
};

export const joinCommunity = async (id) => {
  const { data } = await apiClient.post(`/communities/${id}/join`);
  return data;
};

export const leaveCommunity = async (id) => {
  const { data } = await apiClient.delete(`/communities/${id}/members/me`);
  return data;
};

export const updateMemberStatus = async (communityId, userId, status) => {
  const { data } = await apiClient.patch(`/communities/${communityId}/members/${userId}`, { status });
  return data;
};
