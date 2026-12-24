import {useCallback, useEffect, useState} from 'react'
import {useClient} from 'sanity'
import Otros from './Otros.jsx'
import {aDocumento, aFormulario, key, validar, vacio} from './producto.js'

const css = `
.kd{height:100%;overflow:auto;background:#f1f2f4;color:#1a1c1d;font:15px/1.4 system-ui,sans-serif}
.kd *{box-sizing:border-box}
.kd .w{max-width:560px;margin:0 auto;padding:14px 12px 24px;display:grid;gap:12px}
.kd .top{display:flex;align-items:center;gap:10px}
.kd h1{font-size:20px;margin:0;flex:1}
.kd h2{font-size:14px;margin:0}
.kd .c{background:#fff;border:1px solid #e3e3e3;border-radius:14px;padding:14px;display:grid;gap:12px}
.kd label{display:grid;gap:5px;font-size:13px;color:#4a4d50}
.kd label.check{display:flex;align-items:center;gap:10px;font-size:15px}.kd label.check input{width:20px;height:20px}
.kd button.del{color:#8e1f11;border-color:#f0b4ae}
.kd input,.kd textarea{width:100%;font:16px system-ui,sans-serif;color:#1a1c1d;background:#fff;border:1px solid #c9cccf;border-radius:10px;padding:11px 12px}
.kd input:focus,.kd textarea:focus{outline:2px solid #0B5CE6;border-color:transparent}
.kd .row{display:flex;gap:10px}.kd .row>*{flex:1;min-width:0}
.kd button{font:600 15px system-ui,sans-serif;cursor:pointer;border-radius:10px;border:1px solid #c9cccf;background:#fff;color:#1a1c1d;padding:10px 14px}
.kd button.p{background:#0B5CE6;border-color:#0B5CE6;color:#fff}
.kd button:disabled{opacity:.55}
.kd .link{border:0;background:none;color:#0B5CE6;padding:4px 0;justify-self:start}
.kd .fotos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.kd .foto{position:relative;aspect-ratio:1;border-radius:10px;overflow:hidden;border:1px solid #e3e3e3}
.kd .foto img{width:100%;height:100%;object-fit:cover;display:block}
.kd .foto button{position:absolute;top:4px;right:4px;padding:2px 9px}
.kd .add{aspect-ratio:1;border:1.5px dashed #8c9196;border-radius:10px;display:grid;place-items:center;text-align:center;cursor:pointer;color:#0B5CE6;font-weight:600}
.kd .add input{display:none}
.kd .chips{display:flex;flex-wrap:wrap;gap:8px}
.kd .chips button{border-radius:99px;padding:7px 14px}
.kd .chips button[aria-pressed=true]{background:#04153F;border-color:#04153F;color:#fff}
.kd .var{display:grid;grid-template-columns:1fr 90px 40px;gap:8px}
.kd .var button{padding:0}
.kd .item{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:0;border-bottom:1px solid #eee;border-radius:0;padding:10px 0}
.kd .item img,.kd .item .ph{width:52px;height:52px;border-radius:8px;object-fit:cover;background:#eee;flex:none}
.kd .item span{flex:1;min-width:0}.kd .item small{display:block;color:#6d7175;font-weight:400}
.kd .bar{position:sticky;bottom:0;background:#fff;border-top:1px solid #e3e3e3;padding:10px 12px}
.kd .bar button{width:100%;max-width:536px;display:block;margin:0 auto;padding:14px}
.kd .err{background:#fff1f0;border:1px solid #f0b4ae;color:#8e1f11;border-radius:10px;padding:10px 12px}
.kd .ok{background:#e8f6ee;border:1px solid #a8d8ba;color:#0c5132;border-radius:10px;padding:10px 12px}
`

export {css}
const limpio = (id) => id.replace(/^drafts\./, '')

