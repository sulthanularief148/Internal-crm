export interface ApiKeyAuthentication {
  type: 'ApiKey';
  key: string;
  in: 'header' | 'query' | 'body';
  name: string;
}

export interface OAuth2Authentication {
  type: 'OAuth2';
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
}

export interface BearerAuthentication {
  type: 'Bearer';
  token: string;
}

export interface BasicAuthentication {
  type: 'Basic';
  username: string;
  password?: string;
}

export interface JWTAuthentication {
  type: 'JWT';
  token: string;
}

export interface SignedRequestAuthentication {
  type: 'Signed';
  signature: string;
  timestamp: string;
}

export type ProviderAuthentication = 
  | ApiKeyAuthentication 
  | OAuth2Authentication 
  | BearerAuthentication 
  | BasicAuthentication 
  | JWTAuthentication 
  | SignedRequestAuthentication;
