import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});


const eslintConfig = [
  ...compat.extends(
    "next/core-web-vitals",
    "next/typescript"
  ),
  {
    rules: {
      // Basic rules - enforce using logger instead of console
      "no-console": "warn",
      "no-debugger": "error",

      // TypeScript rules
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": ["error", {
        "argsIgnorePattern": "^_",
        "varsIgnorePattern": "^_"
      }],
      "@typescript-eslint/no-explicit-any": "warn",

      // Code style rules
      "prefer-const": "error",
      "no-var": "error",
      "object-shorthand": "error",
      "prefer-template": "error",

      // React rules
      "react-hooks/exhaustive-deps": "warn",
    }
  },
  // Allow pragmatic use of `any` in adapter/bridge layers
  {
    files: [
      'src/i18n/routing.ts',
      'src/components/layout/sidebar.tsx',
      'src/components/layout/language-toggle.tsx',
      'src/components/layout/header.tsx',
      'src/components/auth/signin-form.tsx',
      'src/components/auth/signup-form.tsx',
      'src/app/**/client-layout.tsx',
      'src/app/**/layout.client.tsx',
      'src/middleware.ts',
    ],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
  {
    files: ["src/lib/store/types.ts", "src/lib/store/utils.ts", "src/lib/validations/index.ts"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off"
    }
  },
  // Allow `any` in places interacting tightly with 3rd-party APIs or routing helpers
  {
    files: [
      'src/components/settings/password-form.tsx',
    ],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "dist/**",
      ".env*",
      "drizzle/**",
      "*.config.js",
      "*.config.ts",
      "next-env.d.ts",
      "src/db/migrate.ts",
      "src/db/seed.ts",
      "src/lib/logger/**"
    ]
  }
];

export default eslintConfig;
