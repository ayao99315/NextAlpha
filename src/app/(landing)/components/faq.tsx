"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useState } from "react"

/**
 * FAQ component
 * Displays frequently asked questions and answers
 */
export function FAQ() {
  const [openItems, setOpenItems] = useState<number[]>([])

  const faqs = [
    {
      question: "这个脚手架适合什么样的开发者？",
      answer: "专门为使用 Claude Code、Cursor 等 AI 编程工具的开发者设计。特别适合想要快速构建 AI 应用、验证产品想法的开发者。"
    },
    {
      question: "为什么选择这些技术栈？",
      answer: "我们选择的都是经过市场验证的成熟技术：Next.js 15 提供最新的 React 特性，TypeScript 保证代码质量，Tailwind 和 shadcn/ui 提供现代化的 UI 体验，这些技术 AI 工具都能很好地理解和协助开发。"
    },
    {
      question: "如何快速开始一个项目？",
      answer: "克隆仓库后，运行 pnpm install 安装依赖，然后 pnpm dev 启动开发服务器。所有基础功能都已配置好，你可以直接开始编写业务逻辑。"
    },
    {
      question: "支持什么样的 AI 功能集成？",
      answer: "内置 @vercel/ai-sdk，支持 OpenAI、Anthropic、Google 等多个 AI 提供商。同时集成 OpenRouter API，让你可以轻松调用各种大语言模型。"
    },
    {
      question: "数据库和认证如何配置？",
      answer: "使用 Drizzle ORM 配合 PostgreSQL，提供类型安全的数据库操作。认证系统基于 NextAuth.js，支持多种登录方式，配置简单。"
    },
    {
      question: "如何扩展和定制功能？",
      answer: "采用模块化设计，每个功能都是独立的模块。需要什么功能就添加对应的模块，不会影响现有代码。所有组件都有详细的注释，便于理解和修改。"
    }
  ]

  const toggleItem = (index: number) => {
    setOpenItems(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    )
  }

  return (
    <section id="faq" className="bg-muted/30 py-24 sm:py-32">
      <div className="container mx-auto">
      <div className="mx-auto flex max-w-[58rem] flex-col items-center space-y-4 text-center">
        <h2 className="font-bold text-3xl leading-[1.1] sm:text-3xl md:text-6xl">
          常见问题
        </h2>
        <p className="max-w-[85%] leading-normal text-muted-foreground sm:text-lg sm:leading-7">
          关于 NextAlpha 的一些常见问题解答
        </p>
      </div>

      <div className="mx-auto max-w-[80rem] mt-16 grid gap-6 lg:grid-cols-2">
        {faqs.map((faq, index) => (
          <Card key={index} className="border shadow-sm hover:shadow-md transition-all duration-200 h-fit">
            <CardHeader 
              className="cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => toggleItem(index)}
            >
              <CardTitle className="text-left text-lg flex items-center justify-between">
                {faq.question}
                <span className="text-muted-foreground flex-shrink-0">
                  {openItems.includes(index) ? '−' : '+'}
                </span>
              </CardTitle>
            </CardHeader>
            {openItems.includes(index) && (
              <CardContent>
                <CardDescription className="text-sm leading-6 text-left">
                  {faq.answer}
                </CardDescription>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
      </div>
    </section>
  )
}
