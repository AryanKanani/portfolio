import { hydrateRoot, createRoot } from 'react-dom/client'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './styles.css'
import { App } from './App'
const root = document.getElementById('root')!
if (root.hasChildNodes() && root.querySelector('main'))
  hydrateRoot(root, <App />)
else createRoot(root).render(<App />)
