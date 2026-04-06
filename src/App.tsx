import React from 'react'
import { useAppStore } from './store/appStore'
import { ConsentModal } from './components/ConsentModal'
import { StudioView } from './components/StudioView'

function App() {
  const { showConsentModal } = useAppStore()

  return (
    <div className="w-full h-screen">
      <ConsentModal />
      {!showConsentModal && <StudioView />}
    </div>
  )
}

export default App