import apiClient from './client';
import { LoginCredentials, User } from '../types';

export const login = async (credentials: LoginCredentials): Promise<User> => {
  const response = await apiClient.post<User>('/login', credentials);
  return response.data;
};
