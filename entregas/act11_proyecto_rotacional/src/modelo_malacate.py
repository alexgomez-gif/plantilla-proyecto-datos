"""Modelo dinámico y energético de un malacate eléctrico de obra (Actividad 11).

Sistema: motor de inducción de 2,2 kW -> reductor (i = 36) -> tambor de Ø 200 mm
-> cable -> polea de reenvío -> carga de 250 kg que sube 12 m.

Se comparan tres escenarios con la misma tarea útil:
* ideal: sin pérdidas (eficiencias = 1);
* actual: reductor de tornillo sin fin (η = 0,62);
* mejora: reductor helicoidal de dos etapas (η = 0,95).

Salidas:
* ``datos/ciclo_izaje.csv``: serie temporal de un ciclo de izaje (paso 5 ms).
* ``datos/resultados.json``: valores numéricos y textos formateados para el informe.
* ``figuras/*.svg``: gráficas del informe (Matplotlib, texto editable).

Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).
"""

from __future__ import annotations

import csv
import json
import math
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib.ticker import FuncFormatter  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
DATOS = RAIZ / "datos"
FIGURAS = RAIZ / "figuras"

# --------------------------------------------------------------------------- #
# Datos del sistema (SI). Fuente de cada valor en PARAMETROS (tabla del informe).
# --------------------------------------------------------------------------- #
G = 9.81  # m/s²
MASA = 250.0  # kg, balde con material
ALTURA = 12.0  # m, cuatro pisos
RADIO = 0.100  # m, radio efectivo del tambor (Ø 200 mm, una capa de cable)
N_MOTOR = 1720.0  # rpm, motor de 4 polos a 60 Hz (placa)
P_NOMINAL = 2200.0  # W, potencia nominal en el eje del motor (placa)
RELACION = 36.0  # relación de transmisión del reductor
J_ROTOR = 0.0060  # kg·m², rotor del motor (catálogo típico, carcasa 100L)
J_FRENO = 0.0020  # kg·m², disco de freno y acople en el eje rápido
T_RAMPA = 0.8  # s, rampa de arranque y de parada del variador de frecuencia
ETA_MOTOR = 0.82  # motor de inducción 2,2 kW (orden IE1-IE2)
ETA_TAMBOR = 0.98  # rodamientos del tambor
ETA_POLEA = 0.96  # polea de reenvío en la torre
ETA_REDUCTOR = {"ideal": 1.0, "actual": 0.62, "mejora": 0.95}
CICLOS_DIA = 60  # izajes por jornada (uno cada 8 min)
DIAS_ANIO = 264  # 22 días hábiles al mes
TARIFA = 900.0  # COP/kWh, supuesto para estimar el costo
FS_FRENO = 2.0  # factor de seguridad del freno de retención
FRENO_COMERCIAL = 16.0  # N·m, tamaño normalizado inmediatamente superior
DENSIDAD_ACERO = 7850.0  # kg/m³
PASO = 0.005  # s

# Geometría del tambor (para estimar su momento de inercia)
TAMBOR = {
    "r_ext": 0.100,
    "espesor": 0.008,
    "largo": 0.30,
    "r_brida": 0.160,
    "e_brida": 0.010,
    "r_eje": 0.025,
    "l_eje": 0.50,
}

COLOR = {
    "omega": "#257de0",
    "tau": "#f47230",
    "actual": "#d1495b",
    "mejora": "#1d7fb8",
    "ideal": "#14213d",
    "util": "#00a06b",
    "motor": "#f2a600",
    "reductor": "#d1495b",
    "tambor": "#7b5cd6",
    "tinta": "#14213d",
    "tinta2": "#5b6478",
    "rejilla": "#e6e9f0",
}


# --------------------------------------------------------------------------- #
# Formato numérico en español
# --------------------------------------------------------------------------- #
def es(valor: float, decimales: int = 1) -> str:
    if round(valor, decimales) == 0:
        valor = 0.0  # evita "−0,0"
    texto = f"{valor:,.{decimales}f}"
    texto = texto.replace(",", " ").replace(".", ",")
    if abs(valor) < 10000 and " " in texto:
        texto = texto.replace(" ", "")
    return texto.replace("-", "−")


