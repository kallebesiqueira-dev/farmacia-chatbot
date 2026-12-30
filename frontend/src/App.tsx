import { useEffect, useSyncExternalStore } from 'react'
import { AppPage, type Tab } from './pages/AppPage'
import { Landing } from './pages/Landing'

const TABS: Tab[] = ['chat', 'products', 'pharmacy', 'settings']
const subscribe = (notify: () => void) => {
  addEventListener('hashchange', notify)
  return () => removeEventListener('hashchange', notify)
}

export function App() {
  const hash = useSyncExternalStore(subscribe, () => location.hash)
  const inApp = hash.startsWith('#/app')
  const tab = TABS.find((name) => hash === `#/app/${name}`) ?? 'chat'

  useEffect(() => {
    if (inApp) scrollTo(0, 0)
  }, [inApp])

  return inApp ? <AppPage tab={tab} /> : <Landing />
}
