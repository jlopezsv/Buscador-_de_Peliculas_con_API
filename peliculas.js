
/*
==========================================
BUSCADOR DE PELÍCULAS CON API
API: Apple iTunes Search API
==========================================
*/

// PASO 1: OBTENER LOS ELEMENTOS DEL HTML

const botonBuscar = document.getElementById("btnBuscar");

const campoBusqueda = document.getElementById("nombrePelicula");

const contenedorResultados = document.getElementById("resultados");


// PASO 2: CREAR LA FUNCIÓN DE BÚSQUEDA

async function buscarPeliculas() {

    // Obtenemos el nombre escrito por el usuario
    const nombre = campoBusqueda.value.trim();

    // Validamos que no esté vacío
    if (nombre === "") {

        contenedorResultados.innerHTML = `
            <p class="mensaje-error">
                Por favor, escribe el nombre de una película.
            </p>
        `;

        return;
    }

    // Mostramos un mensaje mientras se realiza la búsqueda
    contenedorResultados.innerHTML = `
        <p class="cargando">
            🔎 Buscando películas...
        </p>
    `;

    // Deshabilitamos el botón durante la búsqueda
    botonBuscar.disabled = true;
    botonBuscar.textContent = "Buscando...";

    try {

        // PASO 3: CONSTRUIR LA URL DE LA API

        const url = "https://itunes.apple.com/search?term="
            + encodeURIComponent(nombre)
            + "&entity=movie&limit=20";

        // PASO 4: REALIZAR LA SOLICITUD CON FETCH

        const respuesta = await fetch(url);

        // Comprobamos si la respuesta fue correcta
        if (!respuesta.ok) {
            throw new Error("Error al conectar con la API.");
        }

        // PASO 5: CONVERTIR LA RESPUESTA A JSON

        const datos = await respuesta.json();

        // Obtenemos los resultados
        const peliculas = datos.results || [];

        // PASO 6: VERIFICAR SI EXISTEN RESULTADOS

        if (peliculas.length === 0) {

            contenedorResultados.innerHTML = `
                <p class="mensaje-error">
                    🎬 Película no encontrada.
                    Intenta con otro título.
                </p>
            `;

            return;
        }

        // PASO 7: GENERAR LAS TARJETAS DE PELÍCULAS

        const tarjetas = peliculas.map(pelicula => {

            // Obtenemos el año de lanzamiento
            const fecha = pelicula.releaseDate
                ? new Date(pelicula.releaseDate)
                : null;

            const anio = fecha && !isNaN(fecha.getTime())
                ? fecha.getFullYear()
                : "No disponible";

            // Obtenemos la sinopsis
            const sinopsis = pelicula.longDescription
                || pelicula.shortDescription
                || "No hay descripción disponible.";

            // Obtenemos la imagen de la película
            const imagen = pelicula.artworkUrl100
                ? pelicula.artworkUrl100.replace(
                    "100x100bb",
                    "300x300bb"
                )
                : "";

            // Retornamos el HTML de cada película
            return `
                <article class="tarjeta">

                    <img
                        src="${imagen}"
                        alt="Portada de ${pelicula.trackName}"
                        onerror="this.style.display='none'"
                    >

                    <div class="informacion">

                        <h3>${pelicula.trackName}</h3>

                        <p class="anio">
                            Año: ${anio}
                        </p>

                        <p class="sinopsis">
                            ${sinopsis}
                        </p>

                    </div>

                </article>
            `;

        });

        // PASO 8: MOSTRAR LAS PELÍCULAS EN EL DOM

        contenedorResultados.innerHTML = tarjetas.join("");

    } catch (error) {

        // PASO 9: MANEJAR ERRORES DE CONEXIÓN

        console.error("Error:", error);

        contenedorResultados.innerHTML = `
            <p class="mensaje-error">
                No fue posible conectar con el servidor.
                Verifica tu conexión a Internet e intenta nuevamente.
            </p>
        `;

    } finally {

        // Restauramos el botón al finalizar
        botonBuscar.disabled = false;
        botonBuscar.textContent = "Buscar";

    }

}


// PASO 10: EJECUTAR LA BÚSQUEDA AL HACER CLIC

botonBuscar.addEventListener("click", buscarPeliculas);


// También permitimos buscar presionando ENTER

campoBusqueda.addEventListener("keydown", function(evento) {

    if (evento.key === "Enter") {

        buscarPeliculas();

    }

});