def tex(valor: float, decimales: int = 1) -> str:
    return (
        es(valor, decimales).replace("−", "-").replace(",", "{,}").replace(" ", "\\,")
    )


# --------------------------------------------------------------------------- #
# Momento de inercia del tambor por composición de piezas simples
# --------------------------------------------------------------------------- #
def inercia_tambor() -> dict:
    t = TAMBOR
    r_int = t["r_ext"] - t["espesor"]
    m_cil = DENSIDAD_ACERO * math.pi * (t["r_ext"] ** 2 - r_int**2) * t["largo"]
    i_cil = 0.5 * m_cil * (t["r_ext"] ** 2 + r_int**2)
    m_brida = (
        DENSIDAD_ACERO * math.pi * (t["r_brida"] ** 2 - t["r_eje"] ** 2) * t["e_brida"]
    )
    i_brida = 0.5 * m_brida * (t["r_brida"] ** 2 + t["r_eje"] ** 2)
    m_eje = DENSIDAD_ACERO * math.pi * t["r_eje"] ** 2 * t["l_eje"]
    i_eje = 0.5 * m_eje * t["r_eje"] ** 2
    return {
        "r_int": r_int,
        "m_cil": m_cil,
        "i_cil": i_cil,
        "m_brida": m_brida,
        "i_brida": i_brida,
        "m_eje": m_eje,
        "i_eje": i_eje,
        "masa": m_cil + 2 * m_brida + m_eje,
        "total": i_cil + 2 * i_brida + i_eje,
    }


# --------------------------------------------------------------------------- #
# Perfil de movimiento (trapecio de velocidad) y balance de potencias
# --------------------------------------------------------------------------- #
def perfil(t: float, v_max: float, t_total: float) -> tuple[float, float]:
    """Velocidad y aceleración de la carga en el instante t."""
    acel = v_max / T_RAMPA
    if t < T_RAMPA:
        return acel * t, acel
    if t < t_total - T_RAMPA:
        return v_max, 0.0
    if t < t_total:
        return acel * (t_total - t), -acel
    return 0.0, 0.0


def potencias(v: float, a: float, eta_r: float, eta_m: float, i_t: float, c: dict):
    """Torques y potencias en un instante (convención: +z sube la carga).

    Ecuación principal referida al eje del motor:
        τm = Jm·αm + [It·αt + m(g + a)·r/ηc] / (i·ηr)
    """
    eta_c = c["eta_c"] if eta_r < 1 else 1.0
    w_t = v / RADIO
    a_t = a / RADIO
    w_m = RELACION * w_t
    a_m = RELACION * a_t
    tension_util = MASA * (G + a)  # N, cable sobre la carga
    tau_t = i_t * a_t + tension_util * RADIO / eta_c  # N·m en el tambor
    tau_m = c["j_m"] * a_m + tau_t / (RELACION * eta_r)  # N·m en el motor
    p_m = tau_m * w_m  # W, potencia en el eje del motor
    p_e = p_m / eta_m if p_m > 0 else p_m * eta_m  # W, potencia eléctrica
    p_red_in = p_m - c["j_m"] * a_m * w_m
    p_red_out = tau_t * w_t
    p_util = tension_util * v  # d/dt (mgy + ½mv²)
    return {
        "w_m": w_m,
        "tau_t": tau_t,
        "tau_m": tau_m,
        "p_m": p_m,
        "p_e": p_e,
        "perd_motor": p_e - p_m,
        "perd_reductor": p_red_in - p_red_out,
        "perd_tambor": p_red_out - i_t * a_t * w_t - p_util,
        "p_util": p_util,
    }


