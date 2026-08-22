import apiClient from './client';

export const uploadImages = async (files) => {
  const formData = new FormData();
  Array.from(files).forEach((file) => formData.append('images', file));

  const { data } = await apiClient.post('/uploads/images', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};
