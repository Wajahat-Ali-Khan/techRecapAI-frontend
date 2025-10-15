export interface AudioNote {
  id: string;
  filename: string;
  duration: number;
  uploadDate: string;
  status: 'pending' | 'transcribing' | 'completed';
  transcript?: string;
  summary?: string;
  actionItems?: string[];
  decisions?: string[];
  topics?: string[];
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export interface ApiError {
  detail: string;
}