def simular(eta_r: float, eta_m: float, i_t: float, c: dict) -> dict:
    v_max, t_total = c["v"], c["t_total"]
    n = round(t_total / PASO)
    serie = []
    for k in range(n + 1):
        t = k * PASO
        v, a = perfil(t, v_max, t_total)
        serie.append({"t": t, "v": v, "a": a, **potencias(v, a, eta_r, eta_m, i_t, c)})

    def integral(clave: str) -> float:
        return sum(
            0.5 * (serie[k][clave] + serie[k + 1][clave]) * PASO for k in range(n)
        )

    reg = potencias(v_max, 0.0, eta_r, eta_m, i_t, c)
    arr = potencias(v_max, v_max / T_RAMPA, eta_r, eta_m, i_t, c)
    energia = {
        k: integral(k)
        for k in ("p_e", "perd_motor", "perd_reductor", "perd_tambor", "p_util")
    }
    return {
        "serie": serie,
        "tau_reg": reg["tau_m"],
        "p_m_reg": reg["p_m"],
        "p_e_reg": reg["p_e"],
        "tau_arr": arr["tau_m"],
        "p_m_pico": arr["p_m"],
        "p_e_pico": arr["p_e"],
        "carga_reg": reg["p_m"] / P_NOMINAL,
        "tau_arr_pct": arr["tau_m"] / c["tau_nom"],
        "tau_reg_pct": reg["tau_m"] / c["tau_nom"],
        "eta_global": reg["p_util"] / reg["p_e"],
        "energia": energia,
        "eta_ciclo": MASA * G * ALTURA / energia["p_e"],
        "m_max": c["tau_nom"] * RELACION * eta_r * c["eta_c"] / (G * RADIO),
        "perd_reg": {
            "motor": reg["perd_motor"],
            "reductor": reg["perd_reductor"],
            "tambor": reg["perd_tambor"],
        },
    }


def calcular() -> dict:
    w_m = N_MOTOR * math.pi / 30
    w_t = w_m / RELACION
    v = w_t * RADIO
    tau_nom = P_NOMINAL / w_m
    tamb = inercia_tambor()
    i_t = tamb["total"]
    j_m = J_ROTOR + J_FRENO
    t_total = ALTURA / v + T_RAMPA  # trapecio: la distancia de rampa es v·T/2 (x2)
    eta_c = ETA_TAMBOR * ETA_POLEA
    c = {"v": v, "t_total": t_total, "j_m": j_m, "eta_c": eta_c, "tau_nom": tau_nom}

    esc = {}
    for nombre, eta_r in ETA_REDUCTOR.items():
        eta_m = 1.0 if nombre == "ideal" else ETA_MOTOR
        esc[nombre] = simular(eta_r, eta_m, i_t, c)

    # Inercias vistas desde el tambor (sin pérdidas): por qué domina el rotor
    j_ref_motor = j_m * RELACION**2
    j_ref_carga = MASA * RADIO**2
    j_tambor_total = j_ref_motor + i_t + j_ref_carga

    # Energía cinética en régimen
    k_motor = 0.5 * j_m * w_m**2
    k_tambor = 0.5 * i_t * w_t**2
    k_carga = 0.5 * MASA * v**2
    delta_u = MASA * G * ALTURA

    # Torque inercial en el arranque (escenario actual)
    acel = v / T_RAMPA
    alfa_t = acel / RADIO
    alfa_m = RELACION * alfa_t
    tau_in_rotor = j_m * alfa_m
    act, mej = esc["actual"], esc["mejora"]
    tau_in_resto = (i_t * alfa_t + MASA * acel * RADIO / eta_c) / (
        RELACION * ETA_REDUCTOR["actual"]
    )

    # Freno de retención (reductor reversible: no se cuenta su fricción)
    tau_ret = MASA * G * RADIO / RELACION
    tau_freno_min = FS_FRENO * tau_ret
    # Parada de emergencia en descenso con el freno elegido (peor caso)
    tau_neto_tambor = FRENO_COMERCIAL * RELACION - MASA * G * RADIO
    alfa_freno = tau_neto_tambor / j_tambor_total
    t_freno = w_t / alfa_freno
    d_freno = 0.5 * v * t_freno
    e_freno = 0.5 * j_tambor_total * w_t**2 + MASA * G * d_freno

    # Energía por año
    def anual(e_ciclo: float) -> float:
        return e_ciclo * CICLOS_DIA * DIAS_ANIO / 3.6e6  # kWh

    kwh_act = anual(act["energia"]["p_e"])
    kwh_mej = anual(mej["energia"]["p_e"])

    r = {
        "w_m": w_m,
        "w_t": w_t,
        "n_t": w_t * 30 / math.pi,
        "v": v,
        "tau_nom": tau_nom,
        "tamb": tamb,
        "i_t": i_t,
        "j_m": j_m,
        "eta_c": eta_c,
        "t_total": t_total,
        "t_crucero": t_total - 2 * T_RAMPA,
        "acel": acel,
        "alfa_t": alfa_t,
        "alfa_m": alfa_m,
        "peso": MASA * G,
        "tau_carga_tambor": MASA * G * RADIO,
        "tau_carga_tambor_c": MASA * G * RADIO / eta_c,
        "p_util": MASA * G * v,
        "j_ref_motor": j_ref_motor,
        "j_ref_carga": j_ref_carga,
        "j_tambor_total": j_tambor_total,
        "frac_j_motor": j_ref_motor / j_tambor_total,
        "j_eq_motor": j_m
        + (i_t + MASA * RADIO**2 / eta_c) / (RELACION**2 * ETA_REDUCTOR["actual"]),
        "k_motor": k_motor,
        "k_tambor": k_tambor,
        "k_carga": k_carga,
        "k_total": k_motor + k_tambor + k_carga,
        "frac_k_motor": k_motor / (k_motor + k_tambor + k_carga),
        "delta_u": delta_u,
        "k_sobre_u": (k_motor + k_tambor + k_carga) / delta_u,
        "tau_in_rotor": tau_in_rotor,
        "tau_in_resto": tau_in_resto,
        "frac_in_rotor": tau_in_rotor / act["tau_arr"],
        "tau_ret": tau_ret,
        "tau_freno_min": tau_freno_min,
        "freno": FRENO_COMERCIAL,
        "alfa_freno": alfa_freno,
        "t_freno": t_freno,
        "d_freno": d_freno,
        "e_freno": e_freno,
        "kwh_act": kwh_act,
        "kwh_mej": kwh_mej,
        "ahorro_kwh": kwh_act - kwh_mej,
        "ahorro_cop": (kwh_act - kwh_mej) * TARIFA,
        "ahorro_ciclo": act["energia"]["p_e"] - mej["energia"]["p_e"],
        "ahorro_pct": 1 - mej["energia"]["p_e"] / act["energia"]["p_e"],
        "esc": {
            k: {kk: vv for kk, vv in e.items() if kk != "serie"} for k, e in esc.items()
        },
    }
    return r, esc


