const tableroHTML = document.getElementById("tablero");
const turnoTexto = document.getElementById("turno");
const menu = document.getElementById("menu");
const ruleta = document.getElementById("ruleta");
const ruletaCirculo = document.getElementById("ruletaCirculo");
const resultadoRuleta = document.getElementById("resultadoRuleta");
const manoBlanca = document.getElementById("manoBlanca");
const manoNegra = document.getElementById("manoNegra");

let turno = "blancas";
let seleccionada = null;
let dificultad = "facil";
let juegoIniciado = false;
let juegoTerminado = false;

let jugadorColor = "negras";
let cpuColor = "blancas";

let tableroInicial = [
  ["♜","♞","♝","♛","♚","♝","♞","♜"],
  ["♟","♟","♟","♟","♟","♟","♟","♟"],
  ["","","","","","","",""],
  ["","","","","","","",""],
  ["","","","","","","",""],
  ["","","","","","","",""],
  ["♙","♙","♙","♙","♙","♙","♙","♙"],
  ["♖","♘","♗","♕","♔","♗","♘","♖"]
];

let tablero = JSON.parse(JSON.stringify(tableroInicial));

function empezarJuego(nivel) {
  dificultad = nivel;
  juegoTerminado = false;
  juegoIniciado = false;
  seleccionada = null;
  tablero = JSON.parse(JSON.stringify(tableroInicial));
  turno = "blancas";

  limpiarAnimacionFinal();

  menu.style.display = "none";
  ruleta.classList.remove("oculto");
  tableroHTML.style.display = "none";

  ruletaCirculo.classList.add("girando");
  resultadoRuleta.textContent = "Girando la ruleta...";
  turnoTexto.textContent = "Decidiendo tu color...";

  let cambios = 0;
  const intervalo = setInterval(() => {
    cambios++;

    if (cambios % 2 === 0) {
      ruletaCirculo.textContent = "♔";
      resultadoRuleta.textContent = "Puede tocarte: Blancas";
    } else {
      ruletaCirculo.textContent = "♚";
      resultadoRuleta.textContent = "Puede tocarte: Negras";
    }
  }, 200);

  setTimeout(() => {
    clearInterval(intervalo);
    ruletaCirculo.classList.remove("girando");

    if (Math.random() < 0.5) {
      jugadorColor = "blancas";
      cpuColor = "negras";
      ruletaCirculo.textContent = "♔";
      resultadoRuleta.textContent = "¡Te tocaron BLANCAS!";
    } else {
      jugadorColor = "negras";
      cpuColor = "blancas";
      ruletaCirculo.textContent = "♚";
      resultadoRuleta.textContent = "¡Te tocaron NEGRAS!";
    }

    setTimeout(() => {
      ruleta.classList.add("oculto");
      tableroHTML.style.display = "grid";
      juegoIniciado = true;
      dibujarTablero();

      if (cpuColor === "blancas") {
        setTimeout(jugadaComputador, 700);
      }
    }, 1200);
  }, 2600);
}

function dibujarTablero() {
  tableroHTML.innerHTML = "";

  for (let fila = 0; fila < 8; fila++) {
    for (let col = 0; col < 8; col++) {
      const casilla = document.createElement("div");
      casilla.classList.add("casilla");

      if ((fila + col) % 2 === 0) casilla.classList.add("blanca");
      else casilla.classList.add("negra");

      if (seleccionada && seleccionada.fila === fila && seleccionada.col === col) {
        casilla.classList.add("seleccionada");
      }

      const pieza = tablero[fila][col];
      casilla.textContent = pieza;

      if (esPiezaNegra(pieza)) casilla.classList.add("pieza-negra");
      if (esPiezaBlanca(pieza)) casilla.classList.add("pieza-blanca");

      casilla.onclick = () => clickCasilla(fila, col);
      tableroHTML.appendChild(casilla);
    }
  }

  if (juegoTerminado) return;

  if (!juegoIniciado) {
    turnoTexto.textContent = "Elige dificultad para comenzar.";
  } else if (reyEnJaque(turno)) {
    turnoTexto.textContent = turno === jugadorColor
      ? "¡Tu rey está en JAQUE! Debes salvarlo."
      : "El rey del computador está en JAQUE.";
  } else if (turno === jugadorColor) {
    turnoTexto.textContent = "Tu turno (" + jugadorColor + ")";
  } else {
    turnoTexto.textContent = "Turno del computador (" + cpuColor + ")";
  }
}

function clickCasilla(fila, col) {
  if (!juegoIniciado || juegoTerminado) return;
  if (turno !== jugadorColor) return;

  const pieza = tablero[fila][col];

  if (seleccionada === null) {
    if (pieza !== "" && esPiezaDelColor(pieza, jugadorColor)) {
      seleccionada = { fila, col };
    }
  } else {
    const movio = moverPieza(seleccionada.fila, seleccionada.col, fila, col);
    seleccionada = null;

    if (movio) {
      dibujarTablero();
      if (!juegoTerminado) setTimeout(jugadaComputador, 700);
      return;
    }
  }

  dibujarTablero();
}

