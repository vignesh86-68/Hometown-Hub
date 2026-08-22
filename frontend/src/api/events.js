import apiClient from './client';

export const listEvents = async (communityId, params = {}) => {
  const { data } = await apiClient.get(`/communities/${communityId}/events`, { params });
  return data;
};

export const createEvent = async (communityId, payload) => {
  const { data } = await apiClient.post(`/communities/${communityId}/events`, payload);
  return data;
};

export const toggleRsvp = async (eventId) => {
  const { data } = await apiClient.post(`/events/${eventId}/rsvp`);
  return data;
};

export const deleteEvent = async (eventId) => {
  const { data } = await apiClient.delete(`/events/${eventId}`);
  return data;
};