# --------------------------------------------------------------------------- #
# Textos formateados para las plantillas (es-CO y LaTeX)
# --------------------------------------------------------------------------- #
def textos(r: dict) -> dict:
    f: dict = {}

    def put(clave: str, valor: float, dec: int) -> None:
        f[clave] = es(valor, dec)
        f[clave + "_tex"] = tex(valor, dec)

    put("w_m", r["w_m"], 1)
    put("w_t", r["w_t"], 2)
    put("n_t", r["n_t"], 1)
    put("v", r["v"], 3)
    put("tau_nom", r["tau_nom"], 1)
    put("i_t", r["i_t"], 3)
    put("m_tambor", r["tamb"]["masa"], 1)
    for k in ("m_cil", "m_brida", "m_eje"):
        put(k, r["tamb"][k], 2)
    for k in ("i_cil", "i_brida", "i_eje"):
        put(k, r["tamb"][k], 4)
    put("j_m", r["j_m"], 4)
    put("eta_c", r["eta_c"], 3)
    put("t_total", r["t_total"], 1)
    put("t_crucero", r["t_crucero"], 1)
    put("acel", r["acel"], 3)
    put("alfa_t", r["alfa_t"], 2)
    put("alfa_m", r["alfa_m"], 0)
    put("peso", r["peso"], 0)
    put("tau_carga_tambor", r["tau_carga_tambor"], 1)
    put("tau_carga_tambor_c", r["tau_carga_tambor_c"], 1)
    put("p_util", r["p_util"], 0)
    put("j_ref_motor", r["j_ref_motor"], 2)
    put("j_ref_carga", r["j_ref_carga"], 2)
    put("j_tambor_total", r["j_tambor_total"], 2)
    put("pct_j_motor", 100 * r["frac_j_motor"], 0)
    put("j_eq_motor", r["j_eq_motor"], 4)
    put("k_motor", r["k_motor"], 0)
    put("k_tambor", r["k_tambor"], 1)
    put("k_carga", r["k_carga"], 1)
    put("k_total", r["k_total"], 0)
    put("pct_k_motor", 100 * r["frac_k_motor"], 0)
    put("delta_u", r["delta_u"], 0)
    put("delta_u_kj", r["delta_u"] / 1000, 1)
    put("pct_k_u", 100 * r["k_sobre_u"], 2)
    put("tau_in_rotor", r["tau_in_rotor"], 2)
    put("tau_in_resto", r["tau_in_resto"], 2)
    put("pct_in_rotor", 100 * r["frac_in_rotor"], 0)
    put("tau_ret", r["tau_ret"], 2)
    put("tau_freno_min", r["tau_freno_min"], 1)
    put("freno", r["freno"], 0)
    put("alfa_freno", r["alfa_freno"], 1)
    put("t_freno", r["t_freno"], 2)
    put("d_freno_cm", 100 * r["d_freno"], 1)
    put("e_freno", r["e_freno"], 0)
    put("kwh_act", r["kwh_act"], 0)
    put("kwh_mej", r["kwh_mej"], 0)
    put("ahorro_kwh", r["ahorro_kwh"], 0)
    put("ahorro_cop", r["ahorro_cop"] / 1000, 0)
    put("ahorro_ciclo_kj", r["ahorro_ciclo"] / 1000, 1)
    put("ahorro_pct", 100 * r["ahorro_pct"], 0)
    for nombre, e in r["esc"].items():
        p = nombre + "_"
        put(p + "tau_reg", e["tau_reg"], 2)
        put(p + "tau_arr", e["tau_arr"], 2)
        put(p + "p_m_reg", e["p_m_reg"], 0)
        put(p + "p_e_reg", e["p_e_reg"], 0)
        put(p + "p_m_pico", e["p_m_pico"], 0)
        put(p + "p_e_pico", e["p_e_pico"], 0)
        put(p + "carga_reg", 100 * e["carga_reg"], 0)
        put(p + "tau_arr_pct", 100 * e["tau_arr_pct"], 0)
        put(p + "tau_reg_pct", 100 * e["tau_reg_pct"], 0)
        put(p + "eta_global", 100 * e["eta_global"], 1)
        put(p + "eta_ciclo", 100 * e["eta_ciclo"], 1)
        put(p + "m_max", e["m_max"], 0)
        for k, val in e["energia"].items():
            put(p + "E_" + k, val / 1000, 1)
        for k, val in e["perd_reg"].items():
            put(p + "Preg_" + k, val, 0)
    return f


