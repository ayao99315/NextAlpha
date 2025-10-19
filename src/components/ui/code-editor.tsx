"use client"

import * as React from "react"
import Editor, { OnMount, BeforeMount } from "@monaco-editor/react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils/cn"
import githubLight from "monaco-themes/themes/GitHub Light.json" assert { type: "json" }
import dracula from "monaco-themes/themes/Dracula.json" assert { type: "json" }

type Props = {
  value: string
  language?: string
  className?: string
  readOnly?: boolean
}

/**
 * Monaco-based code editor styled in shadcn/ui spirit.
 * Used as a read-only, highlighted preview for marketing sections.
 */
export function CodeEditor({ value, language = "tsx", className, readOnly = true }: Props) {
  const { resolvedTheme } = useTheme()

  const beforeMount: BeforeMount = (monaco) => {
    try {
      // Ensure themes exist BEFORE editor creation to avoid defaulting to 'vs'
      // @ts-expect-error JSON theme type
      monaco.editor.defineTheme("github-light", githubLight)
      // @ts-expect-error JSON theme type
      monaco.editor.defineTheme("dracula", dracula)
    } catch {}
  }
  const handleMount: OnMount = () => {}

  return (
    <div
      className={cn(
        "rounded-2xl border border-border/40 bg-background/60 shadow-2xl backdrop-blur-sm",
        "overflow-hidden",
        className,
      )}
    >
      {/* Window header */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border/40 bg-muted/40">
        <span className="h-2.5 w-2.5 rounded-full bg-destructive/70" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-accent/70" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-primary/70" aria-hidden />
        <span className="ml-3 text-xs text-muted-foreground">{language}</span>
      </div>

      {/* Editor */}
      <div className="h-full min-h-64">
        <Editor
          height="100%"
          language={language}
          value={value}
          theme={resolvedTheme === "dark" ? "dracula" : "github-light"}
          options={{
            readOnly,
            minimap: { enabled: false },
            fontSize: 14,
            scrollBeyondLastLine: false,
            smoothScrolling: true,
            automaticLayout: true,
            renderLineHighlight: "none",
            bracketPairColorization: { enabled: true },
          }}
          beforeMount={beforeMount}
          // Remount editor when theme changes to avoid transient flashes
          key={resolvedTheme === "dark" ? "dracula" : "github-light"}
          onMount={handleMount}
        />
      </div>
    </div>
  )
}
