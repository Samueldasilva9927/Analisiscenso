# -*- coding: utf-8 -*-
"""
Genera datos.js para el tablero web del Censo 2022.

Lee la planilla original del escritorio y vuelca todas las hojas en un único
objeto JavaScript (window.CENSO) para que la página sea 100% estática y se
pueda publicar en GitHub Pages.

Uso:  python generar_datos.py
"""
import json
import math
from pathlib import Path

import pandas as pd

ORIGEN = Path(__file__).with_name("datos_censo_2022.xlsx")
if not ORIGEN.exists():
    ORIGEN = Path.home() / "Desktop" / "datos_censo_2022.xlsx"
DESTINO = Path(__file__).with_name("datos.js")


def hoja(nombre, skip, columnas):
    """Lee una hoja salteando las filas de título/nota y renombra columnas."""
    df = pd.read_excel(ORIGEN, sheet_name=nombre, skiprows=skip, engine="openpyxl")
    df = df.iloc[:, : len(columnas)]
    df.columns = columnas
    df = df.dropna(how="all")
    return df


def num(valor, dec=1):
    """Convierte a número limpio (None si la celda está vacía)."""
    if valor is None or (isinstance(valor, float) and math.isnan(valor)):
        return None
    return round(float(valor), dec)


# ---------------------------------------------------------------- 1 Totales
tot = hoja("1 Totales", 5, ["indicador", "argentina", "catamarca"])
indicadores = []
for _, r in tot.iterrows():
    indicadores.append({
        "indicador": str(r["indicador"]).strip(),
        "argentina": num(r["argentina"], 1),
        "catamarca": num(r["catamarca"], 1),
    })

# ------------------------------------------------------------- 2 Provincias
prov = hoja("2 Provincias", 5, [
    "provincia", "p2010", "p2022", "crecimiento", "mujeres", "varones",
    "superficie", "densidad",
])
provincias = [{
    "provincia": str(r["provincia"]).strip(),
    "p2010": int(r["p2010"]),
    "p2022": int(r["p2022"]),
    "crecimiento": num(r["crecimiento"]),
    "mujeres": int(r["mujeres"]),
    "varones": int(r["varones"]),
    "superficie": num(r["superficie"]),
    "densidad": num(r["densidad"]),
} for _, r in prov.iterrows()]

# ----------------------------------------------------------------- 3 Cocina
coc = hoja("3 Cocina", 4, [
    "provincia", "electricidad", "gasRed", "gasTubo", "gasGarrafa", "lena",
    "otro", "total",
])
cocina = [{
    "provincia": str(r["provincia"]).strip(),
    "electricidad": int(r["electricidad"]),
    "gasRed": int(r["gasRed"]),
    "gasTubo": int(r["gasTubo"]),
    "gasGarrafa": int(r["gasGarrafa"]),
    "lena": int(r["lena"]),
    "otro": int(r["otro"]),
    "total": int(r["total"]),
} for _, r in coc.iterrows()]

# -------------------------------------------------------------- 4 Servicios
serv = hoja("4 Servicios", 5, [
    "provincia", "agua", "cloaca", "gasRed", "internet", "computadora",
])
servicios = [{
    "provincia": str(r["provincia"]).strip(),
    "agua": num(r["agua"]),
    "cloaca": num(r["cloaca"]),
    "gasRed": num(r["gasRed"]),
    "internet": num(r["internet"]),
    "computadora": num(r["computadora"]),
} for _, r in serv.iterrows()]

# ------------------------------------------------------ 5 Catamarca vs país
cmp = hoja("5 Catamarca vs pais", 4, ["indicador", "argentina", "catamarca"])
comparacion = [{
    "indicador": str(r["indicador"]).strip(),
    "argentina": num(r["argentina"]),
    "catamarca": num(r["catamarca"]),
} for _, r in cmp.iterrows()]

# --------------------------------------------------- 6 Densidad e internet
dens = hoja("6 Densidad e internet", 5, ["provincia", "densidad", "internet"])
densidad_internet = [{
    "provincia": str(r["provincia"]).strip(),
    "densidad": num(r["densidad"]),
    "internet": num(r["internet"]),
} for _, r in dens.iterrows()]

# ------------------------------------------------------- 7 Censos históricos
cen = hoja("7 Censos 1869-2022", 4, ["anio", "poblacion"])
censos = [{
    "anio": int(r["anio"]),
    "poblacion": int(r["poblacion"]),
} for _, r in cen.iterrows()]

