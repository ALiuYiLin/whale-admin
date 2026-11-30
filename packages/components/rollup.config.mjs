import esbuild from 'rollup-plugin-esbuild'

/** 这些都是使用方自己安装的依赖，不打进产物 */
const external = [
  'react',
  'react-dom',
  'react/jsx-runtime',
  'react/jsx-dev-runtime',
  'react-dom/client',
  '@radix-ui/react-dialog',
  '@radix-ui/react-label',
  '@radix-ui/react-slot',
  'class-variance-authority',
  'clsx',
  'tailwind-merge',
]

export default {
  input: 'src/index.ts',
  external,
  plugins: [
    esbuild({
      target: 'es2022',
      jsx: 'automatic',
      tsconfig: 'tsconfig.json',
    }),
  ],
  output: [
    {
      file: 'dist/index.js',
      format: 'es',
      sourcemap: true,
    },
    {
      file: 'dist/index.cjs',
      format: 'cjs',
      exports: 'named',
      sourcemap: true,
    },
  ],
}
