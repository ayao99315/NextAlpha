import fs from 'node:fs'
import path from 'node:path'
import React from 'react'
import { ROUTES } from '@/lib/constants'
import { loader, getSlugs, type LoaderConfig, type LoaderOutput } from 'fumadocs-core/source'
import { resolveFiles } from 'fumadocs-mdx'
import {
  Book, Settings, FileText, Folder, User, Shield, Package, Layers,
  LayoutDashboard, Palette, Mail, Globe, Sparkles, Wand2, Database, Bot, Brain, Rocket, Boxes
} from 'lucide-react'

export const SUPPORTED_DOC_LOCALES = ['zh', 'en'] as const
export type DocLocale = (typeof SUPPORTED_DOC_LOCALES)[number]

function getContentDir(lang: DocLocale): string {
  return path.join(process.cwd(), 'content', 'docs', lang)
}

type MetaJson = {
  title?: string
  description?: string
  icon?: string
  pages?: string[]
  defaultOpen?: boolean
  root?: boolean
}

type VirtualDoc = {
  _file: { path: string; absolutePath: string }
  title?: string
  description?: string
  icon?: string
}

type VirtualMeta = { _file: { path: string; absolutePath: string } } & MetaJson

function walkDir(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  const out: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...walkDir(p))
    else out.push(p)
  }
  return out
}

function listDocFiles(contentDir: string): string[] {
  return walkDir(contentDir).filter((f) => /\.(md|mdx)$/i.test(f))
}

function listMetaFiles(contentDir: string): string[] {
  // Support JSON meta only for now, placed as `meta.json` under any folder
  return walkDir(contentDir).filter((f) => /(^|\/)meta\.json$/i.test(f))
}

function parseFrontmatter(raw: string): { data: Record<string, unknown>; matter: string; body: string } {
  // Lightweight frontmatter parser for simple YAML-like blocks
  if (!raw.startsWith('---')) return { data: {}, matter: '', body: raw }
  const match = raw.match(/^---\r?\n([\s\S]+?)\r?\n---\r?\n/)
  if (!match) return { data: {}, matter: '', body: raw }
  const lines = match[1].split(/\r?\n/)
  const data: Record<string, unknown> = {}
  for (const line of lines) {
    const m = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/)
    if (!m) continue
    const key = m[1]
    let val = m[2].trim()
    // strip quotes
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    // basic array support: [a, b, c]
    if (val.startsWith('[') && val.endsWith(']')) {
      const arr = val.slice(1, -1).split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean)
      data[key] = arr
    } else {
      data[key] = val
    }
  }
  const matter = match[0]
  const body = raw.slice(matter.length)
  return { data, matter, body }
}

function buildVirtualFiles(contentDir: string) {
  const files = listDocFiles(contentDir)
  const docs: VirtualDoc[] = files.map((absPath) => {
    const rel = path.relative(contentDir, absPath)
    const raw = fs.readFileSync(absPath, 'utf8')
    const { data } = parseFrontmatter(raw)
    const metaDoc = data as { title?: string; description?: string; icon?: string }
    return {
      _file: { path: rel, absolutePath: absPath },
      title: metaDoc.title,
      description: metaDoc.description,
      icon: metaDoc.icon,
    }
  })
  const meta: VirtualMeta[] = listMetaFiles(contentDir).map((absPath) => {
    let data: MetaJson = {}
    try {
      const raw = fs.readFileSync(absPath, 'utf8')
      data = JSON.parse(raw) as MetaJson
    } catch {}
    return {
      _file: { path: path.relative(contentDir, absPath), absolutePath: absPath },
      ...data,
    }
  })
  return resolveFiles({ docs, meta })
}

export type DocsLoader = LoaderOutput<LoaderConfig>

function createIconMapper() {
  return (name?: string) => {
    if (!name) return undefined
    const key = name.toLowerCase()
    const map: Record<string, React.ReactNode> = {
      book: React.createElement(Book, { className: 'size-4' }),
      settings: React.createElement(Settings, { className: 'size-4' }),
      file: React.createElement(FileText, { className: 'size-4' }),
      folder: React.createElement(Folder, { className: 'size-4' }),
      user: React.createElement(User, { className: 'size-4' }),
      shield: React.createElement(Shield, { className: 'size-4' }),
      package: React.createElement(Package, { className: 'size-4' }),
      layers: React.createElement(Layers, { className: 'size-4' }),
      dashboard: React.createElement(LayoutDashboard, { className: 'size-4' }),
      palette: React.createElement(Palette, { className: 'size-4' }),
      mail: React.createElement(Mail, { className: 'size-4' }),
      globe: React.createElement(Globe, { className: 'size-4' }),
      sparkles: React.createElement(Sparkles, { className: 'size-4' }),
      wand: React.createElement(Wand2, { className: 'size-4' }),
      database: React.createElement(Database, { className: 'size-4' }),
      bot: React.createElement(Bot, { className: 'size-4' }),
      brain: React.createElement(Brain, { className: 'size-4' }),
      rocket: React.createElement(Rocket, { className: 'size-4' }),
      boxes: React.createElement(Boxes, { className: 'size-4' }),
      components: React.createElement(Boxes, { className: 'size-4' }),
      'book-open': React.createElement(Book, { className: 'size-4' }),
    }
    return map[key]
  }
}

export function createDocsLoader(lang: DocLocale): DocsLoader {
  const contentDir = getContentDir(lang)
  return loader({
    baseUrl: `/${lang}${ROUTES.DOCS}`,
    slugs: getSlugs,
    source: { files: buildVirtualFiles(contentDir) },
    icon: createIconMapper(),
  })
}

export const getTree = (lang: DocLocale) => createDocsLoader(lang).getPageTree()
export const getPageFromSlugs = (lang: DocLocale, slugs?: string[]) =>
  createDocsLoader(lang).getPage(slugs ?? ['what-is-nextalpha'])
export const generateParams = (lang: DocLocale) => createDocsLoader(lang).generateParams()
