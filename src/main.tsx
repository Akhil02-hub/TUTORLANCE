import { createRoot, hydrateRoot } from 'react-dom/client'
import { Website } from './Website'
import type { Page } from './types'
import './styles/base.css'
import './styles/hero.css'
import './styles/sections.css'
import './styles/tour.css'
import './styles/forms.css'
import './styles/pages.css'

const page: Page = JSON.parse(document.getElementById('page-info')!.textContent!)
const root = document.getElementById('root')!
if (page.path === '/admin') {
  const target = createRoot(root)
  target.render(
    <div role="status" className="opening">
      Opening the owner area…
    </div>,
  )
  import('./admin/Admin')
    .then(({ default: Admin }) => target.render(<Admin brand={page.settings.brand} />))
    .catch(() =>
      target.render(
        <div className="opening" role="alert">
          Could not open the owner area. <a href="/admin">Reload</a>
        </div>,
      ),
    )
} else hydrateRoot(root, <Website {...page} />)
