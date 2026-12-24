import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import product from './schemaTypes/product.js'

export default defineConfig({
  name: 'default',
  title: 'Kodiashop',
  projectId: 'pguwdz6e',
  dataset: 'production',
  plugins: [structureTool()],
  schema: {types: [product]},
})
