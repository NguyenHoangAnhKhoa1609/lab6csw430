export interface User {
  _id: string;
  phone: string;
  name: string;
  token: string;
}

export interface Service {
  _id: string;
  name: string;
  price: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  _id: string;
  phone: string;
  name: string;
  token: string;
}

export interface Customer {
  _id: string;
  phone: string;
  name: string;
  loyalty?: string;
  totalSpent?: number;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface TransactionService {
  _id: string;
  name: string;
  price: number;
  quantity: number;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface TransactionCreatedBy {
  _id: string;
  phone: string;
  name: string;
}

export interface Transaction {
  _id: string;
  id: string;
  customer: Customer;
  services: TransactionService[];
  priceBeforePromotion: number;
  price: number;
  createdBy: TransactionCreatedBy | string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export type RootStackParamList = {
  Login: undefined;
  MainTabs: undefined;
  AddService: undefined;
  ServiceDetail: { id: string };
  EditService: { service: Service };
  AddCustomer: undefined;
  TransactionDetail: { id: string };
};

export type BottomTabParamList = {
  HomeTab: undefined;
  TransactionTab: undefined;
  CustomerTab: undefined;
  SettingTab: undefined;
};
