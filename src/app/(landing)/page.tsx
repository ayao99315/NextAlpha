import { Header } from "@/components/layout"
import { getCachedUser } from "@/lib/auth/session"
import { TokenList } from "@/app/(landing)/components/token-list"
import { Footer } from "@/app/(landing)/components/footer"

/**
 * NextAlpha homepage
 * Complete landing page layout including all core modules
 */
export default async function Home() {
  const user = await getCachedUser()
  return (
    <div className="flex flex-col min-h-screen">
      <Header initialUser={user} />
      <main className="flex-1">
        <TokenList />
      </main>
      <Footer />
    </div>
  );
}
