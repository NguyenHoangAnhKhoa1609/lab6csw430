import axios from 'axios';
import { getToken } from './storage';
import { AuthResponse, Service, Customer, Transaction } from '../types';

const API_BASE_URL = 'https://kami-backend-5rs0.onrender.com';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const loginApi = async (phone: string, password: string): Promise<AuthResponse> => {
  const response = await api.post<AuthResponse>('/auth', { phone, password });
  return response.data;
};

export const getServicesApi = async (): Promise<Service[]> => {
  const response = await api.get<Service[]>('/services');
  return response.data;
};

export const getServiceByIdApi = async (id: string): Promise<Service> => {
  const response = await api.get<Service>(`/services/${id}`);
  return response.data;
};

export const addServiceApi = async (name: string, price: number): Promise<Service> => {
  const response = await api.post<Service>('/services', { name, price });
  return response.data;
};

export const updateServiceApi = async (id: string, name: string, price: number): Promise<Service> => {
  const response = await api.put<Service>(`/services/${id}`, { name, price });
  return response.data;
};

export const deleteServiceApi = async (id: string): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>(`/services/${id}`);
  return response.data;
};

// Customer APIs
export const getCustomersApi = async (): Promise<Customer[]> => {
  const response = await api.get<Customer[]>('/customers');
  return response.data;
};

export const addCustomerApi = async (name: string, phone: string): Promise<Customer> => {
  const response = await api.post<Customer>('/customers', { name, phone });
  return response.data;
};

// Transaction APIs
export const getTransactionsApi = async (): Promise<Transaction[]> => {
  const response = await api.get<Transaction[]>('/transactions');
  return response.data;
};

export const getTransactionByIdApi = async (id: string): Promise<Transaction> => {
  const response = await api.get<Transaction>(`/transactions/${id}`);
  return response.data;
};

export default api;
