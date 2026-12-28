import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import * as Sentry from '@sentry/react'

// Pelacakan galat otomatis (T7): DSN diambil dari variabel lingkungan, tidak ditulis di kode.
if (import.meta.env.VITE_SENTRY_DSN) {
  Sentry.init({ dsn: import.meta.env.VITE_SENTRY_DSN, environment: import.meta.env.MODE })
}
// Tombol uji error terkendali: buka aplikasi dengan ?uji-sentry=1
if (new URLSearchParams(window.location.search).has('uji-sentry')) {
  Sentry.captureException(new Error('Error uji coba Sentry Cafe Cak Yusop (T7 Peran B)'))
}

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
)
