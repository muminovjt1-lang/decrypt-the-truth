import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import hooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
export default [
  {ignores: ['dist']},
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {files: ['**/*.{ts,tsx}'], plugins: {'react-hooks': hooks}, languageOptions: {globals: globals.browser}, rules: hooks.configs.recommended.rules},
]