export default function Tienda() {
  const base = useClient({apiVersion: '2025-02-19'})
  const client = base.withConfig({perspective: 'raw'})
  const [seccion, setSeccion] = useState('product')
  const [productos, setProductos] = useState(null)
  const [categorias, setCategorias] = useState([])
  const [edit, setEdit] = useState(null) // {id, base, f}
  const [busca, setBusca] = useState('')
  const [estado, setEstado] = useState({ocupado: false, error: '', ok: ''})

  const cargar = useCallback(async () => {
    try {
      const [docs, cats] = await Promise.all([
        client.fetch('*[_type=="product"]|order(_createdAt desc){..., "foto": images[0].asset->url}'),
        client.fetch('*[_type=="category" && !(_id in path("drafts.**"))]|order(order asc){_id, title}'),
      ])
      const porId = new Map()
      for (const d of docs) {
        const id = limpio(d._id)
        const borrador = d._id !== id
        const previo = porId.get(id)
        if (!previo) porId.set(id, {id, doc: d, borrador, publicado: !borrador})
        else if (borrador) porId.set(id, {...previo, doc: d, borrador: true})
        else previo.publicado = true
      }
      setProductos([...porId.values()])
      setCategorias(cats)
    } catch (e) {
      setEstado({ocupado: false, ok: '', error: 'No se pudieron cargar los productos: ' + e.message})
      setProductos([])
    }
  }, [base])

  useEffect(() => { cargar() }, [cargar])

  const cambiar = (campos) => setEdit((e) => ({...e, f: {...e.f, ...campos}}))
  const limpiar = () => setEstado({ocupado: false, error: '', ok: ''})

  const nuevo = () => { limpiar(); setEdit({id: null, base: null, f: vacio()}) }

  const abrir = async ({id, doc}) => {
    limpiar()
    const {foto, ...d} = doc
    const f = aFormulario(d)
    const refs = f.fotos.map((i) => i.asset?._ref).filter(Boolean)
    const urls = await client.fetch('*[_id in $refs]{_id, url}', {refs}).catch(() => [])
    f.fotos = f.fotos.map((i) => ({...i, url: urls.find((u) => u._id === i.asset?._ref)?.url}))
    setEdit({id, base: d, f})
  }

  const subirFotos = async (evento) => {
    const archivos = [...evento.target.files]
    evento.target.value = ''
    if (!archivos.length) return
    setEstado({ocupado: true, error: '', ok: ''})
    try {
      for (const archivo of archivos) {
        const a = await client.assets.upload('image', archivo, {filename: archivo.name})
        setEdit((e) => ({...e, f: {...e.f, fotos: [...e.f.fotos, {_type: 'image', _key: key(), asset: {_type: 'reference', _ref: a._id}, url: a.url}]}}))
      }
      limpiar()
    } catch (e) {
      setEstado({ocupado: false, ok: '', error: 'No se pudo subir la foto: ' + e.message})
    }
  }

  const publicar = async () => {
    const error = validar(edit.f)
    if (error) return setEstado({ocupado: false, ok: '', error})
    setEstado({ocupado: true, error: '', ok: ''})
    const id = edit.id || crypto.randomUUID()
    try {
      // Publica y borra el borrador en una sola operación.
      await client.transaction().createOrReplace(aDocumento(edit.f, edit.base, id)).delete(`drafts.${id}`).commit()
      await cargar()
      setEdit(null)
      setEstado({ocupado: false, error: '', ok: 'Publicado. En la tienda aparece en un momento.'})
    } catch (e) {
      setEstado({ocupado: false, ok: '', error: 'No se pudo publicar: ' + e.message})
    }
  }

  const variante = (i, campo, valor) => cambiar({variants: edit.f.variants.map((v, n) => (n === i ? {...v, [campo]: valor} : v))})
  const mensajes = (
    <>
      {estado.error && <div className="err" role="alert">{estado.error}</div>}
      {estado.ok && <div className="ok" role="status">{estado.ok}</div>}
    </>
  )

  const pestanas = (
    <div className="chips">
      {[['product', 'Productos'], ['category', 'Categorías'], ['banner', 'Banners']].map(([id, nombre]) => (
        <button type="button" key={id} aria-pressed={seccion === id} onClick={() => { limpiar(); setSeccion(id) }}>{nombre}</button>
      ))}
    </div>
  )

  if (seccion !== 'product') return <Otros key={seccion} tipo={seccion} pestanas={pestanas} alCambiar={cargar} />

  const eliminar = async () => {
    if (!window.confirm(`¿Eliminar "${edit.f.title || 'este producto'}"? No se puede deshacer.`)) return
    setEstado({ocupado: true, error: '', ok: ''})
    try {
      await client.transaction().delete(edit.id).delete(`drafts.${edit.id}`).commit()
      await cargar()
      setEdit(null)
      setEstado({ocupado: false, error: '', ok: 'Producto eliminado.'})
    } catch (e) {
      setEstado({ocupado: false, ok: '', error: 'No se pudo eliminar: ' + e.message})
    }
  }

  if (!edit) {
    const lista = (productos || []).filter((p) => (p.doc.title || '').toLowerCase().includes(busca.toLowerCase()))
    return (
      <div className="kd">
        <style>{css}</style>
        <div className="w">
          {pestanas}
          <div className="top"><h1>Productos</h1><button type="button" className="p" onClick={nuevo}>Agregar producto</button></div>
          {mensajes}
          <div className="c">
            <input type="search" placeholder="Buscar producto" value={busca} onChange={(e) => setBusca(e.target.value)} />
            <div>
              {!productos && 'Cargando…'}
              {productos && !lista.length && 'No hay productos.'}
              {lista.map((p) => (
                <button type="button" className="item" key={p.id} onClick={() => abrir(p)}>
                  {p.doc.foto ? <img src={`${p.doc.foto}?w=120&h=120&fit=crop`} alt="" /> : <div className="ph" />}
                  <span>{p.doc.title || 'Sin nombre'}<small>C$ {p.doc.price ?? '—'} · {p.borrador ? (p.publicado ? 'Cambios sin publicar' : 'Borrador') : 'Publicado'}</small></span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const {f} = edit
  return (
    <div className="kd">
      <style>{css}</style>
      <div className="w">
        <div className="top">
          <button type="button" aria-label="Volver" onClick={() => { limpiar(); setEdit(null) }}>←</button>
          <h1>{edit.id ? 'Editar producto' : 'Agregar producto'}</h1>
        </div>

        <div className="c">
          <label>Nombre<input value={f.title} onChange={(e) => cambiar({title: e.target.value})} placeholder="Camiseta oversize" /></label>
          <label>Descripción<textarea rows={4} value={f.description} onChange={(e) => cambiar({description: e.target.value})} /></label>
        </div>

        <div className="c">
          <h2>Fotos</h2>
          <div className="fotos">
            {f.fotos.map((foto) => (
              <div className="foto" key={foto._key}>
                {foto.url && <img src={`${foto.url}?w=300&h=300&fit=crop`} alt="" />}
                <button type="button" aria-label="Quitar foto" onClick={() => cambiar({fotos: f.fotos.filter((x) => x._key !== foto._key)})}>×</button>
              </div>
            ))}
            <label className="add">+ Agregar<input type="file" accept="image/*" multiple onChange={subirFotos} /></label>
          </div>
        </div>

        <div className="c">
          <h2>Precio</h2>
          <div className="row">
            <label>Precio (C$)<input type="number" inputMode="decimal" value={f.price} onChange={(e) => cambiar({price: e.target.value})} /></label>
            <label>Oferta (opcional)<input type="number" inputMode="decimal" value={f.discountPrice} onChange={(e) => cambiar({discountPrice: e.target.value})} /></label>
          </div>
        </div>

        <div className="c">
          <h2>Categoría</h2>
          <div className="chips">
            {categorias.map((c) => (
              <button type="button" key={c._id} aria-pressed={f.category === c._id} onClick={() => cambiar({category: f.category === c._id ? '' : c._id})}>{c.title}</button>
            ))}
            {!categorias.length && 'Todavía no hay categorías.'}
          </div>
        </div>

        <div className="c">
          <h2>Variantes e inventario</h2>
          {f.variants.map((v, i) => (
            <div className="var" key={v._key}>
              <input aria-label="Variante" placeholder="Color o talla" value={v.size} onChange={(e) => variante(i, 'size', e.target.value)} />
              <input aria-label="Unidades" placeholder="Cant." type="number" inputMode="numeric" value={v.stock} onChange={(e) => variante(i, 'stock', e.target.value)} />
              <button type="button" aria-label="Quitar variante" disabled={f.variants.length < 2} onClick={() => cambiar({variants: f.variants.filter((x) => x._key !== v._key)})}>×</button>
            </div>
          ))}
          <button type="button" className="link" onClick={() => cambiar({variants: [...f.variants, {_key: key(), size: '', stock: ''}]})}>+ Agregar variante</button>
        </div>

        <div className="c">
          <label>Detalles<textarea rows={3} value={f.details} onChange={(e) => cambiar({details: e.target.value})} /></label>
          <label>Código (SKU)<input value={f.sku} onChange={(e) => cambiar({sku: e.target.value})} /></label>
        </div>

        <div className="c">
          <label className="check"><input type="checkbox" checked={f.preorder} onChange={(e) => cambiar({preorder: e.target.checked})} />Es pre-orden</label>
          {f.preorder && (
            <div className="row">
              <label>% de abono<input type="number" inputMode="numeric" value={f.preorderDeposit} onChange={(e) => cambiar({preorderDeposit: e.target.value})} /></label>
              <label>Entrega<input value={f.preorderEta} onChange={(e) => cambiar({preorderEta: e.target.value})} placeholder="3 a 7 días" /></label>
            </div>
          )}
        </div>

        {edit.id && <button type="button" className="del" disabled={estado.ocupado} onClick={eliminar}>Eliminar producto</button>}
        {mensajes}
      </div>
      <div className="bar">
        <button type="button" className="p" disabled={estado.ocupado} onClick={publicar}>{estado.ocupado ? 'Espera…' : 'Guardar y publicar'}</button>
      </div>
    </div>
  )
}
