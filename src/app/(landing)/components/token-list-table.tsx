"use client"

import React, { useMemo, useState } from "react"
import { cn } from "@/lib/utils"

export type TokenRecord = Record<string, unknown>

const UNIQUE_KEY_FIELDS = [
  'tokenId',
  'id',
  'productCode',
  'projectId',
  'contractAddress',
  'symbol',
  'name',
] as const

const HIDDEN_COLUMNS = new Set<string>([
  'tokenId',
  'chainId',
  'chainAcronym',
  'iconUrl',
  'iconurl',
  'chainIconUrl',
  'chainiconurl',
  'symbol',
  'alphaId',
  'alphaid',
  'cexCoinName',
  'cexcoinname',
  'contractAddress',
  'contractaddress',
  'decimals',
  'denomination',
  'hotTag',
  'hottag',
  'name',
  'stockState',
  'stockstate',
  'tradeDecimal',
  'tradedecimal',
])

const PREFERRED_COLUMN_ORDER = [
  'chainName',
  'chain',
  'price',
  'change24h',
  'marketCap',
  'volume24h',
  'holders',
  'tags',
  'links',
]

const PAGE_SIZE_OPTIONS = [30, 50]

function resolveTokenKey(token: TokenRecord, index: number, seen: Set<string>): string {
  for (const field of UNIQUE_KEY_FIELDS) {
    const value = token[field as keyof TokenRecord]
    if (typeof value === 'string' && value.trim().length > 0) {
      const composite = `${field}:${value}`
      if (!seen.has(composite)) {
        seen.add(composite)
        return composite
      }
    }
  }
  let fallback = `alpha-token-${index}`
  while (seen.has(fallback)) {
    fallback = `${fallback}-${Math.random().toString(36).slice(2, 8)}`
  }
  seen.add(fallback)
  return fallback
}

