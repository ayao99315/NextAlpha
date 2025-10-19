/** Image generation provider types (focused on current two backends) */
export type ImageGenParams = {
  prompt: string
  /** Optional reference image as data URL or raw base64 */
  imageBase64?: string
  /** Optional reference image URL (Seedream) */
  imageUrl?: string
  /** Provider-native model id (optional) */
  model?: string
  /** Optional timeout */
  timeoutMs?: number
  /** Optional output size (Seedream). Example: '2K' */
  size?: string
  /** Optional response format (Seedream). Example: 'url' | 'b64_json' */
  responseFormat?: string
  /** Optional watermark toggle (Seedream). Default true */
  watermark?: boolean
}

export type ImageGenResult = {
  imageBase64?: string
  imageUrl?: string
  raw?: unknown
}

export interface ImageProvider {
  /** Text-to-image or image-to-image depending on whether imageBase64 is provided */
  generate(params: ImageGenParams): Promise<ImageGenResult>
  /** Optional streaming API (not all backends support). Emits base64 chunks or partial URLs if supported. */
  stream?(params: ImageGenParams): AsyncIterable<string>
}
