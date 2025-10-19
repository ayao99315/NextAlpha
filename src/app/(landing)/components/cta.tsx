import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/routing"

/**
 * Call to Action component
 * Encourages users to take the next step
 */
export function CTA() {
  return (
    <section id="cta" className="bg-primary py-24 sm:py-32">
      <div className="container mx-auto">
        <div className="text-center space-y-6 max-w-[58rem] mx-auto">
            <h2 className="font-bold text-3xl leading-[1.1] sm:text-4xl md:text-5xl text-primary-foreground">
              准备开始构建你的 AI 应用了吗？
            </h2>
            
            <p className="text-lg text-primary-foreground/80 max-w-[85%] mx-auto leading-7">
              立即获取 NextAlpha，让 AI 帮助你更快地实现想法。
              完整的开发环境，现代化的技术栈，开箱即用。
            </p>
            
            {/* CTA button group */}
            <div className="flex flex-col gap-4 sm:flex-row sm:gap-6 justify-center pt-6">
              <Button size="lg" className="bg-background text-foreground hover:bg-secondary" asChild>
                <Link 
                  href="https://github.com/your-repo/nextalpha" 
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  🚀 立即开始
                </Link>
              </Button>
              
              <Button size="lg" className="bg-background text-foreground hover:bg-secondary" asChild>
                <Link href="#contact">
                  💬 联系我们
                </Link>
              </Button>
            </div>

          {/* Statistics data */}
          <div className="flex flex-wrap items-center justify-center gap-8 pt-12 text-sm text-primary-foreground/70">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-primary-foreground/70 rounded-full" />
              <span>MIT开源协议</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-primary-foreground/70 rounded-full" />
              <span>免费商用授权</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-primary-foreground/70 rounded-full" />
              <span>持续更新维护</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
