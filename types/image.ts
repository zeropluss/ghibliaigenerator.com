export interface ImageData {
  url: string;
  width: number;
  height: number;
  styleId?: string;
}

export interface ImageToImageRequest {
  image: ImageData;
  prompt?: string;
  prompt_strength?: number;
  cf_turnstile_token: string;
}

export interface ImageToImageResponse {
  success: boolean;
  data?: string;
  error?: string;
} 