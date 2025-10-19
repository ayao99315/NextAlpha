import { Button } from '@/components/ui/button'
import { SignInForm, OAuthButtons } from '@/components/auth'
import { Link } from '@/i18n/routing'
import { Logo } from '@/components/layout'

export default function SignInPage() {
    return (
        <section className="flex min-h-screen bg-zinc-50 px-4 py-10 md:py-16 dark:bg-transparent">
            <div className="bg-muted mx-auto mb-8 md:mb-10 mt-[calc(2rem-5px)] md:mt-[calc(2.5rem-5px)] h-fit w-full max-w-sm overflow-hidden rounded-[calc(var(--radius)+.125rem)] border shadow-md shadow-zinc-950/5 dark:[--color-muted:var(--color-zinc-900)]">
                <div className="bg-card -m-px rounded-[calc(var(--radius)+.125rem)] border p-8 pb-6">
                    <div className="text-center">
                        <Link href="/" aria-label="go home" className="mx-auto block w-fit">
                            <Logo />
                        </Link>
                        <h1 className="mb-1 mt-4 text-xl font-semibold">登录到 NextAlpha</h1>
                        <p className="text-sm">欢迎回来！请登录以继续使用</p>
                    </div>

                    <div className="mt-6">
                        <SignInForm />
                    </div>

                    <div className="my-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                        <hr className="border-dashed" />
                        <span className="text-muted-foreground text-xs">或者使用</span>
                        <hr className="border-dashed" />
                    </div>

                    <OAuthButtons />
                </div>

                <div className="p-3">
                    <p className="text-accent-foreground text-center text-sm">
                        还没有账户？
                        <Button
                            asChild
                            variant="link"
                            className="px-2">
                            <Link href="/signup">创建账户</Link>
                        </Button>
                    </p>
                </div>
            </div>
        </section>
    )
}
