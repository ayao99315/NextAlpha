import { getAlphaTokenList } from "@/lib/services/binance/alpha"
import { ActionError } from "@/lib/utils/action-error"
import { TokenListTable, type TokenRecord } from "./token-list-table"

export async function TokenList() {
  let tokens: TokenRecord[] = []
  let errorMessage: string | null = null

  try {
    const { tokens: fetchedTokens } = await getAlphaTokenList()
    tokens = fetchedTokens
  } catch (error) {
    errorMessage = ActionError.isActionError(error)
      ? error.message
      : '无法获取 Alpha Token 列表，请稍后重试。'
  }

  const lastUpdated = new Date().toISOString()

  return (
    <section className="py-16">
      <div className="container mx-auto space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Binance Alpha Token 列表
          </h1>
          <p className="text-muted-foreground">
            当前展示来自 Binance Alpha 的全部代币信息（实时拉取，不分页）。
          </p>
        </div>

        {errorMessage ? (
          <div className="rounded-lg border border-destructive/30 bg-destructive/10 text-destructive px-4 py-3 text-sm">
            {errorMessage}
          </div>
        ) : tokens.length === 0 ? (
          <div className="rounded-lg border border-border/40 bg-muted/20 px-4 py-6 text-center text-sm text-muted-foreground">
            暂无可展示的 Alpha Token 数据。
          </div>
        ) : (
          <TokenListTable tokens={tokens} lastUpdated={lastUpdated} />
        )}
      </div>
    </section>
  )
}
