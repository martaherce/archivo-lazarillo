const estado = document.querySelector("#estado");
const resultados = document.querySelector("#resultados");

const expresionesLiterales = [
  { clave: "lazaro", etiqueta: "Lázaro", patron: "Lázaro" },
  { clave: "ciego", etiqueta: "ciego", patron: "ciego" },
  { clave: "clerigo", etiqueta: "clérigo", patron: "clérigo" },
  { clave: "arcipreste", etiqueta: "arcipreste", patron: "arcipreste" },
  { clave: "mi-mujer", etiqueta: "mi mujer", patron: "mi\\s+mujer" }
];

const alfabeto = "a-zñáéíóúü";
const limiteAntes = `(^|[^${alfabeto}])`;
const limiteDespues = `(?=$|[^${alfabeto}])`;

function contarCoincidencias(texto, expresion) {
  return texto.match(expresion)?.length ?? 0;
}

function contarLiteral(texto, patron) {
  const expresion = new RegExp(
    `${limiteAntes}(?:${patron})${limiteDespues}`,
    "gi"
  );
  return contarCoincidencias(texto, expresion);
}

function formatearRecuento(cantidad) {
  return String(cantidad).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
}

function analizarTexto(textoOriginal) {
  // Elimina un posible BOM inicial sin alterar el corpus original.
  const texto = textoOriginal.replace(/^\uFEFF/, "");
  const resultadosAnalisis = {
    palabras: contarCoincidencias(texto, /[a-zñáéíóúü]+/gi),
    vocales: contarCoincidencias(texto, /[aeiouáéíóúü]/gi),
    consonantes: contarCoincidencias(texto, /[bcdfghjklmnñpqrstvwxyz]/gi)
  };

  for (const expresion of expresionesLiterales) {
    resultadosAnalisis[expresion.clave] = contarLiteral(texto, expresion.patron);
  }

  return resultadosAnalisis;
}

function mostrarResultados(datos) {
  document.querySelector("#total-palabras").textContent = formatearRecuento(datos.palabras);
  document.querySelector("#total-vocales").textContent = formatearRecuento(datos.vocales);
  document.querySelector("#total-consonantes").textContent = formatearRecuento(datos.consonantes);

  const celdas = {
    palabras: "#tabla-palabras",
    vocales: "#tabla-vocales",
    consonantes: "#tabla-consonantes",
    lazaro: "#tabla-lazaro",
    ciego: "#tabla-ciego",
    clerigo: "#tabla-clerigo",
    arcipreste: "#tabla-arcipreste",
    "mi-mujer": "#tabla-mi-mujer"
  };

  for (const [clave, selector] of Object.entries(celdas)) {
    document.querySelector(selector).textContent = formatearRecuento(datos[clave]);
  }

  mostrarGrafico(datos);
  resultados.hidden = false;
}

function mostrarGrafico(datos) {
  const lista = document.querySelector("#barras");
  const maximo = Math.max(1, ...expresionesLiterales.map(({ clave }) => datos[clave]));

  for (const expresion of expresionesLiterales) {
    const cantidad = datos[expresion.clave];
    const fila = document.createElement("li");
    const etiqueta = document.createElement("span");
    const pista = document.createElement("span");
    const relleno = document.createElement("span");
    const valor = document.createElement("span");

    fila.className = "barra-fila";
    etiqueta.className = "barra-etiqueta";
    etiqueta.textContent = expresion.etiqueta;
    pista.className = "barra-pista";
    pista.setAttribute("aria-hidden", "true");
    relleno.className = "barra-relleno";
    relleno.style.width = `${(cantidad / maximo) * 100}%`;
    pista.append(relleno);
    valor.className = "barra-valor";
    valor.textContent = formatearRecuento(cantidad);

    fila.append(etiqueta, pista, valor);
    lista.append(fila);
  }
}

async function cargarYAnalizarTexto() {
  try {
    const respuesta = await fetch("lazarillo_limpio.txt");
    if (!respuesta.ok) {
      throw new Error(`El servidor respondió con el estado ${respuesta.status}.`);
    }

    const texto = await respuesta.text();
    const datos = analizarTexto(texto);
    mostrarResultados(datos);
    estado.textContent = "Análisis completado a partir del texto íntegro.";
  } catch (error) {
    console.error("No se pudo cargar o analizar lazarillo_limpio.txt:", error);
    estado.textContent =
      "No se pudo leer el texto. Comprueba que lazarillo_limpio.txt está junto a index.html y que la página se sirve desde un servidor web.";
  }
}

cargarYAnalizarTexto();
