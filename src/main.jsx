import React from 'react';import {createRoot} from 'react-dom/client';
import '@fontsource/inter/400.css';import '@fontsource/inter/600.css';
import '@fontsource/lora/400.css';import '@fontsource/lora/400-italic.css';import '@fontsource/lora/700.css';
import './styles.css';import App from './App.jsx';
createRoot(document.getElementById('root')).render(<App/>);
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('./sw.js').catch(()=>{});
