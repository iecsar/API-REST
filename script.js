/*global conf*/
let regionActual = ""; 
let regionActivaElemento = null; 
const resultadoDiv = document.getElementById("resultado"); 
let datosPaisesRegion = []; // ALMACENA TEMPORALMENTE LOS PAÍSES DE LA ÚLTIMA REGIÓN BUSCADA

// 1.Spinner de carga //
/**
 * Genera el HTML para el spinner de carga.
 * @param {string} mensaje - Mensaje a mostrar debajo del spinner.
 * @returns {string} html del spinner.
 */
function getLoadingHTML(mensaje = "Cargando datos...") {
    return `
        <div class="loading-spinner">
            <div class="spinner"></div>
            <p style="margin-top: 20px; font-size: 1.1em;">${mensaje}</p>
        </div>
    `;
}

// 2.Funciones de navegación
/* Busca un país por su nombre introducido en el input.*/
function buscarPais() {
    const nombre = document.getElementById("pais").value;

    if (!nombre) return;
    
    //Mensaje de carga estático
    resultadoDiv.innerHTML = "<p>🔍 Buscando país...</p>";

    const url = `https://restcountries.com/v3.1/name/${nombre}`;

    fetch(url)
        .then(res => res.json())
        .then(datos => {
            if (datos.status === 404 || datos.length === 0) {
                resultadoDiv.innerHTML = "<p>País no encontrado. Intenta con otro nombre.</p>";
                return;
            }
            mostrarPais(datos[0]) 
        })
        .catch(() => {
            resultadoDiv.innerHTML = "<p>❌ Error de conexión al buscar país</p>";
        });
}

/**
 * Maneja el clic en una región del sidebar, muestra el mapa y precarga los datos.
 * @param {string} region
 * @param {HTMLElement} elemento
 */
function buscarRegion(region, elemento) {
    regionActual = region;
    document.getElementById("pais").value = ""; 

    //Remueve la clase "region-activa" del elemento anterior
    if (regionActivaElemento) {
        regionActivaElemento.classList.remove("region-activa");
    }

    //Establece el nuevo elemento activo
    regionActivaElemento = elemento;
    regionActivaElemento.classList.add("region-activa");

    let titulo = "";
    let imagen = "";

    switch (region) {
        case "africa": titulo = "África"; imagen = "mapas/africa.png"; break;
        case "americas": titulo = "América"; imagen = "mapas/america.png"; break; 
        case "asia": titulo = "Asia"; imagen = "mapas/asia.png"; break;
        case "europe": titulo = "Europa"; imagen = "mapas/europa.png"; break; 
        case "oceania": titulo = "Oceanía"; imagen = "mapas/oceania.png"; break;
        default: titulo = "Región"; imagen = "";
    }

    // 1.Iniciar la carga de datos de la región
    const urlRegion = `https://restcountries.com/v3.1/region/${regionActual}?fields=name,capital,population,flags,area,currencies,languages,maps,region,subregion`;

    fetch(urlRegion)
        .then(res => res.json())
        .then(datos => {
            datosPaisesRegion = datos;
            
            // 2.Mostrar la ficha de la región con el botón
            resultadoDiv.innerHTML = `
                <div class="fade">
                    <h2>${titulo}</h2>
                    <img src="${imagen}" class="mapa-region fade" alt="Mapa de ${titulo}">
                    <button class="btn-region" onclick="verPaisesRegion('${titulo}')">Ver ${datosPaisesRegion.length} países de esta región</button>
                </div>
            `;
        })
        .catch(() => {
            resultadoDiv.innerHTML = "<p>❌ Error al cargar los datos de la región.</p>";
        });
}

/**
 * Muestra el grid de países usando los datos precargados.
 * Es llamado por el botón "Ver países de esta región".
 * @param {string} tituloRegion 
 */
