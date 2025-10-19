/** Client helpers to call image APIs */
export async function generateImageGemini(input: { prompt: string; model?: string; imageBase64?: string; timeoutMs?: number }) {
  const res = await fetch('/api/ai/image/gemini', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw new Error(await res.text())
  return (await res.json()) as { imageBase64?: string; imageUrl?: string }
}

export async function generateImageSeedream(input: { prompt: string; model?: string; imageBase64?: string; imageUrl?: string; timeoutMs?: number; size?: string; responseFormat?: string; watermark?: boolean }) {
  const res = await fetch('/api/ai/image/seedream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw new Error(await res.text())
  return (await res.json()) as { imageBase64?: string; imageUrl?: string }
}
