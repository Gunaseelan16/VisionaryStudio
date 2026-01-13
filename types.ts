
export interface ImageGenerationRequest {
  prompt: string;
  negative_prompt?: string;
  width?: number;
  height?: number;
}

export interface ImageGenerationResponse {
  image_base64: string;
  seed?: number;
}

export interface ImageErrorResponse {
  error: string;
  message: string;
}

export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9';

export interface UploadedImage {
  id: string;
  data: string; // base64 string without data prefix
  mimeType: string;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  aspectRatio: string;
}
