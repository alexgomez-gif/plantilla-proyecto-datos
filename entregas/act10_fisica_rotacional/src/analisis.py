"""Análisis cinemático del registro de arranque del ventilador (Actividad 10).

Lee ``datos/registro_arranque.csv`` (t, vueltas, rpm), aplica las conversiones al
SI y las relaciones de la cinemática rotacional, y guarda:

* ``datos/resultados.json``: todos los valores que cita el informe.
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
from matplotlib.ticker import FuncFormatter, MultipleLocator  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
DATOS = RAIZ / "datos"
FIGURAS = RAIZ / "figuras"

RADIO = 0.200  # m, radio de la punta del aspa
UMBRAL = 0.05  # criterio de aceptación del modelo de α constante (5 %)
G = 9.81  # m/s², solo para expresar a_c en múltiplos de g

# Paleta por magnitud física (validada para daltonismo en pares adyacentes).
COLOR = {
    "omega": "#257de0",
    "alpha": "#f47230",
    "theta": "#6a4ce2",
    "v": "#00b894",
    "tinta": "#14213d",
    "tinta2": "#5b6478",
    "rejilla": "#e6e9f0",
}


# --------------------------------------------------------------------------- #
# Formato numérico en español (coma decimal, espacio fino de millares)
# --------------------------------------------------------------------------- #
def es(valor: float, decimales: int = 1) -> str:
    texto = f"{valor:,.{decimales}f}"
    texto = texto.replace(",", " ").replace(".", ",")
    if abs(valor) < 10000 and " " in texto:
        texto = texto.replace(" ", "")  # 4 cifras: sin separador
    return texto


def tex(valor: float, decimales: int = 1) -> str:
    return es(valor, decimales).replace(",", "{,}").replace(" ", "\\,")


def sig(valor: float, cifras: int = 3) -> int:
    """Decimales necesarios para mostrar ``cifras`` significativas."""
    if valor == 0:
        return cifras - 1
    return max(0, cifras - 1 - math.floor(math.log10(abs(valor))))


# --------------------------------------------------------------------------- #
# Cálculos
# --------------------------------------------------------------------------- #
def leer_registro():
    with open(DATOS / "registro_arranque.csv") as f:
        filas = list(csv.DictReader(f))
    t = [float(f["t_s"]) for f in filas]
    vueltas = [float(f["vueltas"]) for f in filas]
    rpm = [int(f["rpm"]) for f in filas]
    return t, vueltas, rpm


def leer_curva():
    with open(DATOS / "curva_simulador.csv") as f:
        filas = list(csv.DictReader(f))
    return (
        [float(f["t_s"]) for f in filas],
        [float(f["theta_rad"]) for f in filas],
        [float(f["omega_rad_s"]) for f in filas],
    )


def interpolar_cruce(xs, ys, objetivo):
    """Primer x donde la serie ys alcanza ``objetivo`` (interpolación lineal)."""
    for i in range(1, len(xs)):
        if (ys[i - 1] - objetivo) * (ys[i] - objetivo) <= 0 and ys[i] != ys[i - 1]:
            frac = (objetivo - ys[i - 1]) / (ys[i] - ys[i - 1])
            return xs[i - 1] + frac * (xs[i] - xs[i - 1])
    return None


def analizar():
    t, vueltas, rpm = leer_registro()
    theta = [2 * math.pi * n for n in vueltas]
    omega = [n * math.pi / 30 for n in rpm]
    v = [RADIO * w for w in omega]

    # Aceleración angular media por intervalo: ᾱ = Δω/Δt
    t_medio = [(t[i] + t[i + 1]) / 2 for i in range(len(t) - 1)]
    alfa_int = [
        (omega[i + 1] - omega[i]) / (t[i + 1] - t[i]) for i in range(len(t) - 1)
    ]
    alfa1 = alfa_int[0]

    # Modelo de α constante (MRUV angular) con ω0 = 0, θ0 = 0
    omega_mod = [alfa1 * ti for ti in t]
    desv = [0.0] + [(omega_mod[i] - omega[i]) / omega[i] for i in range(1, len(t))]
    t_lim = interpolar_cruce(t, desv, UMBRAL)
    omega_lim = alfa1 * t_lim / (1 + UMBRAL)

    omega_reg = omega[-1]  # último registro (régimen prácticamente alcanzado)
    t_mod_reg = omega_reg / alfa1  # tiempo que predice el modelo de α constante
    t95 = interpolar_cruce(t, omega, 0.95 * omega_reg)

    # Desplazamiento angular: dato directo y área bajo ω–t (trapecios)
    area = sum(
        (omega[i] + omega[i + 1]) / 2 * (t[i + 1] - t[i]) for i in range(len(t) - 1)
    )
    dif_area = (area - theta[-1]) / theta[-1]

    # Comparación en θ: θ = ½ α t²
    theta_mod_1s = 0.5 * alfa1 * 1.0**2
    theta_1s = theta[t.index(1.0)]
    theta_mod_2s = 0.5 * alfa1 * 2.0**2
    theta_2s = theta[t.index(2.0)]

    alfa_media_total = (omega[-1] - omega[0]) / (t[-1] - t[0])

    r = {
        "radio": RADIO,
        "t": t,
        "vueltas": vueltas,
        "rpm": rpm,
        "theta": theta,
        "omega": omega,
        "v": v,
        "t_medio": t_medio,
        "alfa_int": alfa_int,
        "desv": desv,
        "alfa1": alfa1,
        "t_lim": t_lim,
        "omega_lim": omega_lim,
        "omega_reg": omega_reg,
        "rpm_reg": rpm[-1],
        "t_mod_reg": t_mod_reg,
        "t95": t95,
        "area": area,
        "dif_area": dif_area,
        "theta_total": theta[-1],
        "vueltas_total": vueltas[-1],
        "s_total": RADIO * theta[-1],
        "v_reg": RADIO * omega_reg,
        "v_reg_kmh": RADIO * omega_reg * 3.6,
        "at0": RADIO * alfa1,
        "ac_reg": omega_reg**2 * RADIO,
        "ac_reg_g": omega_reg**2 * RADIO / G,
        "theta_mod_1s": theta_mod_1s,
        "theta_1s": theta_1s,
        "theta_mod_2s": theta_mod_2s,
        "theta_2s": theta_2s,
        "alfa_media_total": alfa_media_total,
        "subestima_t": 1 - t_mod_reg / t95,
        "desv_1s": desv[t.index(1.0)],
        "desv_2s": desv[t.index(2.0)],
        "alfa_final": alfa_int[-1],
        "omega_05": omega[1],
        "rpm_05": rpm[1],
        "ac_05": omega[1] ** 2 * RADIO,
    }
    return r


def textos(r):
    """Valores ya formateados (texto y LaTeX) para las plantillas."""
    f = {}

    def put(clave, valor, dec):
        f[clave] = es(valor, dec)
        f[clave + "_tex"] = tex(valor, dec)

    put("radio", r["radio"], 3)
    put("alfa1", r["alfa1"], 1)
    put("t_lim", r["t_lim"], 2)
    put("omega_lim", r["omega_lim"], 0)
    put("pct_lim", 100 * r["omega_lim"] / r["omega_reg"], 0)
    put("omega_reg", r["omega_reg"], 1)
    put("rpm_reg", r["rpm_reg"], 0)
    put("t_mod_reg", r["t_mod_reg"], 2)
    put("t95", r["t95"], 2)
    put("area", r["area"], 1)
    put("dif_area", 100 * r["dif_area"], 1)
    put("theta_total", r["theta_total"], 1)
    put("vueltas_total", r["vueltas_total"], 2)
    put("s_total", r["s_total"], 1)
    put("v_reg", r["v_reg"], 1)
    put("v_reg_kmh", r["v_reg_kmh"], 0)
    put("at0", r["at0"], 1)
    put("ac_reg", r["ac_reg"], 0)
    put("ac_reg_k", r["ac_reg"] / 1000, 2)
    put("ac_reg_g", r["ac_reg_g"], 0)
    put("theta_mod_1s", r["theta_mod_1s"], 1)
    put("theta_1s", r["theta_1s"], 1)
    put("theta_mod_2s", r["theta_mod_2s"], 1)
    put("theta_2s", r["theta_2s"], 1)
    put("alfa_media_total", r["alfa_media_total"], 1)
    put("subestima_t", 100 * r["subestima_t"], 0)
    put("desv_1s", 100 * r["desv_1s"], 1)
    put("desv_2s", 100 * r["desv_2s"], 0)
    put("alfa_final", r["alfa_final"], 1)
    put("omega_05", r["omega_05"], 1)
    put("rpm_05", r["rpm_05"], 0)
    put("ac_05", r["ac_05"], 0)
    put("alfa_int_2", r["alfa_int"][1], 1)
    put("alfa_int_4", r["alfa_int"][3], 1)

    filas = []
    for i in range(len(r["t"])):
        filas.append(
            {
                "t": es(r["t"][i], 1),
                "N": es(r["vueltas"][i], 2),
                "rpm": es(r["rpm"][i], 0),
                "theta": es(r["theta"][i], 1),
                "omega": es(r["omega"][i], 1),
                "v": es(r["v"][i], sig(r["v"][i])) if r["v"][i] else "0",
                "desv": "—" if i == 0 else es(100 * r["desv"][i], 1),
            }
        )
    f["filas"] = filas
    f["alfa_int"] = [es(a, 1) for a in r["alfa_int"]]
    return f


# --------------------------------------------------------------------------- #
# Gráficas
# --------------------------------------------------------------------------- #
def estilo():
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


coma = FuncFormatter(lambda x, _: es(x, 1 if x % 1 else 0))


def fig_omega(r, curva):
    tc, _, wc = curva
    fig, ax = plt.subplots(figsize=(7.0, 3.9))
    t, w = r["t"], r["omega"]

    # Área bajo la curva = desplazamiento angular θ
    ax.fill_between(tc, wc, color=COLOR["theta"], alpha=0.10, lw=0, zorder=1)
    ax.text(
        3.9,
        52,
        f"Área bajo ω–t = Δθ ≈ {es(r['area'], 0)} rad\n"
        f"(dato directo: {es(r['theta_total'], 0)} rad)",
        color=COLOR["theta"],
        fontsize=8.5,
        ha="center",
        fontweight=600,
    )

    # Banda de aceptación ±5 % alrededor del modelo de α constante
    tm = [x / 100 for x in range(0, 221)]
    wm = [r["alfa1"] * x for x in tm]
    ax.fill_between(
        tm,
        [y / (1 + UMBRAL) for y in wm],
        [y / (1 - UMBRAL) for y in wm],
        color=COLOR["alpha"],
        alpha=0.13,
        lw=0,
        zorder=2,
    )
    ax.plot(tm, wm, color=COLOR["alpha"], lw=2, ls=(0, (5, 3)), zorder=3)

    # Curva del simulador y puntos del registro
    ax.plot(tc, wc, color=COLOR["omega"], lw=1.4, alpha=0.55, zorder=4)
    ax.plot(
        t,
        w,
        "o",
        ms=6.5,
        color=COLOR["omega"],
        mec="white",
        mew=1.6,
        zorder=5,
    )

    # Régimen y límite de validez
    ax.axhline(r["omega_reg"], color=COLOR["tinta2"], lw=0.9, ls=":", zorder=2)
    ax.text(
        6.0,
        r["omega_reg"] + 3,
        f"régimen ≈ {es(r['omega_reg'], 1)} rad/s",
        ha="right",
        fontsize=8,
        color=COLOR["tinta2"],
    )
    ax.axvline(r["t_lim"], color=COLOR["tinta"], lw=0.9, ls="--", zorder=2)
    ax.annotate(
        f"límite de validez\nt ≈ {es(r['t_lim'], 2)} s (desvío 5 %)",
        xy=(r["t_lim"], r["omega_lim"]),
        xytext=(1.25, 18),
        fontsize=8,
        color=COLOR["tinta"],
        arrowprops={"arrowstyle": "-|>", "color": COLOR["tinta"], "lw": 0.8},
    )
    ax.annotate(
        f"Modelo α constante\nω = α₁t,  α₁ = {es(r['alfa1'], 1)} rad/s²",
        xy=(1.75, r["alfa1"] * 1.75),
        xytext=(0.15, 112),
        fontsize=8.5,
        color="#b24a12",
        fontweight=600,
        arrowprops={"arrowstyle": "-|>", "color": COLOR["alpha"], "lw": 0.9},
    )
    ax.annotate(
        "Registro (simulación)\nω = πn/30",
        xy=(t[5], w[5]),
        xytext=(2.85, 84),
        fontsize=8.5,
        color="#1b5fb0",
        fontweight=600,
        arrowprops={"arrowstyle": "-|>", "color": COLOR["omega"], "lw": 0.9},
    )
    ax.annotate(
        f"95 % del régimen\nt ≈ {es(r['t95'], 2)} s",
        xy=(r["t95"], 0.95 * r["omega_reg"]),
        xytext=(4.45, 92),
        fontsize=8,
        color=COLOR["tinta"],
        arrowprops={"arrowstyle": "-|>", "color": COLOR["tinta"], "lw": 0.8},
    )

    ax.set_xlim(0, 6.15)
    ax.set_ylim(0, 140)
    ax.xaxis.set_major_locator(MultipleLocator(1))
    ax.xaxis.set_minor_locator(MultipleLocator(0.5))
    ax.yaxis.set_major_locator(MultipleLocator(20))
    ax.xaxis.set_major_formatter(coma)
    ax.set_xlabel("Tiempo, t (s)")
    ax.set_ylabel("Velocidad angular, ω (rad/s)")
    fig.tight_layout(pad=0.4)
    fig.savefig(FIGURAS / "fig_omega_t.svg", transparent=True)
    plt.close(fig)


def fig_alfa(r):
    fig, ax = plt.subplots(figsize=(3.45, 2.75))
    tm, a = r["t_medio"], r["alfa_int"]
    ax.bar(tm, a, width=0.4, color=COLOR["alpha"], zorder=3)
    ax.axhline(r["alfa1"], color=COLOR["tinta"], lw=0.9, ls=(0, (4, 3)), zorder=4)
    ax.text(
        5.9,
        r["alfa1"] + 2.5,
        "si α fuera constante",
        ha="right",
        fontsize=7.5,
        color=COLOR["tinta"],
    )
    for i in (0, 3, 11):
        ax.text(
            tm[i],
            a[i] + 1.8,
            es(a[i], 1),
            ha="center",
            fontsize=7.5,
            color=COLOR["tinta"],
            fontweight=600,
        )
    ax.set_xlim(0, 6.1)
    ax.set_ylim(0, 75)
    ax.xaxis.set_major_locator(MultipleLocator(1))
    ax.yaxis.set_major_locator(MultipleLocator(20))
    ax.set_xlabel("Tiempo (punto medio del intervalo), t (s)")
    ax.set_ylabel("ᾱ = Δω/Δt (rad/s²)")
    ax.grid(axis="x", visible=False)
    fig.tight_layout(pad=0.4)
    fig.savefig(FIGURAS / "fig_alfa_t.svg", transparent=True)
    plt.close(fig)


def fig_theta(r, curva):
    tc, thc, _ = curva
    fig, ax = plt.subplots(figsize=(3.45, 2.75))
    tm = [x / 100 for x in range(0, 351)]
    ax.plot(
        tm,
        [0.5 * r["alfa1"] * x**2 for x in tm],
        color=COLOR["alpha"],
        lw=2,
        ls=(0, (5, 3)),
        zorder=3,
    )
    ax.plot(tc, thc, color=COLOR["theta"], lw=1.3, alpha=0.55, zorder=4)
    ax.plot(r["t"], r["theta"], "o", ms=5.5, color=COLOR["theta"], mec="white", mew=1.4)
    ax.text(
        1.85, 330, "θ = ½α₁t²", color="#b24a12", fontsize=8, fontweight=600, ha="right"
    )
    ax.text(3.6, 205, "θ = 2πN", color=COLOR["theta"], fontsize=8, fontweight=600)
    ax.set_xlim(0, 6.1)
    ax.set_ylim(0, 620)
    ax.xaxis.set_major_locator(MultipleLocator(1))
    ax.yaxis.set_major_locator(MultipleLocator(100))
    ax.set_xlabel("Tiempo, t (s)")
    ax.set_ylabel("Posición angular, θ (rad)")
    fig.tight_layout(pad=0.4)
    fig.savefig(FIGURAS / "fig_theta_t.svg", transparent=True)
    plt.close(fig)


def main() -> None:
    FIGURAS.mkdir(exist_ok=True)
    r = analizar()
    curva = leer_curva()
    estilo()
    fig_omega(r, curva)
    fig_alfa(r)
    fig_theta(r, curva)
    salida = {"num": r, "txt": textos(r)}
    with open(DATOS / "resultados.json", "w") as f:
        json.dump(salida, f, ensure_ascii=False, indent=1)
    for clave in (
        "alfa1",
        "t_lim",
        "omega_lim",
        "t_mod_reg",
        "t95",
        "area",
        "dif_area",
        "theta_total",
        "s_total",
        "v_reg",
        "v_reg_kmh",
        "at0",
        "ac_reg",
        "ac_reg_g",
        "desv_1s",
        "desv_2s",
        "subestima_t",
        "theta_mod_2s",
        "theta_2s",
        "alfa_media_total",
        "alfa_final",
    ):
        print(f"{clave:>18} = {salida['txt'][clave]}")
    print("α por intervalo:", salida["txt"]["alfa_int"])


if __name__ == "__main__":
    main()
