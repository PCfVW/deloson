import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function dataManifest(): Plugin {
  const dataDir = path.resolve(__dirname, 'public/data')

  function generate() {
    const files = fs.readdirSync(dataDir)
      .filter(f => f.startsWith('layer_scan_universal_') && f.endsWith('.json') && f !== 'manifest.json')
      .sort()
    fs.writeFileSync(path.join(dataDir, 'manifest.json'), JSON.stringify({ files }, null, 2))
  }

  return {
    name: 'data-manifest',
    buildStart: generate,
    configureServer() {
      generate()
      fs.watch(dataDir, () => generate())
    },
  }
}

export default defineConfig({
  plugins: [dataManifest(), react(), tailwindcss()],
  base: '/deloson/',
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          recharts: ['recharts'],
          reactflow: ['@xyflow/react'],
        },
      },
    },
  },
})
