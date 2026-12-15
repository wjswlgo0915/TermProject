
import React from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import 'core-js'

import App from './App'
import { AppDialogProvider } from './components/AppDialog'
import store from './store'

// 축구 전술 분석 공통 테마
import './tactics-theme.css'

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <AppDialogProvider>
      <App />
    </AppDialogProvider>
  </Provider>,
)
