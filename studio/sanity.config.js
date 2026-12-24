import {createElement} from 'react'
import {buildLegacyTheme, defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {esESLocale} from '@sanity/locale-es-es'
import {ImageIcon} from '@sanity/icons/Image'
import {PackageIcon} from '@sanity/icons/Package'
import {TagIcon} from '@sanity/icons/Tag'
import product from './schemaTypes/product.js'
import category from './schemaTypes/category.js'
import banner from './schemaTypes/banner.js'
import Tienda from './components/Tienda.jsx'
import Estilo from './components/Estilo.jsx'

// Colores de Kodiashop
const theme = buildLegacyTheme({
  '--brand-primary': '#0B5CE6',
  '--default-button-primary-color': '#0B5CE6',
  '--main-navigation-color': '#04153F',
  '--main-navigation-color--inverted': '#ffffff',
  '--focus-color': '#0B5CE6',
})

const secciones = [
  ['product', 'Productos', PackageIcon],
  ['category', 'Categorías', TagIcon],
  ['banner', 'Banners y promociones', ImageIcon],
]

export default defineConfig({
  name: 'default',
  title: 'Kodiashop',
  projectId: 'pguwdz6e',
  dataset: 'production',
  theme,
  icon: () => createElement('img', {src: '/static/icon-192.png', alt: '', style: {width: '100%', height: '100%'}}),
  plugins: [
    structureTool({
      title: 'Contenido',
      structure: (S) =>
        S.list().title('Contenido').items(
          secciones.map(([type, title, icon]) => S.documentTypeListItem(type).title(title).icon(icon)),
        ),
    }),
    esESLocale(),
  ],
  // "Productos" va primero: es la pantalla que se abre al entrar.
  tools: (prev) => [{name: 'tienda', title: 'Productos', icon: PackageIcon, component: Tienda}, ...prev],
  // Funciones que un negocio pequeño no necesita
  tasks: {enabled: false},
  releases: {enabled: false},
  scheduledPublishing: {enabled: false},
  // Sin comentarios ni menús extra en cada campo: menos iconos en el formulario.
  document: {comments: {enabled: false}, unstable_fieldActions: () => [], newDocumentOptions: () => []},
  // El editor estándar de Sanity queda oculto: todo se maneja desde "Productos".
  studio: {components: {layout: Estilo, toolMenu: (props) => props.renderDefault({...props, tools: props.tools.filter((t) => t.name !== 'structure')})}},
  schema: {types: [product, category, banner]},
})
