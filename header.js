/* ==========================================================================
   HEADER COMPARTIDO - PLATAFORMA PROFE DIEGO 2026
   Renderizado instantáneo desde caché + actualización en segundo plano.
   ========================================================================== */
function renderizarHeaderGlobal() {
    const headerContainer = document.getElementById("global-header");
    if (!headerContainer) return;

    const tituloDinamico = obtenerTituloDinamico();
    const cfg = typeof CONFIG !== 'undefined' ? CONFIG : {};
    const logoSrc = cfg.LOGO_URL || "https://merunaku.github.io/home/logo.png";
    const nombreInstitucion = cfg.INSTITUCION || "IPCHILE";
    const nombreProfesor = cfg.PROFESOR || "ProfeDiego";
    const urlHome = cfg.URL_BASE || "https://merunaku.github.io/home/index.html";

    headerContainer.innerHTML = `
        <header>
            <div class="header-container">
                <div class="header-flex">
                    <div class="brand-layout" style="cursor: pointer;" onclick="window.location.href='${escapeHTML(urlHome)}'">
                        <img src="${escapeHTML(logoSrc)}" alt="Logo" onerror="this.style.display='none'">
                        <span>${escapeHTML(nombreProfesor)}</span>
                    </div>
                    <div class="title-layout">
                        <h1>${escapeHTML(tituloDinamico)}</h1>
                        <p>Herramientas del Estudiante &bull; ${escapeHTML(nombreInstitucion)}</p>
                    </div>
                </div>
            </div>
        </header>
    `;
}

// 1. Pintar de inmediato al cargar el HTML (sin esperar a Google)
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderizarHeaderGlobal);
} else {
    renderizarHeaderGlobal();
}

// 2. Re-pintar automáticamente si Google Sheets trajo títulos o logo nuevos
window.addEventListener("bootstrapActualizado", renderizarHeaderGlobal);

function obtenerTituloDinamico() {
    const TITULO_RESPALDO = "Plataforma de Estudios 2026";
    const filas = window.HEADER_INFO;

    if (!Array.isArray(filas) || filas.length === 0) return TITULO_RESPALDO;

    const urlParams = new URLSearchParams(window.location.search);
    const ramoParam = (urlParams.get('ramo') || '').trim().toLowerCase();

    if (ramoParam) {
        const coincidenciaParam = filas.find(f => String(f.ramo).toLowerCase() === ramoParam);
        if (coincidenciaParam) return coincidenciaParam.titulo;
    }

    const currentURL = window.location.href.toLowerCase();
    const coincidenciaURL = filas.find(f => f.ramo !== "default" && currentURL.includes(String(f.ramo).toLowerCase()));
    if (coincidenciaURL) return coincidenciaURL.titulo;

    const porDefecto = filas.find(f => f.ramo === "default");
    return porDefecto ? porDefecto.titulo : TITULO_RESPALDO;
}

function escapeHTML(str) {
    return (str ?? '').toString().replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}