# --------------------------------------------------------------------------- #
# Figuras
# --------------------------------------------------------------------------- #
def estilo() -> None:
    plt.rcParams.update(
        {
            "font.family": "Inter",
            "font.size": 9,
            "axes.edgecolor": "#c9cfdb",
            "axes.labelcolor": COLOR["tinta"],
            "axes.titlecolor": COLOR["tinta"],
            "axes.linewidth": 0.8,
            "axes.spines.top": False,
            "axes.spines.right": False,
            "axes.grid": True,
            "grid.color": COLOR["rejilla"],
            "grid.linewidth": 0.7,
            "xtick.color": COLOR["tinta2"],
            "ytick.color": COLOR["tinta2"],
            "xtick.major.size": 0,
            "ytick.major.size": 0,
            "svg.fonttype": "none",
            "legend.frameon": False,
        }
    )


coma = FuncFormatter(lambda x, _: es(x, 1 if abs(x % 1) > 1e-9 else 0))


def guardar(fig, nombre: str) -> None:
    fig.savefig(FIGURAS / nombre, format="svg", bbox_inches="tight", pad_inches=0.04)
    plt.close(fig)


def fig_omega(r: dict, esc: dict) -> None:
    """ω del motor y del tambor a lo largo de un ciclo de izaje."""
    s = esc["actual"]["serie"]
    t = [p["t"] for p in s]
    w = [p["w_m"] for p in s]
    fig, ax = plt.subplots(figsize=(3.45, 2.75))
    ax.fill_between(t, w, color=COLOR["omega"], alpha=0.10, lw=0)
    ax.plot(t, w, color=COLOR["omega"], lw=2)
    ax.set_xlim(0, r["t_total"] + 0.4)
    ax.set_ylim(0, 215)
    ax.set_xlabel("t (s)")
    ax.set_ylabel("ω del motor (rad/s)")
    ax.xaxis.set_major_formatter(coma)
    ax.annotate(
        f"régimen: {es(r['w_m'], 1)} rad/s\n(tambor: {es(r['w_t'], 2)} rad/s)",
        xy=(12.4, r["w_m"]),
        xytext=(12.4, 196),
        ha="center",
        fontsize=8,
        color=COLOR["tinta"],
    )
    ax.annotate(
        f"rampa {es(T_RAMPA, 1)} s",
        xy=(T_RAMPA, r["w_m"] * 0.5),
        xytext=(3.2, 70),
        fontsize=8,
        color=COLOR["tinta2"],
        arrowprops={"arrowstyle": "->", "color": COLOR["tinta2"], "lw": 0.8},
    )
    ax.text(
        12.4,
        40,
        f"área = θ_m ≈ {es(r['w_m'] * (r['t_crucero'] + T_RAMPA), 0)} rad\n"
        f"(tambor: θ_m/i = h/r = {es(ALTURA / RADIO, 0)} rad)",
        ha="center",
        fontsize=8,
        color=COLOR["omega"],
    )
    guardar(fig, "fig_omega_t.svg")


