"""Simulador del arranque de un ventilador de pedestal (Actividad 10, Física General).

Autor: Alex Gómez (con asistencia de IA: Claude, Anthropic).

Modelo dinámico usado SOLO para generar los datos (el informe los analiza con
cinemática rotacional):

    I * dω/dt = τ_m - k * ω²

    I   : momento de inercia del rotor con aspas       [kg·m²]
    τ_m : par motor, supuesto constante en el arranque [N·m]
    k   : coeficiente de arrastre aerodinámico         [N·m·s²]

Se integra con Runge-Kutta de 4.º orden (paso de 1 ms) y se exporta un
registro cada 0,5 s con la resolución de los instrumentos simulados:
contador de vueltas (0,01 vuelta) y tacómetro (1 rpm).

Uso:
    python simulador_ventilador.py
"""

from __future__ import annotations

import csv
import math
from pathlib import Path

# --- Parámetros del sistema (valores representativos asumidos) -------------
INERCIA = 4.00e-3  # kg·m²
PAR_MOTOR = 0.250  # N·m
K_ARRASTRE = 1.60e-5  # N·m·s²
RADIO_PUNTA = 0.200  # m (ventilador de 40 cm de diámetro)

# --- Parámetros numéricos ----------------------------------------------------
PASO = 1.0e-3  # s
DURACION = 6.0  # s
PERIODO_REGISTRO = 0.5  # s
PERIODO_DENSO = 0.01  # s

CARPETA_DATOS = Path(__file__).resolve().parent.parent / "datos"


def aceleracion_angular(omega: float) -> float:
    """Devuelve α = (τ_m − kω²) / I en rad/s²."""
    return (PAR_MOTOR - K_ARRASTRE * omega**2) / INERCIA


def paso_rk4(theta: float, omega: float, h: float) -> tuple[float, float]:
    """Avanza (θ, ω) un paso h con Runge-Kutta de 4.º orden."""
    k1_t, k1_w = omega, aceleracion_angular(omega)
    k2_t, k2_w = omega + 0.5 * h * k1_w, aceleracion_angular(omega + 0.5 * h * k1_w)
    k3_t, k3_w = omega + 0.5 * h * k2_w, aceleracion_angular(omega + 0.5 * h * k2_w)
    k4_t, k4_w = omega + h * k3_w, aceleracion_angular(omega + h * k3_w)
    theta += h / 6.0 * (k1_t + 2 * k2_t + 2 * k3_t + k4_t)
    omega += h / 6.0 * (k1_w + 2 * k2_w + 2 * k3_w + k4_w)
    return theta, omega


def simular() -> list[tuple[float, float, float, float]]:
    """Integra desde el reposo y devuelve filas (t, θ, ω, α)."""
    n_pasos = round(DURACION / PASO)
    theta, omega = 0.0, 0.0
    filas = [(0.0, theta, omega, aceleracion_angular(omega))]
    for i in range(1, n_pasos + 1):
        theta, omega = paso_rk4(theta, omega, PASO)
        filas.append((i * PASO, theta, omega, aceleracion_angular(omega)))
    return filas


def submuestrear(filas, periodo: float):
    """Conserva las filas cuyo tiempo es múltiplo del periodo indicado."""
    cada = round(periodo / PASO)
    return [fila for i, fila in enumerate(filas) if i % cada == 0]


def exportar(filas) -> None:
    CARPETA_DATOS.mkdir(parents=True, exist_ok=True)

    # Registro "instrumental": lo que se analiza en el informe.
    with open(CARPETA_DATOS / "registro_arranque.csv", "w", newline="") as f:
        escritor = csv.writer(f)
        escritor.writerow(["t_s", "vueltas", "rpm"])
        for t, theta, omega, _ in submuestrear(filas, PERIODO_REGISTRO):
            vueltas = round(theta / (2 * math.pi), 2)
            rpm = round(omega * 60 / (2 * math.pi))
            escritor.writerow([f"{t:.1f}", f"{vueltas:.2f}", rpm])

    # Curva densa del simulador: solo para dibujar curvas suaves y animaciones.
    with open(CARPETA_DATOS / "curva_simulador.csv", "w", newline="") as f:
        escritor = csv.writer(f)
        escritor.writerow(["t_s", "theta_rad", "omega_rad_s", "alpha_rad_s2"])
        for t, theta, omega, alpha in submuestrear(filas, PERIODO_DENSO):
            fila = [f"{t:.2f}", f"{theta:.6f}", f"{omega:.6f}", f"{alpha:.6f}"]
            escritor.writerow(fila)


def main() -> None:
    filas = simular()
    exportar(filas)
    omega_f = math.sqrt(PAR_MOTOR / K_ARRASTRE)
    print(f"α0 = τ_m/I = {PAR_MOTOR / INERCIA:.2f} rad/s²")
    print(f"ω_f = √(τ_m/k) = {omega_f:.2f} rad/s = {omega_f * 30 / math.pi:.1f} rpm")
    print(f"τ = I/√(τ_m·k) = {INERCIA / math.sqrt(PAR_MOTOR * K_ARRASTRE):.3f} s")
    print(f"Registro exportado en {CARPETA_DATOS}")


if __name__ == "__main__":
    main()