function moverPieza(fo, co, fd, cd) {
  const pieza = tablero[fo][co];
  const destino = tablero[fd][cd];

  if (pieza === "") return false;
  if (destino !== "" && esMismoColor(pieza, destino)) return false;
  if (!movimientoValido(pieza, fo, co, fd, cd)) return false;

  const color = esPiezaBlanca(pieza) ? "blancas" : "negras";

  if (!movimientoDejaReySeguro(fo, co, fd, cd, color)) {
    if (color === jugadorColor) {
      turnoTexto.textContent = "Movimiento inválido: tu rey queda en peligro.";
    }
    return false;
  }

  if (destino === "♔" || destino === "♚") {
    tablero[fd][cd] = pieza;
    tablero[fo][co] = "";
    terminarJuego(color);
    return true;
  }

  tablero[fd][cd] = pieza;
  tablero[fo][co] = "";

  turno = turno === "blancas" ? "negras" : "blancas";

  if (obtenerMovimientosLegales(turno).length === 0) {
    if (reyEnJaque(turno)) {
      terminarJuego(color);
    } else {
      juegoTerminado = true;
      turnoTexto.textContent = "Empate. No hay movimientos legales.";
    }
  }

  return true;
}

function terminarJuego(colorGanador) {
  juegoTerminado = true;

  const colorPerdedor = colorGanador === "blancas" ? "negras" : "blancas";

  if (colorGanador === jugadorColor) {
    turnoTexto.textContent = "¡Ganaste! Capturaste al rey enemigo 🎉";
  } else {
    turnoTexto.textContent = "Perdiste. Capturaron tu rey 💀";
  }

  dibujarTablero();
  animacionRomperTablero(colorPerdedor);
}

function animacionRomperTablero(colorPerdedor) {
  limpiarAnimacionFinal();

  if (colorPerdedor === "negras") {
    manoNegra.classList.remove("oculto");
    manoNegra.classList.add("mano-negra", "mano-negra-ataca");
  } else {
    manoBlanca.classList.remove("oculto");
    manoBlanca.classList.add("mano-blanca", "mano-blanca-ataca");
  }

  setTimeout(() => {
    tableroHTML.classList.add("tablero-roto");
  }, 500);
}

function limpiarAnimacionFinal() {
  manoBlanca.className = "mano oculto";
  manoNegra.className = "mano oculto";
  tableroHTML.classList.remove("tablero-roto");
}

function jugadaComputador() {
  if (!juegoIniciado || juegoTerminado) return;
  if (turno !== cpuColor) return;

  const movimientos = obtenerMovimientosLegales(cpuColor);

  if (movimientos.length === 0) {
    juegoTerminado = true;
    turnoTexto.textContent = "Ganaste. El computador no puede salvar su rey 🎉";
    animacionRomperTablero(cpuColor);
    return;
  }

  let movimiento;

  if (dificultad === "facil") {
    movimiento = movimientos[Math.floor(Math.random() * movimientos.length)];
  }

  if (dificultad === "medio") {
    const capturas = movimientos.filter(m => tablero[m.fd][m.cd] !== "");
    movimiento = capturas.length > 0
      ? capturas[Math.floor(Math.random() * capturas.length)]
      : movimientos[Math.floor(Math.random() * movimientos.length)];
  }

  if (dificultad === "dificil") {
    movimiento = elegirMejorMovimiento(movimientos);
  }

  moverPieza(movimiento.fo, movimiento.co, movimiento.fd, movimiento.cd);
  dibujarTablero();
}

function obtenerMovimientosLegales(color) {
  const movimientos = obtenerMovimientos(color);
  return movimientos.filter(m => movimientoDejaReySeguro(m.fo, m.co, m.fd, m.cd, color));
}

function obtenerMovimientos(color) {
  let movimientos = [];

  for (let fo = 0; fo < 8; fo++) {
    for (let co = 0; co < 8; co++) {
      const pieza = tablero[fo][co];

      if (pieza === "") continue;
      if (!esPiezaDelColor(pieza, color)) continue;

      for (let fd = 0; fd < 8; fd++) {
        for (let cd = 0; cd < 8; cd++) {
          const destino = tablero[fd][cd];

          if (destino !== "" && esMismoColor(pieza, destino)) continue;

          if (movimientoValido(pieza, fo, co, fd, cd)) {
            movimientos.push({ fo, co, fd, cd });
          }
        }
      }
    }
  }

  return movimientos;
}

function movimientoDejaReySeguro(fo, co, fd, cd, color) {
  const piezaOriginal = tablero[fo][co];
  const destinoOriginal = tablero[fd][cd];

  tablero[fd][cd] = piezaOriginal;
  tablero[fo][co] = "";

  const seguro = !reyEnJaque(color);

  tablero[fo][co] = piezaOriginal;
  tablero[fd][cd] = destinoOriginal;

  return seguro;
}

