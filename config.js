// ==========================================
// CONFIGURACIÓN DINÁMICA - PLATAFORMAS 2026
// ==========================================
const API_UNIFICADA = "https://script.google.com/macros/s/AKfycbz-EHeSJb7LGGCjEfnUytjDCYf89tyQojOquOhcA1Ns1DircIMA8AxQ1_dKML0jpwhlFw/exec";
const CACHE_KEY = "profediego_bootstrap_v1";

let CONFIG = {};
window.HEADER_INFO = [];

// 1. Aplicar caché inmediatamente si existe (0 ms de espera)
function aplicarDatosBootstrap(datos) {
    if (!datos) return;

    CONFIG = datos.config || {};
    CONFIG.EXIGENCIA_MINIMA = parseFloat(CONFIG.EXIGENCIA_MINIMA) || 0.6;
    CONFIG.TOTAL_PREGUNTAS = parseInt(CONFIG.TOTAL_PREGUNTAS, 10) || 20;
    CONFIG.CANTIDAD_RANKING = parseInt(CONFIG.CANTIDAD_RANKING, 10) || 50;

    aplicarEstilos(datos.estilos || {});
    window.HEADER_INFO = Array.isArray(datos.header) ? datos.header : [];
}

try {
    const cacheRaw = localStorage.getItem(CACHE_KEY);
    if (cacheRaw) {
        aplicarDatosBootstrap(JSON.parse(cacheRaw));
    }
} catch (e) {
    console.warn("No se pudo leer la caché local:", e);
}

// 2. Consultar Google Sheets en segundo plano y actualizar caché
async function cargarBootstrap() {
    try {
        const respuesta = await fetch(API_UNIFICADA + "?action=getBootstrap");
        const datos = await respuesta.json();

        aplicarDatosBootstrap(datos);

        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(datos));
        } catch (e) {}

        // Avisar a header.js y otras vistas que llegaron datos frescos
        window.dispatchEvent(new CustomEvent("bootstrapActualizado", { detail: datos }));
        return true;
    } catch (error) {
        console.error("Error al actualizar bootstrap desde Google Sheets:", error);
        return false;
    }
}

function aplicarEstilos(estilos) {
    const mapaVariables = {
        PRIMARY_COLOR: '--primary-color',
        PRIMARY_DARK: '--primary-dark',
        SECONDARY_COLOR: '--secondary-color',
        BG_COLOR: '--bg-color',
        CARD_BG: '--card-bg',
        TEXT_COLOR: '--text-color',
        SUCCESS_COLOR: '--success-color',
        ERROR_COLOR: '--error-color'
    };

    let reglasCSS = '';
    for (const clave in mapaVariables) {
        if (estilos[clave]) {
            reglasCSS += `${mapaVariables[clave]}: ${estilos[clave]};\n`;
        }
    }

    if (reglasCSS) {
        let styleTag = document.getElementById('dynamic-theme');
        if (!styleTag) {
            styleTag = document.createElement('style');
            styleTag.id = 'dynamic-theme';
            document.head.appendChild(styleTag);
        }
        styleTag.innerHTML = `:root {\n${reglasCSS}}`;
    }
}

window.configListo = cargarBootstrap();
window.estilosListos = window.configListo;
window.headerInfoListo = window.configListo;