def fig_torque(r: dict, esc: dict) -> None:
    """Torque del motor en el arranque, escenario actual frente a mejora."""
    fig, ax = plt.subplots(figsize=(3.45, 2.75))
    for nombre, etiqueta in (("actual", "sin fin"), ("mejora", "helicoidal")):
        s = [p for p in esc[nombre]["serie"] if p["t"] <= 3.0]
        ax.plot(
            [p["t"] for p in s],
            [p["tau_m"] for p in s],
            color=COLOR[nombre],
            lw=2,
            label=etiqueta,
        )
    ax.axhline(r["tau_nom"], color=COLOR["tinta"], lw=0.9, ls=(0, (4, 3)))
    ax.text(
        2.95,
        r["tau_nom"] + 0.35,
        f"nominal {es(r['tau_nom'], 1)} N·m",
        ha="right",
        fontsize=8,
        color=COLOR["tinta"],
    )
    e_a, e_m = esc["actual"], esc["mejora"]
    ax.text(
        0.05,
        e_a["tau_arr"] + 0.45,
        f"{es(e_a['tau_arr'], 1)} N·m",
        fontsize=8,
        color=COLOR["actual"],
        fontweight=600,
    )
    ax.text(
        0.05,
        e_m["tau_arr"] + 0.45,
        f"{es(e_m['tau_arr'], 1)} N·m",
        fontsize=8,
        color=COLOR["mejora"],
        fontweight=600,
    )
    ax.text(
        1.9,
        e_a["tau_reg"] - 1.2,
        "sin fin",
        color=COLOR["actual"],
        fontsize=8.5,
        fontweight=600,
    )
    ax.text(
        1.9,
        e_m["tau_reg"] - 1.2,
        "helicoidal",
        color=COLOR["mejora"],
        fontsize=8.5,
        fontweight=600,
    )
    ax.axvspan(0, T_RAMPA, color=COLOR["tau"], alpha=0.08, lw=0)
    ax.text(T_RAMPA / 2, 1.0, "rampa", ha="center", fontsize=8, color=COLOR["tinta2"])
    ax.set_xlim(0, 3.0)
    ax.set_ylim(0, 17)
    ax.set_xlabel("t (s)")
    ax.set_ylabel("τ en el eje del motor (N·m)")
    ax.yaxis.set_major_formatter(coma)
    ax.xaxis.set_major_formatter(coma)
    guardar(fig, "fig_torque_t.svg")


