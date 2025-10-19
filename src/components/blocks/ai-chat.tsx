"use client"

import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { AI_CHAT_MODEL_OPTIONS } from '@/config/ai'

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
}

export function AIChatCard({ className }: { className?: string }) {
  const [messages, setMessages] = React.useState<Message[]>([])
  const [input, setInput] = React.useState('')
  const [isStreaming, setIsStreaming] = React.useState(false)
  const [model, setModel] = React.useState<string>(AI_CHAT_MODEL_OPTIONS[0]?.id ?? '')
  const viewportRef = React.useRef<HTMLDivElement | null>(null)
  const bottomRef = React.useRef<HTMLDivElement | null>(null)

  function append(role: Message['role'], content: string) {
    setMessages((prev) => [...prev, { id: Math.random().toString(36).slice(2), role, content }])
  }

  async function streamViaRoute(prompt: string) {
    setIsStreaming(true)
    try {
      const res = await fetch('/api/ai/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, model, channel: 'auto' }),
      })
      if (!res.ok || !res.body) {
        append('assistant', `请求失败：${res.status}`)
        return
      }
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const delta = decoder.decode(value, { stream: true })
        setMessages((prev) => {
          const next = [...prev]
          const last = next[next.length - 1]
          if (last && last.role === 'assistant') {
            last.content += delta
          }
          return next
        })
        bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
      }
    } catch {
      append('assistant', '流式请求失败')
    } finally {
      setIsStreaming(false)
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const prompt = input.trim()
    if (!prompt) return
    setInput('')
    append('user', prompt)
    // Seed placeholder for assistant and stream
    append('assistant', '')
    streamViaRoute(prompt)
  }

  return (
    <Card className={cn('w-full border shadow-sm flex flex-col flex-1', className)}>
      <CardHeader className="border-b flex items-center justify-between gap-3">
        <CardTitle className="text-base">AI Chat</CardTitle>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground hidden sm:inline">Model</span>
          <select
            className="h-8 rounded-md border bg-background px-2 text-sm"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            disabled={isStreaming}
          >
            {AI_CHAT_MODEL_OPTIONS.map((m) => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages area */}
        <div ref={viewportRef} className="flex-1 px-4 py-3 space-y-3 max-h-[60vh] overflow-y-auto">
          {messages.length === 0 ? (
            <div className="h-full w-full grid place-items-center text-center select-none">
              <div className="text-4xl md:text-5xl font-semibold bg-gradient-to-r from-sky-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
                Hello NextAlpha
              </div>
              <div className="mt-2 text-sm text-muted-foreground">开始提问，获取你的第一个答案</div>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div className={cn('max-w-[85%] rounded-lg px-3 py-2 text-sm leading-6 whitespace-pre-wrap break-words shadow-sm', m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted')}>
                  {m.content}
                </div>
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {/* Bottom input */}
        <form className="border-t px-4 py-3 flex items-center gap-2" onSubmit={onSubmit}>
          <Input
            placeholder="输入你的问题"
            className="flex-1"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isStreaming}
          />
          <Button type="submit" disabled={isStreaming || !input.trim()}>{isStreaming ? '发送中…' : '发送'}</Button>
        </form>
      </CardContent>
    </Card>
  )
}