function reyEnJaque(color) {
  const rey = color === "blancas" ? "♔" : "♚";
  let reyFila = -1;
  let reyCol = -1;

  for (let fila = 0; fila < 8; fila++) {
    for (let col = 0; col < 8; col++) {
      if (tablero[fila][col] === rey) {
        reyFila = fila;
        reyCol = col;
      }
    }
  }

  if (reyFila === -1) return true;

  const enemigo = color === "blancas" ? "negras" : "blancas";

  for (let fo = 0; fo < 8; fo++) {
    for (let co = 0; co < 8; co++) {
      const pieza = tablero[fo][co];

      if (pieza === "") continue;
      if (!esPiezaDelColor(pieza, enemigo)) continue;

      if (movimientoValido(pieza, fo, co, reyFila, reyCol)) {
        return true;
      }
    }
  }

  return false;
}

function elegirMejorMovimiento(movimientos) {
  let mejor = movimientos[0];
  let mejorPuntaje = -999;

  for (let mov of movimientos) {
    const piezaCapturada = tablero[mov.fd][mov.cd];
    let puntaje = valorPieza(piezaCapturada);

    if (reyEnJaque(cpuColor)) puntaje += 3;

    if (puntaje > mejorPuntaje) {
      mejorPuntaje = puntaje;
      mejor = mov;
    }
  }

  return mejor;
}

function valorPieza(pieza) {
  const valores = {
    "♙": 1,
    "♟": 1,
    "♘": 3,
    "♞": 3,
    "♗": 3,
    "♝": 3,
    "♖": 5,
    "♜": 5,
    "♕": 9,
    "♛": 9,
    "♔": 100,
    "♚": 100
  };

  return valores[pieza] || 0;
}

function esPiezaBlanca(pieza) {
  return "♙♖♘♗♕♔".includes(pieza);
}

function esPiezaNegra(pieza) {
  return "♟♜♞♝♛♚".includes(pieza);
}

function esPiezaDelColor(pieza, color) {
  if (color === "blancas") return esPiezaBlanca(pieza);
  return esPiezaNegra(pieza);
}

function esMismoColor(p1, p2) {
  return (
    (esPiezaBlanca(p1) && esPiezaBlanca(p2)) ||
    (esPiezaNegra(p1) && esPiezaNegra(p2))
  );
}

function movimientoValido(pieza, fo, co, fd, cd) {
  const df = fd - fo;
  const dc = cd - co;

  switch (pieza) {
    case "♙": return moverPeon(fo, co, fd, cd, -1);
    case "♟": return moverPeon(fo, co, fd, cd, 1);

    case "♖":
    case "♜":
      return (df === 0 || dc === 0) && caminoLibre(fo, co, fd, cd);

    case "♘":
    case "♞":
      return (Math.abs(df) === 2 && Math.abs(dc) === 1) ||
             (Math.abs(df) === 1 && Math.abs(dc) === 2);

    case "♗":
    case "♝":
      return Math.abs(df) === Math.abs(dc) && caminoLibre(fo, co, fd, cd);

    case "♕":
    case "♛":
      return (df === 0 || dc === 0 || Math.abs(df) === Math.abs(dc)) &&
             caminoLibre(fo, co, fd, cd);

    case "♔":
    case "♚":
      return Math.abs(df) <= 1 && Math.abs(dc) <= 1;
  }

  return false;
}

function moverPeon(fo, co, fd, cd, direccion) {
  const destino = tablero[fd][cd];

  if (cd === co && destino === "" && fd - fo === direccion) return true;

  const filaInicial = direccion === -1 ? 6 : 1;

  if (
    fo === filaInicial &&
    cd === co &&
    destino === "" &&
    fd - fo === direccion * 2 &&
    tablero[fo + direccion][co] === ""
  ) return true;

  if (
    Math.abs(cd - co) === 1 &&
    fd - fo === direccion &&
    destino !== ""
  ) return true;

  return false;
}

function caminoLibre(fo, co, fd, cd) {
  const pasoFila = Math.sign(fd - fo);
  const pasoCol = Math.sign(cd - co);

  let fila = fo + pasoFila;
  let col = co + pasoCol;

  while (fila !== fd || col !== cd) {
    if (tablero[fila][col] !== "") return false;
    fila += pasoFila;
    col += pasoCol;
  }

  return true;
}

function reiniciar() {
  tablero = JSON.parse(JSON.stringify(tableroInicial));
  turno = "blancas";
  seleccionada = null;
  juegoIniciado = false;
  juegoTerminado = false;
  menu.style.display = "block";
  ruleta.classList.add("oculto");
  tableroHTML.style.display = "grid";
  limpiarAnimacionFinal();
  dibujarTablero();
}

dibujarTablero();