def fig_potencia(r: dict, esc: dict) -> None:
    """Potencia eléctrica a lo largo del ciclo; el área es la energía consumida."""
    fig, ax = plt.subplots(figsize=(7.0, 2.45))
    for nombre, etiqueta in (
        ("actual", "Actual (sin fin)"),
        ("mejora", "Mejora (helicoidal)"),
    ):
        s = esc[nombre]["serie"]
        t = [p["t"] for p in s]
        pe = [p["p_e"] / 1000 for p in s]
        ax.fill_between(t, pe, color=COLOR[nombre], alpha=0.08, lw=0)
        ax.plot(t, pe, color=COLOR[nombre], lw=2, label=etiqueta)
        e = esc[nombre]["energia"]["p_e"] / 1000
        ax.text(
            13.0,
            esc[nombre]["p_e_reg"] / 1000 + 0.09,
            f"{etiqueta}: {es(esc[nombre]['p_e_reg'] / 1000, 2)} kW · "
            f"área = {es(e, 1)} kJ por ciclo",
            ha="center",
            fontsize=8.5,
            color=COLOR[nombre],
            fontweight=600,
        )
    s = esc["ideal"]["serie"]
    ax.plot(
        [p["t"] for p in s],
        [p["p_util"] / 1000 for p in s],
        color=COLOR["ideal"],
        lw=1.3,
        ls=(0, (5, 3)),
    )
    ax.text(
        13.0,
        r["p_util"] / 1000 - 0.24,
        f"potencia útil m·g·v = {es(r['p_util'] / 1000, 2)} kW (escenario ideal)",
        ha="center",
        fontsize=8.5,
        color=COLOR["ideal"],
    )
    pico = esc["actual"]["p_e_pico"] / 1000
    ax.annotate(
        f"pico de arranque {es(pico, 2)} kW",
        xy=(T_RAMPA, pico),
        xytext=(2.4, pico + 0.32),
        fontsize=8,
        color=COLOR["actual"],
        arrowprops={"arrowstyle": "->", "color": COLOR["actual"], "lw": 0.8},
    )
    ax.set_xlim(0, r["t_total"] + 0.3)
    ax.set_ylim(0, 3.6)
    ax.set_xlabel("t (s)")
    ax.set_ylabel("P eléctrica (kW)")
    ax.xaxis.set_major_formatter(coma)
    ax.yaxis.set_major_formatter(coma)
    guardar(fig, "fig_potencia_t.svg")


def fig_energia(r: dict, esc: dict) -> None:
    """Distribución de la energía eléctrica de un ciclo en los tres escenarios."""
    fig, ax = plt.subplots(figsize=(7.0, 1.85))
    filas = [
        ("mejora", "Mejora\n(helicoidal)"),
        ("actual", "Actual\n(sin fin)"),
        ("ideal", "Ideal\n(sin pérdidas)"),
    ]
    partes = [
        ("p_util", "útil (m·g·h)", COLOR["util"]),
        ("perd_reductor", "reductor", COLOR["reductor"]),
        ("perd_motor", "motor", COLOR["motor"]),
        ("perd_tambor", "tambor y polea", COLOR["tambor"]),
    ]
    for y, (nombre, _) in enumerate(filas):
        izq = 0.0
        e = esc[nombre]["energia"]
        for clave, _, color in partes:
            ancho = e[clave] / 1000
            if ancho <= 0.01:
                continue
            ax.barh(
                y,
                ancho,
                left=izq,
                height=0.62,
                color=color,
                edgecolor="white",
                linewidth=1.5,
            )
            if ancho > 2.2:
                ax.text(
                    izq + ancho / 2,
                    y,
                    es(ancho, 1),
                    ha="center",
                    va="center",
                    fontsize=8,
                    color=COLOR["tinta"] if color == COLOR["motor"] else "white",
                    fontweight=600,
                )
            izq += ancho
        ax.text(
            izq + 0.6,
            y,
            f"{es(izq, 1)} kJ · η = {es(100 * esc[nombre]['eta_ciclo'], 0)} %",
            va="center",
            fontsize=8.5,
            color=COLOR["tinta"],
            fontweight=600,
        )
    ax.set_axisbelow(True)
    ax.set_yticks(range(len(filas)), [f[1] for f in filas])
    ax.set_xlim(0, 75)
    ax.set_xlabel("Energía eléctrica por ciclo de izaje (kJ)")
    ax.grid(axis="y", visible=False)
    handles = [plt.Rectangle((0, 0), 1, 1, color=c) for _, _, c in partes]
    ax.legend(
        handles,
        [p[1] for p in partes],
        ncol=4,
        loc="lower center",
        bbox_to_anchor=(0.45, 1.0),
        fontsize=8.5,
        handlelength=1.0,
    )
    guardar(fig, "fig_energia.svg")


