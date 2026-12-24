import {AddIcon} from '@sanity/icons/Add'
import {ImageIcon} from '@sanity/icons/Image'
import {PackageIcon} from '@sanity/icons/Package'
import {TagIcon} from '@sanity/icons/Tag'
import {IntentLink, useRouter} from 'sanity/router'

const boton = {display: 'flex', alignItems: 'center', gap: 12, padding: '18px 16px', borderRadius: 14, font: '600 17px system-ui, sans-serif', textDecoration: 'none', cursor: 'pointer', width: '100%', boxSizing: 'border-box', textAlign: 'left'}
const principal = {...boton, background: '#0B5CE6', color: '#fff', border: 0}
const normal = {...boton, background: 'transparent', color: 'inherit', border: '1px solid rgba(128,128,128,.35)'}

const listas = [
  {type: 'product', titulo: 'Ver productos', Icono: PackageIcon},
  {type: 'category', titulo: 'Categorías', Icono: TagIcon},
  {type: 'banner', titulo: 'Banners y promociones', Icono: ImageIcon},
]

export default function Inicio() {
  const router = useRouter()
  return (
    <div style={{display: 'grid', gap: 12, maxWidth: 460, margin: '0 auto', padding: 16}}>
      <h1 style={{font: '700 24px system-ui, sans-serif', margin: '8px 0'}}>¿Qué quieres hacer?</h1>
      <IntentLink intent="create" params={{type: 'product'}} style={principal}>
        <AddIcon width={28} height={28} /> Nuevo producto
      </IntentLink>
      {listas.map(({type, titulo, Icono}) => (
        <button key={type} type="button" style={normal} onClick={() => router.navigateUrl({path: `/structure/${type}`})}>
          <Icono width={28} height={28} /> {titulo}
        </button>
      ))}
    </div>
  )
}
