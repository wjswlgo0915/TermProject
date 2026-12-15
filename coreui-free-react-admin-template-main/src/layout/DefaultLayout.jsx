
import React from 'react'
import { AppContent, AppFooter, AppHeader } from '../components/index'

const DefaultLayout = () => {
  return (
    <div className="d-flex flex-column min-vh-100">
      <AppHeader />

      <main className="body flex-grow-1">
        <AppContent />
      </main>

      <AppFooter />
    </div>
  )
}

export default DefaultLayout
