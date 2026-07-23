import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { SimulationProvider } from './context/SimulationContext.jsx'
import { MatchingProvider } from './context/MatchingContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import { CompareProvider } from './context/CompareContext.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <CompareProvider>
              <SimulationProvider>
                <MatchingProvider>
                  <App />
                </MatchingProvider>
              </SimulationProvider>
            </CompareProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
