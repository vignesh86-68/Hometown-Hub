import apiClient from './client';

export const listPosts = async (communityId, params = {}) => {
  const { data } = await apiClient.get(`/communities/${communityId}/posts`, { params });
  return data;
};

export const createPost = async (communityId, payload) => {
  const { data } = await apiClient.post(`/communities/${communityId}/posts`, payload);
  return data;
};

export const toggleLike = async (postId) => {
  const { data } = await apiClient.post(`/posts/${postId}/like`);
  return data;
};

export const addComment = async (postId, text) => {
  const { data } = await apiClient.post(`/posts/${postId}/comments`, { text });
  return data;
};

export const togglePin = async (postId) => {
  const { data } = await apiClient.patch(`/posts/${postId}/pin`);
  return data;
};

export const deletePost = async (postId) => {
  const { data } = await apiClient.delete(`/posts/${postId}`);
  return data;
};
