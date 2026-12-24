import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'banner',
  title: 'Banner',
  type: 'document',
  fields: [
    defineField({name: 'image', title: 'Imagen', type: 'image', validation: (r) => r.required()}),
    defineField({name: 'placement', title: '¿Dónde sale?', type: 'string', initialValue: 'portada', options: {list: [{title: 'Portada (carrusel)', value: 'portada'}, {title: 'Ventana emergente', value: 'popup'}], layout: 'radio'}}),
    defineField({name: 'title', title: 'Título', type: 'string'}),
    defineField({name: 'subtitle', title: 'Texto corto', type: 'string'}),
    defineField({name: 'cta', title: 'Texto del botón', type: 'string'}),
    defineField({name: 'category', title: 'Abrir esta categoría', type: 'reference', to: [{type: 'category'}], hidden: ({document}) => document?.placement === 'popup'}),
    defineField({name: 'order', title: 'Orden', type: 'number'}),
    defineField({name: 'active', title: 'Visible', type: 'boolean', initialValue: true}),
  ],
  preview: {select: {title: 'title', subtitle: 'placement', media: 'image'}},
})
