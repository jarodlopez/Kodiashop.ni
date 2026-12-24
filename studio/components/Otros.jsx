import {useCallback, useEffect, useState} from 'react'
import {useClient} from 'sanity'
import {css} from './Tienda.jsx'

const TIPOS = {
  category: {plural: 'Categorías', uno: 'categoría', imagen: 'cover', nuevo: {title: '', order: ''}},
  banner: {plural: 'Banners', uno: 'banner', imagen: 'image', nuevo: {title: '', subtitle: '', cta: '', category: '', placement: 'portada', active: true, order: ''}},
}

// Categorías y banners, con la misma apariencia que los productos.
export default function Otros({tipo, pestanas, alCambiar}) {
  const t = TIPOS[tipo]
  const base = useClient({apiVersion: '2025-02-19'})
  const client = base.withConfig({perspective: 'raw'})
  const [docs, setDocs] = useState(null)
  const [categorias, setCategorias] = useState([])
  const [edit, setEdit] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [error, setError] = useState('')

  const cargar = useCallback(async () => {
    try {
      const todos = await client.fetch(`*[_type==$tipo]|order(order asc){..., "url": ${t.imagen}.asset->url}`, {tipo})
      const porId = new Map()
      for (const d of todos) {
        const id = d._id.replace(/^drafts\./, '')
        if (!porId.has(id) || d._id !== id) porId.set(id, {...d, _id: id, borrador: d._id !== id})
      }
      setDocs([...porId.values()])
      setCategorias(await client.fetch('*[_type=="category" && !(_id in path("drafts.**"))]|order(order asc){_id, title}'))
    } catch (e) {
      setError('No se pudo cargar: ' + e.message)
      setDocs([])
    }
  }, [base, tipo])

  useEffect(() => { cargar() }, [cargar])

  const cambiar = (campos) => setEdit((e) => ({...e, ...campos}))
  const abrir = (d) => {
    setError('')
    if (!d) return setEdit({...t.nuevo})
    setEdit({
      ...t.nuevo, id: d._id, original: d, url: d.url, foto: d[t.imagen], title: d.title || '', order: d.order ?? '',
      ...(tipo === 'banner' && {subtitle: d.subtitle || '', cta: d.cta || '', category: d.category?._ref || '', placement: d.placement || 'portada', active: d.active !== false}),
    })
  }

  const subir = async (evento) => {
    const archivo = evento.target.files[0]
    evento.target.value = ''
    if (!archivo) return
    setOcupado(true)
    setError('')
    try {
      const a = await client.assets.upload('image', archivo, {filename: archivo.name})
      cambiar({foto: {_type: 'image', asset: {_type: 'reference', _ref: a._id}}, url: a.url})
    } catch (e) {
      setError('No se pudo subir la imagen: ' + e.message)
    }
    setOcupado(false)
  }

  const ejecutar = async (accion, fallo) => {
    setOcupado(true)
    setError('')
    try {
      await accion()
      await cargar()
      await alCambiar()
      setEdit(null)
    } catch (e) {
      setError(fallo + e.message)
    }
    setOcupado(false)
  }

  const guardar = () => {
    if (tipo === 'category' && !edit.title.trim()) return setError('Ponle nombre a la categoría.')
    if (tipo === 'banner' && !edit.foto) return setError('Agrega la imagen del banner.')
    const id = edit.id || crypto.randomUUID()
    const {_rev, _createdAt, _updatedAt, url, borrador, ...doc} = edit.original || {}
    Object.assign(doc, {_id: id, _type: tipo, title: edit.title.trim()})
    if (edit.foto) doc[t.imagen] = edit.foto
    else delete doc[t.imagen]
    if (edit.order === '') delete doc.order
    else doc.order = Number(edit.order)
    if (tipo === 'banner') {
      Object.assign(doc, {subtitle: edit.subtitle, cta: edit.cta, placement: edit.placement, active: edit.active})
      if (edit.category) doc.category = {_type: 'reference', _ref: edit.category}
      else delete doc.category
    }
    ejecutar(() => client.transaction().createOrReplace(doc).delete(`drafts.${id}`).commit(), 'No se pudo publicar: ')
  }

  const eliminar = () => {
    if (!window.confirm(`¿Eliminar este ${tipo === 'banner' ? 'banner' : 'elemento'}? No se puede deshacer.`)) return
    ejecutar(() => client.transaction().delete(edit.id).delete(`drafts.${edit.id}`).commit(), 'No se pudo eliminar (¿algún producto o banner la usa?): ')
  }

  const aviso = error && <div className="err" role="alert">{error}</div>

  if (!edit) {
    return (
      <div className="kd">
        <style>{css}</style>
        <div className="w">
          {pestanas}
          <div className="top"><h1>{t.plural}</h1><button type="button" className="p" onClick={() => abrir()}>Agregar</button></div>
          {aviso}
          <div className="c">
            <div>
              {!docs && 'Cargando…'}
              {docs && !docs.length && 'Todavía no hay nada.'}
              {(docs || []).map((d) => (
                <button type="button" className="item" key={d._id} onClick={() => abrir(d)}>
                  {d.url ? <img src={`${d.url}?w=120&h=120&fit=crop`} alt="" /> : <div className="ph" />}
                  <span>{d.title || 'Sin título'}<small>{d.borrador ? 'Sin publicar' : d.active === false ? 'Oculto' : 'Publicado'}</small></span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="kd">
      <style>{css}</style>
      <div className="w">
        <div className="top">
          <button type="button" aria-label="Volver" onClick={() => { setError(''); setEdit(null) }}>←</button>
          <h1>{edit.id ? 'Editar' : 'Agregar'} {t.uno}</h1>
        </div>
        <div className="c">
          <h2>{tipo === 'banner' ? 'Imagen' : 'Portada (opcional)'}</h2>
          {edit.url && <img src={`${edit.url}?w=800&fit=max`} alt="" style={{width: '100%', borderRadius: 10}} />}
          <label className="add" style={{aspectRatio: 'auto', padding: 18}}>{edit.url ? 'Cambiar imagen' : '+ Agregar imagen'}<input type="file" accept="image/*" onChange={subir} /></label>
        </div>
        <div className="c">
          <label>{tipo === 'banner' ? 'Título' : 'Nombre'}<input value={edit.title} onChange={(e) => cambiar({title: e.target.value})} /></label>
          {tipo === 'banner' && (
            <>
              <div className="chips">
                <button type="button" aria-pressed={edit.placement !== 'popup'} onClick={() => cambiar({placement: 'portada'})}>Portada</button>
                <button type="button" aria-pressed={edit.placement === 'popup'} onClick={() => cambiar({placement: 'popup'})}>Ventana emergente</button>
              </div>
              <label>Texto corto<input value={edit.subtitle} onChange={(e) => cambiar({subtitle: e.target.value})} /></label>
              <label>Texto del botón<input value={edit.cta} onChange={(e) => cambiar({cta: e.target.value})} /></label>
              {edit.placement !== 'popup' && !!categorias.length && (
                <>
                  <h2>Abrir esta categoría</h2>
                  <div className="chips">
                    {categorias.map((c) => (
                      <button type="button" key={c._id} aria-pressed={edit.category === c._id} onClick={() => cambiar({category: edit.category === c._id ? '' : c._id})}>{c.title}</button>
                    ))}
                  </div>
                </>
              )}
              <label className="check"><input type="checkbox" checked={edit.active} onChange={(e) => cambiar({active: e.target.checked})} />Visible en la tienda</label>
            </>
          )}
          <label>Orden (1 sale primero)<input type="number" inputMode="numeric" value={edit.order} onChange={(e) => cambiar({order: e.target.value})} /></label>
        </div>
        {edit.id && <button type="button" className="del" disabled={ocupado} onClick={eliminar}>Eliminar</button>}
        {aviso}
      </div>
      <div className="bar">
        <button type="button" className="p" disabled={ocupado} onClick={guardar}>{ocupado ? 'Espera…' : 'Guardar y publicar'}</button>
      </div>
    </div>
  )
}
