import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
    plugins: [react()],
    base: './',
    resolve: {
        alias: {
            '@maha-form-builder/shared': path.resolve(__dirname, '../shared/src'),
        },
    },
    build: {
        rollupOptions: {
            output: {
                entryFileNames: 'viewer-[hash].js',
                chunkFileNames: 'viewer-chunk-[hash].js',
                assetFileNames: 'viewer-[hash].[ext]',
            },
        },
    },
})
