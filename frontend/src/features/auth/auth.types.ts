export type RegisterRequest = {
  username: string;
  password: string;
};

export type RegisterResponse = {
  account_id: string;
  auth_token: string;
};

export type LoginRequest = RegisterRequest;

export type LoginResponse = {
  account_id: string;
  auth_token: string;
};
