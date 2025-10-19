import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Link } from "@/i18n/routing"

/**
 * Pricing plans display component
 * Shows different service packages and pricing
 */
export function Pricing() {
  const plans = [
    {
      name: "开源版",
      price: "¥0",
      description: "适合个人开发者和小型项目",
      features: [
        "完整的脚手架代码",
        "基础 UI 组件库",
        "AI SDK 集成",
        "认证系统",
        "数据库配置",
        "社区支持"
      ],
      popular: false,
      cta: "立即使用",
      href: "#cta"
    },
    {
      name: "专业版",
      price: "¥299",
      period: "/月",
      description: "适合团队开发和商业项目",
      features: [
        "开源版所有功能",
        "高级 AI 模块",
        "多租户架构",
        "性能监控",
        "技术支持",
        "定制开发指导",
        "企业级部署方案",
        "API 限流和安全"
      ],
      popular: true,
      cta: "开始试用",
      href: "#contact"
    },
    {
      name: "企业版",
      price: "定制",
      description: "适合大型企业和定制需求",
      features: [
        "专业版所有功能",
        "私有化部署",
        "定制功能开发",
        "专属技术顾问",
        "SLA 服务保障",
        "安全合规支持",
        "培训和咨询",
        "优先功能更新"
      ],
      popular: false,
      cta: "联系销售",
      href: "#contact"
    }
  ]

  return (
    <section id="pricing" className="container mx-auto py-24 sm:py-32">
      <div className="mx-auto flex max-w-[58rem] flex-col items-center space-y-4 text-center">
        <h2 className="font-bold text-3xl leading-[1.1] sm:text-3xl md:text-6xl">
          选择适合你的方案
        </h2>
        <p className="max-w-[85%] leading-normal text-muted-foreground sm:text-lg sm:leading-7">
          从开源免费到企业定制，我们提供不同层次的服务支持
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:gap-8 mt-16">
        {plans.map((plan, index) => (
          <Card key={index} className={`relative border shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-1 ${plan.popular ? 'ring-2 ring-primary shadow-lg' : ''}`}>
            {plan.popular && (
              <Badge className="absolute -top-2 left-1/2 -translate-x-1/2">
                推荐
              </Badge>
            )}
            
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <div className="space-y-2">
                <div className="text-4xl font-bold">
                  {plan.price}
                  {plan.period && (
                    <span className="text-lg font-normal text-muted-foreground">
                      {plan.period}
                    </span>
                  )}
                </div>
                <CardDescription>{plan.description}</CardDescription>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6">
              <ul className="space-y-3">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <Button 
                className={`w-full ${plan.popular ? 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-md' : 'border-border hover:bg-accent'}`}
                variant={plan.popular ? "default" : "outline"}
                asChild
              >
                <Link href={plan.href}>{plan.cta}</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mx-auto max-w-[58rem] text-center mt-16">
        <p className="text-sm text-muted-foreground">
          所有方案都包含 30 天免费试用期。企业版价格根据具体需求定制。
        </p>
      </div>
    </section>
  )
}
