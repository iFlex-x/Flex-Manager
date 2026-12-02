import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initPreferences } from './platform/preferences'

// قبل از رندر، تم و زبانِ ذخیره‌شده (یا سیستم) اعمال می‌شود تا پرش نداشته باشیم.
initPreferences()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
