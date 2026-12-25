import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/sora'
import '@fontsource-variable/manrope'
import './index.css'
import App from './App'

const ShotMode = lazy(() => import('./ShotMode'))
const shot = new URLSearchParams(location.search).get('shot')

createRoot(document.getElementById('root')!).render(
  <StrictMode>{shot ? <Suspense><ShotMode view={shot} /></Suspense> : <App />}</StrictMode>,
)
