import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'max-lines': ['error', { max: 400, skipBlankLines: false, skipComments: false }],
    },
  },
  {
    files: [
      'src/app/api/**/*.ts',
      'src/app/auth/**/*.ts',
      'src/features/**/actions/**/*.ts',
      'src/features/**/components/**/*.{ts,tsx}',
      'src/features/**/hooks/**/*.{ts,tsx}',
      'src/features/**/lib/**/*.{ts,tsx}',
      'src/features/**/types/**/*.ts',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['*repositories*', '**/repositories/**'],
              message:
                'Only services and Server Component pages may import repositories. Move shared types to types/*.types.ts and delegate logic to a service.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/**/repositories/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            'react',
            'next/navigation',
            'next/headers',
            {
              name: '@/lib/supabase/admin',
              message:
                'Repositories must use @/lib/supabase/query helpers instead of importing admin client directly.',
            },
            {
              name: '@/lib/supabase/server',
              message:
                'Repositories must use @/lib/supabase/query helpers instead of importing server client directly.',
            },
          ],
          patterns: [
            {
              group: ['**/components/**', '**/hooks/**'],
              message: 'Repositories must remain UI-agnostic and never import components or hooks.',
            },
          ],
        },
      ],
    },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
]);

export default eslintConfig;
