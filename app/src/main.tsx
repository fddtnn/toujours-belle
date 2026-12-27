import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import { TRPCProvider } from "@/providers/trpc"
import App from './App.tsx'

/* La boutique a vecu derriere un dièse : toujourbelle.com/#/perruques-long.
   Ce qui suit un dièse n'est jamais envoye au serveur - le navigateur le
   garde pour lui - si bien que Google ne voyait qu'une seule adresse pour
   vingt-sept pages, et n'en a jamais indexe aucune.

   Les adresses sont donc devenues des chemins ordinaires. Mais des liens
   a l'ancienne forme circulent : partages sur WhatsApp, enregistres en
   favori, imprimes peut-etre. On les rattrape ici, avant le premier rendu,
   et on les reecrit sans laisser de trace dans l'historique : la cliente
   arrive ou elle voulait aller, sans rien remarquer. */
const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '')
const ancien = window.location.hash
if (ancien.startsWith('#/')) {
  const cible = base + ancien.slice(1)
  window.history.replaceState(null, '', cible + window.location.search)
}

createRoot(document.getElementById('root')!).render(
  <BrowserRouter basename={base || undefined}>
    <TRPCProvider>
      <App />
    </TRPCProvider>
  </BrowserRouter>,
)
