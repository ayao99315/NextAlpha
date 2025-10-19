import { notFound, redirect } from 'next/navigation'
import { DocsPage } from 'fumadocs-ui/page'
import fs from 'node:fs'
import { generateParams as _generateParams, getPageFromSlugs, getTree, SUPPORTED_DOC_LOCALES, type DocLocale } from '@/lib/docs/source'
import { compile, run } from '@mdx-js/mdx'
import {
  remarkGfm,
  remarkHeading,
  remarkImage,
  remarkStructure,
  rehypeCode,
  rehypeToc,
} from 'fumadocs-core/mdx-plugins'
import * as jsxRuntime from 'react/jsx-runtime'
import mdxComponents from 'fumadocs-ui/mdx'
import type { MDXComponents } from 'mdx/types'
import { Link } from '@/i18n/routing'
import { getTableOfContents } from 'fumadocs-core/server'
import { findNeighbour } from 'fumadocs-core/server'

export const dynamic = 'force-static'
export const runtime = 'nodejs'

export async function generateStaticParams() {
  const all: { locale: string; slug?: string[] }[] = []
  for (const locale of SUPPORTED_DOC_LOCALES) {
    const entries = _generateParams(locale)
    for (const e of entries) all.push({ locale, slug: e.slug })
  }
  return all
}

export default async function DocPage({ params }: { params: Promise<{ locale: string; slug?: string[] }> }) {
  const { locale: localeParam, slug: slugParam } = await params
  const lang = (localeParam as DocLocale) ?? 'zh'
  const slugs = slugParam && slugParam.length > 0 ? slugParam : ['what-is-nextalpha']
  const page = getPageFromSlugs(lang, slugs)
  if (!page) {
    // Fallback: if EN page missing, redirect to ZH equivalent
    if (lang !== 'zh') {
      const to = `/zh${process.env._next_intl_trailing_slash ? '' : ''}${'/docs'}/${slugs.join('/')}`.replace(/\/$/, '')
      return redirect(to)
    }
    return notFound()
  }

  // Let fumadocs compile MDX via async runtime
  let raw = fs.readFileSync(page.absolutePath, 'utf8')
  // Strip YAML frontmatter block to avoid rendering it as text
  if (raw.startsWith('---')) {
    const end = raw.indexOf('\n---', 3)
    if (end !== -1) raw = raw.slice(end + 4)
  }
  const toc = await Promise.resolve(getTableOfContents(raw))
  const compiled = await compile(raw, {
    outputFormat: 'function-body',
    development: false,
    remarkPlugins: [
      remarkGfm,
      [remarkHeading, { generateToc: false }],
      [remarkImage, { useImport: false, external: true }],
      remarkStructure,
    ],
    rehypePlugins: [
      [rehypeCode, {}],
      rehypeToc,
    ],
  } satisfies Parameters<typeof compile>[1])
  const mdxRuntime = {
    ...jsxRuntime,
    // Provide default MDX component mapping (headings, code tabs, callouts ...)
    useMDXComponents: () => mdxComponents as unknown as MDXComponents,
  }
  const { default: MDXContent } = await run(compiled, mdxRuntime)

  // Prev/Next navigation
  const tree = getTree(lang as DocLocale)
  const neighbour = findNeighbour(tree, page.url)
  const Footer = (
    <div className="mt-10 flex items-center justify-between gap-4 border-t pt-6">
      <div>
        {neighbour.previous && (
          <Link href={neighbour.previous.url} className="text-sm text-muted-foreground hover:text-foreground">
            ← 上一页：{String(neighbour.previous.name)}
          </Link>
        )}
      </div>
      <div>
        {neighbour.next && (
          <Link href={neighbour.next.url} className="text-sm text-muted-foreground hover:text-foreground">
            下一页：{String(neighbour.next.name)} →
          </Link>
        )}
      </div>
    </div>
  )

  return (
    <DocsPage
      toc={toc}
      tableOfContent={{ style: 'normal' }}
      footer={{ enabled: true, component: Footer }}
      article={{ className: 'pt-0 md:pt-1' }}
    >
      {/* Tailwind-only lightweight typography styles aligned with our tokens */}
      <article
        className="max-w-none text-base leading-7 text-foreground
          [&_h1]:mt-1 [&_h1]:scroll-m-20 [&_h1]:text-3xl md:[&_h1]:text-4xl [&_h1]:font-bold [&_h1]:tracking-tight
          [&_h2]:mt-10 [&_h2]:scroll-m-20 [&_h2]:border-b [&_h2]:pb-2 [&_h2]:text-2xl [&_h2]:font-semibold
          [&_h3]:mt-8 [&_h3]:scroll-m-20 [&_h3]:text-xl [&_h3]:font-semibold
          [&_h4]:mt-6 [&_h4]:scroll-m-20 [&_h4]:text-lg [&_h4]:font-semibold
          [&_h5]:mt-4 [&_h5]:scroll-m-20 [&_h5]:text-base [&_h5]:font-semibold
          [&_p]:mt-4 [&_p]:text-muted-foreground
          [&_ul]:my-6 [&_ul]:ml-6 [&_ul]:list-disc
          [&_ol]:my-6 [&_ol]:ml-6 [&_ol]:list-decimal
          [&_a]:text-primary hover:[&_a]:text-primary/80 [&_a]:underline-offset-4 hover:[&_a]:underline
          [&_code]:text-[0.9em]
          [&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5
          [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-4 [&_pre]:text-sm
          [&_blockquote]:mt-6 [&_blockquote]:border-l-2 [&_blockquote]:pl-6 [&_blockquote]:italic"
      >
        {/* MDX compiled content */}
        <MDXContent />
      </article>
    </DocsPage>
  )
}
