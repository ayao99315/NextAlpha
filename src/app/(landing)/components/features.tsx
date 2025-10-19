import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

/**
 * Features showcase component
 * Displays core features and advantages of the project
 */
export function Features() {
  const features = [
    {
      title: "AI 友好代码结构",
      description: "清晰的代码组织，完整的注释文档，便于 AI 理解和修改。让 Claude Code 和 Cursor 更好地协助开发。",
      icon: ""
    },
    {
      title: "快速构建 MVP",
      description: "完整的脚手架，集成认证、数据库、AI 接口。专注业务逻辑，快速验证产品想法。",
      icon: ""
    },
    {
      title: "成熟技术栈",
      description: "Next.js 15 + TypeScript + Tailwind + shadcn/ui，经过验证的技术组合，稳定可靠。",
      icon: ""
    },
    {
      title: "砖块式开发",
      description: "模块化设计，需要什么功能就添加什么模块。渐进式扩展，避免过度设计。",
      icon: ""
    },
    {
      title: "开箱即用",
      description: "预配置好开发环境，包管理使用 pnpm，支持 workspace，安装依赖更快。",
      icon: ""
    },
    {
      title: "现代化工具",
      description: "集成 Drizzle ORM、Zustand 状态管理、@vercel/ai-sdk，现代化的开发体验。",
      icon: ""
    }
  ]

  return (
    <section id="features" className="bg-muted/50 py-24 sm:py-32">
      <div className="container mx-auto">
      <div className="mx-auto flex max-w-[58rem] flex-col items-center space-y-4 text-center">
        <h2 className="font-bold text-3xl leading-[1.1] sm:text-3xl md:text-6xl">
          为什么选择 NextAlpha
        </h2>
        <p className="max-w-[85%] leading-normal text-muted-foreground sm:text-lg sm:leading-7">
          专门为使用 AI 辅助开发的开发者设计，让你专注于创新而不是基础搭建
        </p>
      </div>

      <div className="mx-auto grid justify-center gap-4 sm:grid-cols-2 md:max-w-[64rem] md:grid-cols-3 mt-16">
        {features.map((feature, index) => (
          <Card key={index} className="group relative overflow-hidden border shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-1">
            <CardHeader>
              <div className="text-4xl mb-2">{feature.icon}</div>
              <CardTitle className="text-xl">{feature.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-sm leading-6">
                {feature.description}
              </CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>
      </div>
    </section>
  )
}
