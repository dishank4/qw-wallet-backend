export interface ILoginRequest {
  email: string;
  password: string;
}

export interface IRefreshTokenRequest {
  refreshToken: string;
}

export interface IAuthTokensResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}