# --------------------------------------------------------------------------- #
def exportar_serie(esc: dict) -> None:
    a, m, i = esc["actual"]["serie"], esc["mejora"]["serie"], esc["ideal"]["serie"]
    with open(DATOS / "ciclo_izaje.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(
            [
                "t_s",
                "v_m_s",
                "omega_motor_rad_s",
                "tau_motor_actual_Nm",
                "tau_motor_mejora_Nm",
                "P_elec_actual_W",
                "P_elec_mejora_W",
                "P_util_W",
            ]
        )
        for k in range(0, len(a), 4):  # cada 20 ms
            w.writerow(
                [
                    f"{a[k]['t']:.2f}",
                    f"{a[k]['v']:.4f}",
                    f"{a[k]['w_m']:.3f}",
                    f"{a[k]['tau_m']:.4f}",
                    f"{m[k]['tau_m']:.4f}",
                    f"{a[k]['p_e']:.2f}",
                    f"{m[k]['p_e']:.2f}",
                    f"{i[k]['p_util']:.2f}",
                ]
            )


def main() -> None:
    DATOS.mkdir(exist_ok=True)
    FIGURAS.mkdir(exist_ok=True)
    r, esc = calcular()
    # Verificación del balance: E eléctrica = ΔU + pérdidas (K inicial = K final = 0)
    for nombre, e in esc.items():
        en = e["energia"]
        perd = en["perd_motor"] + en["perd_reductor"] + en["perd_tambor"]
        cierre = en["p_e"] - perd - r["delta_u"]
        print(
            f"{nombre:>7}: E_e = {en['p_e'] / 1000:7.2f} kJ  cierre = {cierre:+.2f} J"
        )
    estilo()
    fig_omega(r, esc)
    fig_torque(r, esc)
    fig_potencia(r, esc)
    fig_energia(r, esc)
    exportar_serie(esc)
    salida = {"num": r, "txt": textos(r)}
    with open(DATOS / "resultados.json", "w") as f:
        json.dump(salida, f, ensure_ascii=False, indent=1)
    t = salida["txt"]
    print(f"ω_m = {t['w_m']} rad/s, v = {t['v']} m/s, τ_nom = {t['tau_nom']} N·m")
    print(
        f"I_tambor = {t['i_t']} kg·m² (masa {t['m_tambor']} kg),"
        f" Jm·i² = {t['j_ref_motor']}"
    )
    for n in ("ideal", "actual", "mejora"):
        print(
            f"{n:>7}: τ_reg {t[n + '_tau_reg']} ({t[n + '_tau_reg_pct']} %), "
            f"τ_arr {t[n + '_tau_arr']} ({t[n + '_tau_arr_pct']} %), "
            f"P_e {t[n + '_p_e_reg']} W, η {t[n + '_eta_global']} %, "
            f"E {t[n + '_E_p_e']} kJ, m_max {t[n + '_m_max']} kg"
        )
    print(
        f"K total {t['k_total']} J ({t['pct_k_motor']} % rotor) vs ΔU {t['delta_u']} J"
    )
    print(
        f"freno: retención {t['tau_ret']} N·m, mínimo {t['tau_freno_min']} N·m,"
        f" parada {t['t_freno']} s / {t['d_freno_cm']} cm / {t['e_freno']} J"
    )
    print(
        f"ahorro {t['ahorro_pct']} % = {t['ahorro_kwh']} kWh/año"
        f" = {t['ahorro_cop']} mil COP"
    )


if __name__ == "__main__":
    main()
