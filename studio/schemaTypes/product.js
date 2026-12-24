import {defineArrayMember, defineField, defineType} from 'sanity'

export default defineType({
  name: 'product',
  title: 'Producto',
  type: 'document',
  fieldsets: [
    {name: 'oferta', title: 'Oferta', options: {collapsible: true, collapsed: true}},
    {name: 'preorden', title: 'Pre-orden', options: {collapsible: true, collapsed: true}},
    {name: 'mas', title: 'Descripción y otros datos', options: {collapsible: true, collapsed: true}},
  ],
  fields: [
    defineField({name: 'title', title: 'Nombre', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'images', title: 'Fotos', type: 'array', of: [defineArrayMember({type: 'image'})], options: {layout: 'grid'}, validation: (r) => r.required().min(1)}),
    defineField({name: 'price', title: 'Precio (C$)', type: 'number', validation: (r) => r.required().positive()}),
    defineField({name: 'category', title: 'Categoría', type: 'reference', to: [{type: 'category'}]}),
    defineField({name: 'discountPrice', fieldset: 'oferta', title: 'Precio con descuento (C$)', type: 'number', validation: (r) => r.min(0)}),
    defineField({name: 'discountEnds', fieldset: 'oferta', title: 'La oferta termina', type: 'datetime'}),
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
    defineField({name: 'description', fieldset: 'mas', title: 'Descripción', type: 'text', rows: 5}),
    defineField({name: 'details', fieldset: 'mas', title: 'Detalles', type: 'text', rows: 5}),
    defineField({name: 'sku', fieldset: 'mas', title: 'Código (SKU)', type: 'string'}),
    defineField({name: 'preorder', fieldset: 'preorden', title: 'Es pre-orden', type: 'boolean', initialValue: false}),
    defineField({name: 'preorderDeposit', fieldset: 'preorden', title: '% mínimo de abono', type: 'number', hidden: ({document}) => !document?.preorder, validation: (r) => r.min(10).max(100)}),
    defineField({name: 'preorderEta', fieldset: 'preorden', title: 'Tiempo de entrega', type: 'string', hidden: ({document}) => !document?.preorder}),
    defineField({name: 'vendorId', fieldset: 'mas', title: 'ID de tienda aliada', type: 'string'}),
  ],
  preview: {select: {title: 'title', subtitle: 'category.title', media: 'images.0'}},
})