# ---------------------------------------------------------- 8 Mayores de 65
may = hoja("8 Mayores de 65", 4, ["anio", "argentina", "catamarca"])
mayores65 = [{
    "anio": int(r["anio"]),
    "argentina": num(r["argentina"]),
    "catamarca": num(r["catamarca"]),
} for _, r in may.iterrows()]

# ----------------------------------------------------------- 9 Salud y sexo
sal = hoja("9 Salud y sexo", 5, ["categoria", "argentina", "catamarca"])
salud_filas = [{
    "categoria": str(r["categoria"]).strip(),
    "argentina": int(r["argentina"]),
    "catamarca": int(r["catamarca"]),
} for _, r in sal.iterrows()]


def grupo(prefijo):
    return [f for f in salud_filas if f["categoria"].lower().startswith(prefijo)]


salud = {
    "cobertura": [{
        "nombre": f["categoria"].split(":")[1].strip().capitalize(),
        "argentina": f["argentina"],
        "catamarca": f["catamarca"],
    } for f in grupo("cobertura")],
    "sexo": [{
        "nombre": f["categoria"].split(":")[1].strip().capitalize(),
        "argentina": f["argentina"],
        "catamarca": f["catamarca"],
    } for f in grupo("sexo")],
}

# -------------------------------------------------------------- 10 Educación
edu = hoja("10 Educacion", 5, ["etapa", "personas"])
educacion = [{
    "etapa": str(r["etapa"]).strip(),
    "personas": int(r["personas"]),
} for _, r in edu.iterrows()]

# ---------------------------------------------------------- 11 Nivel educativo
niv = hoja("11 Nivel educativo", 4, ["nivel", "total", "incompleto", "completo"])
nivel_educativo = [{
    "nivel": str(r["nivel"]).strip(),
    "total": int(r["total"]),
    "incompleto": int(r["incompleto"]) if pd.notna(r["incompleto"]) else 0,
    "completo": int(r["completo"]) if pd.notna(r["completo"]) else 0,
} for _, r in niv.iterrows()]

# ----------------------------------------------------------------- 12 Edades
eda = hoja("12 Edades", 4, ["edad", "mujeres", "varones"])
edades = [{
    "edad": str(r["edad"]).strip(),
    "mujeres": int(r["mujeres"]),
    "varones": int(r["varones"]),
} for _, r in eda.iterrows()]

# ------------------------------------------------------ 13 Deptos Catamarca
dep = hoja("13 Deptos Catamarca", 4, [
    "departamento", "p2010", "p2022", "varAbs", "varPct",
])
departamentos = [{
    "departamento": str(r["departamento"]).strip(),
    "p2010": int(r["p2010"]),
    "p2022": int(r["p2022"]),
    "varAbs": int(r["varAbs"]),
    "varPct": num(r["varPct"]),
} for _, r in dep.iterrows()]

datos = {
    "meta": {
        "titulo": "Censo 2022 · Argentina en datos",
        "fuente": "INDEC, Censo Nacional de Población, Hogares y Viviendas 2022. Resultados definitivos.",
        "urlFuente": "https://censo.gob.ar/index.php/datos_definitivos/",
        "actualizado": "2026-12-04",
    },
    "indicadores": indicadores,
    "provincias": provincias,
    "cocina": cocina,
    "servicios": servicios,
    "comparacion": comparacion,
    "densidadInternet": densidad_internet,
    "censos": censos,
    "mayores65": mayores65,
    "salud": salud,
    "educacion": educacion,
    "nivelEducativo": nivel_educativo,
    "edades": edades,
    "departamentos": departamentos,
}

js = ("// Generado por generar_datos.py a partir de datos_censo_2022.xlsx\n"
      "// No editar a mano: volver a ejecutar el script.\n"
      "window.CENSO = " + json.dumps(datos, ensure_ascii=False, indent=2) + ";\n")
DESTINO.write_text(js, encoding="utf-8")

print("OK ->", DESTINO)
for clave, valor in datos.items():
    if isinstance(valor, list):
        print(f"  {clave:18s} {len(valor):>3d} registros")
    elif isinstance(valor, dict) and clave != "meta":
        print(f"  {clave:18s} " + ", ".join(f"{k}={len(v)}" for k, v in valor.items()))