function verPaisesRegion(tituloRegion) {
    const datos = datosPaisesRegion;
    
    // Ordena los países por alfabeto
    datos.sort((a, b) => a.name.common.localeCompare(b.name.common));

    let html = `
        <div class="fade">
            <div class="header-region">
                <button class="btn-volver" onclick="volverInicio()">← Volver al Inicio</button>
                <h2>Países de ${tituloRegion} (${datos.length})</h2>
            </div>
            <div class="grid-paises">
        `;

    // Crea las tarjetas de país para cada resultado
    datos.forEach(pais => {
        // Objeto completo del país para mostrar sus detalles
        html += `
            <div class="pais-card" onclick='mostrarPais(JSON.parse(this.dataset.pais))' data-pais='${JSON.stringify(pais)}'>
                <img src="${pais.flags.png}" alt="Bandera de ${pais.name.common}">
                <h3>${pais.name.common}</h3>
                <p><strong>Capital:</strong> ${pais.capital?.[0] || "—"}</p>
                <p><strong>Población:</strong> ${pais.population.toLocaleString()}</p>
            </div>
        `;
    });

    html += `</div></div>`;
    resultadoDiv.innerHTML = html;
}

/**
 * Muestra los detalles de un país específico.
 * Es llamado desde el grid o el buscador.
 * @param {object} pais obetenido de la api
 */
function mostrarPais(pais) {
    // Si estamos viendo los detalles de un país desde el grid de una región
    const botonVolver = regionActual 
        ? `<button class="btn-volver" onclick="verPaisesRegion('${pais.region}')">← Volver al listado</button>` 
        : ''; 

    // Destructuración simple para obtener los datos
    const nombreOficial = pais.name.official;
    const capital = pais.capital?.[0] || '—';
    const poblacion = pais.population.toLocaleString();
    const lenguajes = Object.values(pais.languages || {}).join(', ') || '—';
    const mapaLink = pais.maps?.googleMaps;

    resultadoDiv.innerHTML = `
        <div class="fade">
            <div class="header-region">
                ${botonVolver}
                <h2>${pais.name.common}</h2>
            </div>
            <img src="${pais.flags.png}" class="mapa-region" alt="Bandera de ${pais.name.common}">
            <p><strong>Nombre Oficial:</strong> ${nombreOficial}</p>
            <p><strong>Capital:</strong> ${capital}</p>
            <p><strong>Población:</strong> ${poblacion}</p>
            <p><strong>Lenguajes:</strong> ${lenguajes}</p>
            <a class="btn-region" href="${mapaLink}" target="_blank">Ver en Google Maps</a>
        </div>
    `;
}

/**
 * Restablece la interfaz al estado inicial.
 */
function volverInicio() {
    regionActual = "";
    datosPaisesRegion = []; // Limpiar datos de la región
    if (regionActivaElemento) {
        regionActivaElemento.classList.remove("region-activa");
        regionActivaElemento = null;
    }
    cargarEstadisticasIniciales();
}

// 3. Spinner con delay
/**
 * Función que se ejecuta al cargar la página para obtener y mostrar el total de países.
 */
function cargarEstadisticasIniciales() {
    const urlTodosPaises = `https://restcountries.com/v3.1/all?fields=name`;

    resultadoDiv.innerHTML = getLoadingHTML("Cargando datos iniciales del Atlas...");

    fetch(urlTodosPaises)
        .then(res => res.json())
        .then(datos => {
            // 500ms a propósito
            setTimeout(() => {
                const totalPaises = datos.length;

                // (oculta el spinner con el resultado)
                resultadoDiv.innerHTML = `
                    <div class="fade estadisticas-iniciales">
                        <h2>¡Bienvenido/a al Atlas Interactivo!</h2>
                        <p>En este momento, puedes explorar ${totalPaises} países.</p>
                        <p class="instruccion">Usa el menú de la izquierda para seleccionar una región o buscar un país por su nombre.</p>
                    </div>
                `;
            }, 500); 
        })
        .catch(error => {
            console.error("Error al cargar estadísticas iniciales:", error);
            resultadoDiv.innerHTML = `<div class="fade"><p>Error al cargar el total de países. Intenta seleccionar una región.</p></div>`;
        });
}
// se asegura ejecutar al cargar la pág
document.addEventListener('DOMContentLoaded', cargarEstadisticasIniciales);