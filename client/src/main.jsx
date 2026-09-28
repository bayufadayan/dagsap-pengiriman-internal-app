import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'bootstrap/dist/css/bootstrap.min.css';
import App from './App.jsx';

// CSS Import
import './index.css';

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>,
)

if ("serviceWorker" in navigator) {
    import("virtual:pwa-register")
        .then(({ registerSW }) => {
            registerSW({ immediate: true });
        })
        .catch(() => {

        });
}