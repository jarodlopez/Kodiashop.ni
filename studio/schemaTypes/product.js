import {defineArrayMember, defineField, defineType} from 'sanity'

export default defineType({
  name: 'product',
  title: 'Producto',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Nombre', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'images', title: 'Fotos', type: 'array', of: [defineArrayMember({type: 'image'})], options: {layout: 'grid'}, validation: (r) => r.required().min(1)}),
    defineField({name: 'price', title: 'Precio (C$)', type: 'number', validation: (r) => r.required().positive()}),
    defineField({name: 'discountPrice', title: 'Precio con descuento (C$)', type: 'number', validation: (r) => r.min(0)}),
    defineField({name: 'discountEnds', title: 'La oferta termina', type: 'datetime'}),
    defineField({name: 'category', title: 'Categoría', type: 'string'}),
    defineField({
      name: 'variants', title: 'Variantes e inventario', type: 'array',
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
    defineField({name: 'description', title: 'Descripción', type: 'text', rows: 5}),
    defineField({name: 'details', title: 'Detalles', type: 'text', rows: 5}),
    defineField({name: 'sku', title: 'Código (SKU)', type: 'string'}),
    defineField({name: 'preorder', title: 'Es pre-orden', type: 'boolean', initialValue: false}),
    defineField({name: 'preorderDeposit', title: '% mínimo de abono', type: 'number', hidden: ({document}) => !document?.preorder, validation: (r) => r.min(10).max(100)}),
    defineField({name: 'preorderEta', title: 'Tiempo de entrega', type: 'string', hidden: ({document}) => !document?.preorder}),
    defineField({name: 'vendorId', title: 'ID de tienda aliada', type: 'string'}),
  ],
  preview: {select: {title: 'title', subtitle: 'category', media: 'images.0'}},
})
