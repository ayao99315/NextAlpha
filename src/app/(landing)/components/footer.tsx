import { Link } from "@/i18n/routing"
import { ROUTES } from "@/lib/constants"

const DEFAULT_DOC_LANG = 'zh'

/**
 * Website footer component
 * Contains links, copyright information and contact details
 */
export function Footer() {
  return (
    <footer id="contact" className="border-t bg-background">
      <div className="container mx-auto py-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          {/* Logo and description */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center space-x-2 mb-4">
              <span className="font-bold text-xl">NextAlpha</span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">
              AI 开发者的快速起步工具，专注于构建现代化的 AI 应用程序。
            </p>
          </div>

          {/* Product links */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium">产品</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="#features"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  功能特性
                </Link>
              </li>
              <li>
                <Link
                  href="#pricing"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  价格方案
                </Link>
              </li>
              <li>
                <Link
                  href="https://github.com/your-repo/nextalpha"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </Link>
              </li>
              <li>
                <Link
                  href={`/${DEFAULT_DOC_LANG}${ROUTES.DOCS}`}
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  文档
                </Link>
              </li>
            </ul>
          </div>

          {/* Support links */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium">支持</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="#faq"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  常见问题
                </Link>
              </li>
              <li>
                <Link
                  href="mailto:support@nextalpha.dev"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  技术支持
                </Link>
              </li>
              <li>
                <Link
                  href="/community"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  社区论坛
                </Link>
              </li>
              <li>
                <Link
                  href="/changelog"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  更新日志
                </Link>
              </li>
            </ul>
          </div>

          {/* Company information */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium">公司</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/about"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  关于我们
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  技术博客
                </Link>
              </li>
              <li>
                <Link
                  href="/careers"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  加入我们
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  联系我们
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="my-8" />

        {/* Bottom copyright information */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="text-sm text-muted-foreground">
            © 2024 NextAlpha. All rights reserved.
          </div>

          <div className="flex items-center space-x-6 text-sm">
            <Link
              href="/privacy"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              隐私政策
            </Link>
            <Link
              href="/terms"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              服务条款
            </Link>
            <Link
              href="/cookies"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Cookie 政策
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