function formatCellValue(value: unknown): string {
  if (value == null) return '-'
  if (Array.isArray(value)) return value.map((item) => formatCellValue(item)).join(', ')
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

function getProxiedImageUrl(url?: string): string | undefined {
  if (!url || typeof url !== 'string') return undefined
  try {
    return `/api/proxy-image?url=${encodeURIComponent(url)}`
  } catch {
    return undefined
  }
}

function buildTableStructure(tokens: TokenRecord[]) {
  const seenKeys = new Set<string>()
  const columns = new Set<string>()

  tokens.forEach((token) => {
    Object.keys(token).forEach((key) => {
      if (!HIDDEN_COLUMNS.has(key)) columns.add(key)
    })
  })

  if (columns.has('chainName') && columns.has('chain')) {
    columns.delete('chain')
  }

  const orderedColumns = Array.from(columns).sort((a, b) => {
    const indexA = PREFERRED_COLUMN_ORDER.indexOf(a)
    const indexB = PREFERRED_COLUMN_ORDER.indexOf(b)
    if (indexA === -1 && indexB === -1) return a.localeCompare(b)
    if (indexA === -1) return 1
    if (indexB === -1) return -1
    return indexA - indexB
  })

  const rows = tokens.map((token, index) => ({
    key: resolveTokenKey(token, index, seenKeys),
    raw: token,
  }))

  return { columns: orderedColumns, rows }
}

function formatTimestamp(isoString: string): string {
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return isoString
  return date.toLocaleString('zh-CN', {
    hour12: false,
  })
}

interface TokenListTableProps {
  tokens: TokenRecord[]
  lastUpdated: string
}

export function TokenListTable({ tokens, lastUpdated }: TokenListTableProps) {
  const [pageSize, setPageSize] = useState<number>(PAGE_SIZE_OPTIONS[0])
  const [pageIndex, setPageIndex] = useState(0)

  const table = useMemo(() => buildTableStructure(tokens), [tokens])

  const total = table.rows.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const clampedPageIndex = Math.min(pageIndex, totalPages - 1)
  const start = clampedPageIndex * pageSize
  const end = start + pageSize
  const pageRows = table.rows.slice(start, end)

  const handleChangePageSize = (value: number) => {
    setPageSize(value)
    setPageIndex(0)
  }

  const handlePrev = () => setPageIndex((prev) => Math.max(0, prev - 1))
  const handleNext = () => setPageIndex((prev) => Math.min(totalPages - 1, prev + 1))

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="text-sm text-muted-foreground">
          共 <span className="font-medium text-foreground">{total}</span> 条数据 · 最后更新：{formatTimestamp(lastUpdated)}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>每页显示</span>
            <select
              value={pageSize}
              onChange={(event) => handleChangePageSize(Number(event.target.value))}
              className="h-8 rounded-md border border-border/60 bg-background px-2 text-foreground"
            >
              {PAGE_SIZE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <span>条</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={clampedPageIndex === 0}
              className={cn(
                "h-8 rounded-md border border-border/60 px-3 transition-colors",
                clampedPageIndex === 0
                  ? "cursor-not-allowed bg-muted text-muted-foreground"
                  : "bg-background hover:bg-muted"
              )}
            >
              上一页
            </button>
            <span>
              第 <span className="font-medium text-foreground">{clampedPageIndex + 1}</span> 页 / 共 {totalPages} 页
            </span>
            <button
              type="button"
              onClick={handleNext}
              disabled={clampedPageIndex >= totalPages - 1}
              className={cn(
                "h-8 rounded-md border border-border/60 px-3 transition-colors",
                clampedPageIndex >= totalPages - 1
                  ? "cursor-not-allowed bg-muted text-muted-foreground"
                  : "bg-background hover:bg-muted"
              )}
            >
              下一页
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border/40 shadow-sm">
        <table className="min-w-full divide-y divide-border/40 text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th
                scope="col"
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Token
              </th>
              {table.columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/30 bg-background">
            {pageRows.map((row) => {
              const name = (row.raw.name as string) ?? (row.raw.symbol as string) ?? '未知代币'
              const symbol = typeof row.raw.symbol === 'string' ? row.raw.symbol : ''
              const tokenIconSrc = getProxiedImageUrl(
                typeof row.raw.iconUrl === 'string'
                  ? row.raw.iconUrl
                  : (typeof row.raw.iconurl === 'string' ? row.raw.iconurl : undefined)
              )

              return (
                <tr key={row.key} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3 align-middle">
                    <div className="flex items-center gap-3">
                      {tokenIconSrc ? (
                        <img
                          src={tokenIconSrc}
                          alt={`${name} icon`}
                          width={32}
                          height={32}
                          className="h-8 w-8 rounded-full border border-border/40 bg-background object-contain p-1"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          crossOrigin="anonymous"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full border border-border/40 bg-muted/40 grid place-items-center text-xs text-muted-foreground">
                          {(symbol || name).slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="flex flex-col">
                        <span className="font-semibold text-foreground">{name}</span>
                        {symbol && (
                          <span className="text-xs uppercase tracking-wide text-muted-foreground">
                            {symbol}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  {table.columns.map((column) => {
                    const value = row.raw[column]
                    if (column === 'chainName' || column === 'chain') {
                      const chainIcon =
                        (row.raw.chainIconUrl as string) ??
                        (row.raw.chainiconurl as string) ??
                        undefined
                      const chainIconSrc = getProxiedImageUrl(chainIcon)
                      const displayName =
                        (row.raw.chainName as string) ??
                        (row.raw.chain as string) ??
                        formatCellValue(value)
                      return (
                        <td key={`${row.key}-${column}`} className="px-4 py-3 align-middle">
                          <div className="flex items-center gap-2">
                            {chainIconSrc ? (
                              <img
                                src={chainIconSrc}
                                alt={`${displayName} icon`}
                                width={20}
                                height={20}
                                className="h-5 w-5 rounded-full border border-border/30 bg-background object-contain p-0.5"
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                crossOrigin="anonymous"
                              />
                            ) : null}
                            <span className="text-foreground">{formatCellValue(displayName)}</span>
                          </div>
                        </td>
                      )
                    }
                    return (
                      <td key={`${row.key}-${column}`} className="px-4 py-3 align-middle text-foreground">
                        {formatCellValue(value)}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
