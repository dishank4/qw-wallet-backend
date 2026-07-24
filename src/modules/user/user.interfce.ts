export interface ICreateUserRequest {
  email: string;
  password: string;
  phoneNumber?: string;
  firstName: string;
  lastName: string;
}

export interface IUpdateUserRequest {
  firstName: string;
  lastName: string;
  phoneNumber?: string;
}

export interface ILoginRequest {
  email: string;
  password: string;
}

export interface IUserResponse {
  id: number;
  email: string;
  phoneNumber: string | null;
  firstName: string;
  lastName: string;
  isActive: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
  publicIdentifier?: string | null;
}

export interface IUserFilter {
  email?: string;
  isActive?: boolean;
}
