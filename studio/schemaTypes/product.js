import {defineArrayMember, defineField, defineType} from 'sanity'

export default defineType({
  name: 'product',
  title: 'Producto',
  type: 'document',
  groups: [{name: 'basico', title: 'Básico', default: true}, {name: 'variantes', title: 'Variantes'}, {name: 'mas', title: 'Más'}],
  fields: [
    defineField({name: 'title', group: 'basico', title: 'Nombre', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'images', group: 'basico', title: 'Fotos', type: 'array', of: [defineArrayMember({type: 'image'})], options: {layout: 'grid'}, validation: (r) => r.required().min(1)}),
    defineField({name: 'price', group: 'basico', title: 'Precio (C$)', type: 'number', validation: (r) => r.required().positive()}),
    defineField({name: 'discountPrice', group: 'mas', title: 'Precio con descuento (C$)', type: 'number', validation: (r) => r.min(0)}),
    defineField({name: 'discountEnds', group: 'mas', title: 'La oferta termina', type: 'datetime'}),
    defineField({name: 'category', group: 'basico', title: 'Categoría', type: 'reference', to: [{type: 'category'}]}),
    defineField({
      name: 'variants', group: 'variantes', title: 'Variantes e inventario', type: 'array',
      description: 'Color, capacidad, talla, etc. Si el producto no tiene variantes, usa ÚNICA. Inventario vacío = siempre disponible.',
      of: [defineArrayMember({
        type: 'object', name: 'variant',
        fields: [
          defineField({name: 'size', title: 'Variante', type: 'string', initialValue: 'ÚNICA', validation: (r) => r.required()}),
          defineField({name: 'stock', title: 'Unidades', type: 'number', validation: (r) => r.min(0).integer()}),
        ],
        preview: {select: {title: 'size', subtitle: 'stock'}},
      })],
    }),
    defineField({name: 'description', group: 'mas', title: 'Descripción', type: 'text', rows: 5}),
    defineField({name: 'details', group: 'mas', title: 'Detalles', type: 'text', rows: 5}),
    defineField({name: 'sku', group: 'mas', title: 'Código (SKU)', type: 'string'}),
    defineField({name: 'preorder', group: 'mas', title: 'Es pre-orden', type: 'boolean', initialValue: false}),
    defineField({name: 'preorderDeposit', group: 'mas', title: '% mínimo de abono', type: 'number', hidden: ({document}) => !document?.preorder, validation: (r) => r.min(10).max(100)}),
    defineField({name: 'preorderEta', group: 'mas', title: 'Tiempo de entrega', type: 'string', hidden: ({document}) => !document?.preorder}),
    defineField({name: 'vendorId', group: 'mas', title: 'ID de tienda aliada', type: 'string'}),
  ],
  preview: {select: {title: 'title', subtitle: 'category.title', media: 'images.0'}},
})
