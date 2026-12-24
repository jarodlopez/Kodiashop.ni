import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {esESLocale} from '@sanity/locale-es-es'
import product from './schemaTypes/product.js'
import category from './schemaTypes/category.js'
import banner from './schemaTypes/banner.js'

export default defineConfig({
  name: 'default',
  title: 'Kodiashop',
  projectId: 'pguwdz6e',
  dataset: 'production',
  plugins: [structureTool(), esESLocale()],
  schema: {types: [product, category, banner]},
})
