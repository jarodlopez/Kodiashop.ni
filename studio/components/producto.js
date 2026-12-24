// Conversión entre el documento de Sanity y el formulario. Sin React, para poder probarlo aparte.
export const key = () => Math.random().toString(36).slice(2, 12)

export const vacio = () => ({
  fotos: [], title: '', price: '', discountPrice: '', category: '', description: '', details: '', sku: '',
  preorder: false, preorderDeposit: '', preorderEta: '',
  variants: [{_key: key(), size: 'ÚNICA', stock: ''}],
})

export const aFormulario = (d) => ({
  fotos: (d.images || []).map((i) => ({...i, _key: i._key || key()})),
  title: d.title || '',
  price: d.price ?? '',
  discountPrice: d.discountPrice ?? '',
  category: d.category?._ref || '',
  description: d.description || '',
  details: d.details || '',
  sku: d.sku || '',
  preorder: !!d.preorder,
  preorderDeposit: d.preorderDeposit ?? '',
  preorderEta: d.preorderEta || '',
  variants: d.variants?.length
    ? d.variants.map((v) => ({...v, _key: v._key || key(), size: v.size || '', stock: v.stock ?? ''}))
    : vacio().variants,
})

export function validar(f) {
  if (!f.fotos.length) return 'Agrega al menos una foto.'
  if (!f.title.trim()) return 'Ponle nombre al producto.'
  if (!(Number(f.price) > 0)) return 'Escribe el precio.'
  if (f.discountPrice !== '' && !(Number(f.discountPrice) < Number(f.price))) return 'El precio de oferta debe ser menor que el precio.'
  if (f.preorder && f.preorderDeposit !== '' && !(f.preorderDeposit >= 10 && f.preorderDeposit <= 100)) return 'El abono mínimo va de 10 a 100.'
  if (f.variants.some((v) => v.stock !== '' && !(Number.isInteger(Number(v.stock)) && Number(v.stock) >= 0))) return 'Las unidades deben ser un número entero.'
  return ''
}

// "base" es el documento que ya existía: lo que el formulario no muestra se conserva.
export function aDocumento(f, base, id) {
  const {_rev, _createdAt, _updatedAt, ...resto} = base || {}
  const doc = {
    ...resto,
    _id: id,
    _type: 'product',
    title: f.title.trim(),
    price: Number(f.price),
    images: f.fotos.map(({url, ...i}) => i),
    variants: f.variants.map(({stock, size, ...v}) => ({
      ...v,
      _type: 'variant',
      size: size.trim() || 'ÚNICA',
      ...(stock === '' ? {} : {stock: Number(stock)}),
    })),
  }
  const opcionales = {
    discountPrice: f.discountPrice === '' ? undefined : Number(f.discountPrice),
    category: f.category ? {_type: 'reference', _ref: f.category} : undefined,
    description: f.description.trim() || undefined,
    details: f.details.trim() || undefined,
    sku: f.sku.trim() || undefined,
    preorder: f.preorder ? true : base && 'preorder' in base ? false : undefined,
    preorderDeposit: f.preorderDeposit === '' ? undefined : Number(f.preorderDeposit),
    preorderEta: f.preorderEta.trim() || undefined,
  }
  for (const [campo, valor] of Object.entries(opcionales)) {
    if (valor === undefined) delete doc[campo]
    else doc[campo] = valor
  }
  return doc
}
