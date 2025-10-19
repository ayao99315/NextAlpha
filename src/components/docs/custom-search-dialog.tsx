"use client"
import { useMemo, useState } from "react"
import { useDocsSearch } from "fumadocs-core/search/client"
import { useOnChange } from "fumadocs-core/utils/use-on-change"
import { useI18n } from "fumadocs-ui/provider"
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogFooter,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  TagsList,
  TagsListItem,
} from "fumadocs-ui/components/dialog/search"

type SharedProps = { open: boolean; onOpenChange: (open: boolean) => void }

type Props = SharedProps & {
  defaultTag?: string
  tags?: { name: string; value: string }[]
  api?: string
  delayMs?: number
  type?: "fetch" | "static"
  allowClear?: boolean
  links?: [name: string, href: string][]
  footer?: React.ReactNode
}

export default function CustomSearchDialog({
  defaultTag,
  tags = [],
  api,
  delayMs,
  type = "fetch",
  allowClear = false,
  links = [],
  footer,
  ...props
}: Props) {
  const { locale } = useI18n()
  const [tag, setTag] = useState(defaultTag)
  const { search, setSearch, query } = useDocsSearch(
    type === "fetch"
      ? { type: "fetch", api, locale, tag, delayMs }
      : { type: "static", from: api, locale, tag, delayMs }
  )

  const defaultItems = useMemo(() => {
    if (links.length === 0) return null
    return links.map(([name, link]) => ({
      type: "page" as const,
      id: name,
      content: name,
      url: link,
    }))
  }, [links])

  useOnChange(defaultTag, (v) => setTag(v))

  return (
    <SearchDialog search={search} onSearchChange={setSearch} isLoading={query.isLoading} {...props}>
      <SearchDialogOverlay />
      {/* Inline style overrides the default top positioning to keep dialog visible under header */}
      <SearchDialogContent style={{ top: "clamp(5rem, calc(50% - 240px), calc(50% - 220px))" }}>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList items={query.data !== "empty" ? query.data : defaultItems} />
      </SearchDialogContent>
      <SearchDialogFooter>
        {tags.length > 0 && (
          <TagsList tag={tag} onTagChange={setTag} allowClear={allowClear}>
            {tags.map((t) => (
              <TagsListItem key={t.value} value={t.value}>
                {t.name}
              </TagsListItem>
            ))}
          </TagsList>
        )}
        {footer}
      </SearchDialogFooter>
    </SearchDialog>
  )
}

