import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'category',
  title: 'Categoría',
  type: 'document',
  fields: [
    defineField({name: 'title', title: 'Nombre', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'cover', title: 'Portada', type: 'image'}),
    defineField({name: 'order', title: 'Orden', type: 'number'}),
  ],
  preview: {select: {title: 'title', media: 'cover'}},
})
