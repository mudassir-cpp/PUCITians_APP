export type UserPublic = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  email_verified: boolean;
  verification_status: string;
  created_at: string;
};

export type TokenResponse = {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
};

export type RegisterResponse = {
  user: UserPublic;
  verification_required: boolean;
  dev_verification_code: string | null;
};

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    details: unknown;
  };
};
