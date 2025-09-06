export interface ShortenRequest {
  url: string;
  custom_key?: string;
  expires_in?: number;
}

export interface ShortenResponse {
  short_url: string;
  short_key: string;
  expires_at?: string;
}

export interface URLStats {
  original_url: string;
  short_url: string;
  click_count: number;
  created_at: string;
  expires_at?: string;
}

export interface ApiError {
  error: string;
  details?: string;
}
