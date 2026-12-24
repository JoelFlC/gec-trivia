#!/usr/bin/env python3
"""
Extractor fiel de las 263 preguntas desde `CUESTIONARIO BÍBLICO_5_PERSONAJES.pdf`.
Maneja todos los casos borde detectados en el documento:
- Encabezado ausente `3. JOSUÉ` en página 10 (usa `Lectura bíblica:` como delimitador).
- Lista numerada `1.`–`10.` dentro de Moisés #18 (solo inicia pregunta con `^N\\.\\s*¿`).
- Pregunta sin cita entre paréntesis en Jeremías #46 (`citation: null`).
- Saltos de página entre enunciado y `Respuesta:`.
- Cortes de línea con guion en citas bíblicas (`37:12-\\n14` -> `37:12-14`) sin romper
  nombres compuestos (`Zafnat-panea`, `Ebed-melec`, `Abel-mehola`, `Bet-el`, etc.).
"""
from pathlib import Path
import json
import re
import subprocess
import sys

ROOT = Path("/home/joel/Documentos/waza")
PDF_PATH = ROOT / "CUESTIONARIO BÍBLICO_5_PERSONAJES.pdf"
OUT_PATH = ROOT / "scripts" / "raw_questions.json"

CHARACTER_ORDER = ["jose", "moises", "josue", "elias", "eliseo", "jeremias"]
EXPECTED_COUNTS = {
    "jose": 43,
    "moises": 53,
    "josue": 42,
    "elias": 39,
    "eliseo": 39,
    "jeremias": 47,
}

# Remove form feeds and normalize line endings
SECTION_HEADER_RE = re.compile(r"^\s*\d+\.\s+[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ,\s]+$")
QUESTION_START_RE = re.compile(r"^(\d+)\.\s*(¿.*)$")
NUMBERED_ITEM_RE = re.compile(r"^(\d+)\.\s+(.*)$")
ANSWER_START_RE = re.compile(r"^Respuesta:\s*(.*)$")
CITATION_TAIL_RE = re.compile(r"\(([^()]+)\)\s*\.?\s*$")


def join_wrapped_lines(lines: list[str]) -> str:
    """Une líneas envueltas de un párrafo preservando guiones de citas y nombres compuestos."""
    text = ""
    for raw in lines:
        line = raw.strip()
        if not line:
            continue
        if not text:
            text = line
        elif text.endswith("-") or text.endswith("–"):
            # Unir directamente guiones partidos al final de línea (ej. 37:12-\n14)
            text = text + line
        else:
            text = text + " " + line
    # Normalizar espacios dobles
    return re.sub(r"\s+", " ", text).strip()


def split_answer_and_citation(answer_text: str, char_id: str, order: int) -> tuple[str, str | None]:
    # Buscar última cita entre paréntesis al final de la respuesta
    m = CITATION_TAIL_RE.search(answer_text)
    if m:
        candidate = m.group(1).strip()
        # Evitar falsos positivos: toda cita bíblica contiene un dígito o libro conocido
        if re.search(r"\d", candidate):
            clean_ans = answer_text[: m.start()].rstrip()
            # Si era una lista multilínea, quitar salto sobrante antes de la cita
            clean_ans = clean_ans.rstrip("\n ").strip()
            return clean_ans, candidate
    if char_id == "jeremias" and order == 46:
        return answer_text.strip(), None
    return answer_text.strip(), None


def parse_pdf_text(raw_text: str) -> list[dict]:
    # Limpiar saltos de página (\f) y CR
    cleaned = raw_text.replace("\r\n", "\n").replace("\r", "\n").replace("\f", "\n")
    lines = cleaned.split("\n")

    # Dividir en bloques usando `Lectura bíblica:` como delimitador infalible (6 secciones)
    section_starts: list[int] = []
    for idx, line in enumerate(lines):
        if line.strip().startswith("Lectura bíblica:"):
            section_starts.append(idx)

    if len(section_starts) != 6:
        raise RuntimeError(
            f"Se esperaban 6 líneas 'Lectura bíblica:', pero se encontraron {len(section_starts)}."
        )

    all_questions: list[dict] = []

    for s_idx, char_id in enumerate(CHARACTER_ORDER):
        start_line = section_starts[s_idx] + 1
        end_line = section_starts[s_idx + 1] if s_idx + 1 < 6 else len(lines)
        section_lines = lines[start_line:end_line]

        # Quitar posible encabezado en mayúsculas al final del bloque (ej. `2. MOISÉS` antes de `Lectura bíblica:`)
        while section_lines and (
            not section_lines[-1].strip()
            or SECTION_HEADER_RE.match(section_lines[-1].strip())
        ):
            section_lines.pop()

        current_order: int | None = None
        q_lines: list[str] = []
        a_lines: list[str] = []
        in_answer = False
        char_questions: list[dict] = []

        def flush() -> None:
            nonlocal current_order, q_lines, a_lines, in_answer
            if current_order is None:
                return
            question_str = join_wrapped_lines(q_lines)

            # Detectar si la respuesta es multilínea numerada (caso Moisés #18)
            non_empty_a = [ln.strip() for ln in a_lines if ln.strip()]
            is_numbered_list = (
                sum(1 for ln in non_empty_a if NUMBERED_ITEM_RE.match(ln)) >= 3
            )

            if is_numbered_list:
                items: list[str] = []
                tail_citation_lines: list[str] = []
                for ln in non_empty_a:
                    if NUMBERED_ITEM_RE.match(ln):
                        items.append(ln)
                    elif CITATION_TAIL_RE.match(ln) or re.match(r"^\([^)]+\)\.?$", ln):
                        tail_citation_lines.append(ln)
                    elif items and not tail_citation_lines:
                        items[-1] = items[-1] + " " + ln
                    else:
                        tail_citation_lines.append(ln)
                body = "\n".join(items)
                citation_str: str | None = None
                if tail_citation_lines:
                    joined_tail = " ".join(tail_citation_lines)
                    m = CITATION_TAIL_RE.search(joined_tail)
                    if m:
                        citation_str = m.group(1).strip()
                official_ans = body
            else:
                ans_joined = join_wrapped_lines(non_empty_a)
                official_ans, citation_str = split_answer_and_citation(
                    ans_joined, char_id, current_order
                )

            q_id = f"{char_id}-{current_order:02d}"
            char_questions.append(
                {
                    "id": q_id,
                    "characterId": char_id,
                    "order": current_order,
                    "question": question_str,
                    "officialAnswer": official_ans,
                    "citation": citation_str,
                }
            )
            current_order = None
            q_lines = []
            a_lines = []
            in_answer = False

        for raw in section_lines:
            stripped = raw.strip()
            if not stripped:
                continue

            q_match = QUESTION_START_RE.match(stripped)
            if q_match:
                flush()
                current_order = int(q_match.group(1))
                q_lines = [q_match.group(2)]
                a_lines = []
                in_answer = False
                continue

            if current_order is None:
                continue

            a_match = ANSWER_START_RE.match(stripped)
            if a_match and not in_answer:
                in_answer = True
                rest = a_match.group(1).strip()
                if rest:
                    a_lines.append(rest)
                continue

            if in_answer:
                a_lines.append(stripped)
            else:
                q_lines.append(stripped)

        flush()

        # Validar conteo y orden estricto por personaje
        expected = EXPECTED_COUNTS[char_id]
        if len(char_questions) != expected:
            raise RuntimeError(
                f"Personaje '{char_id}': esperadas {expected} preguntas, extraídas {len(char_questions)}."
            )
        for idx, item in enumerate(char_questions, start=1):
            if item["order"] != idx:
                raise RuntimeError(
                    f"Personaje '{char_id}': orden roto en posición {idx} (encontrado {item['order']})."
                )
            if not item["question"] or not item["officialAnswer"]:
                raise RuntimeError(f"Pregunta vacía detectada en {item['id']}.")
            if item["id"] == "jeremias-46":
                if item["citation"] is not None:
                    raise RuntimeError("jeremias-46 debería tener citation=null.")
            elif not item["citation"]:
                raise RuntimeError(f"Falta citation en {item['id']}: {item['officialAnswer']!r}")

        all_questions.extend(char_questions)

    return all_questions


def main() -> None:
    if not PDF_PATH.exists():
        print(f"ERROR: No se encuentra {PDF_PATH}", file=sys.stderr)
        sys.exit(1)

    res = subprocess.run(
        ["pdftotext", "-layout", "-enc", "UTF-8", str(PDF_PATH), "-"],
        check=True,
        capture_output=True,
        text=True,
    )
    questions = parse_pdf_text(res.stdout)
    OUT_PATH.write_text(
        json.dumps(questions, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    by_char = {c: sum(1 for q in questions if q["characterId"] == c) for c in CHARACTER_ORDER}
    print(f"OK {OUT_PATH.relative_to(ROOT)} — Total: {len(questions)} preguntas")
    for c, count in by_char.items():
        print(f"  - {c}: {count}")

    # Spot-check edge cases
    for target_id in ("jose-05", "jose-25", "moises-18", "josue-01", "josue-03", "elias-33", "jeremias-45", "jeremias-46"):
        found = next(q for q in questions if q["id"] == target_id)
        print(f"\n[{found['id']}] citation={found['citation']!r}")
        print(f"  Q: {found['question']}")
        preview = found['officialAnswer'].replace('\n', ' | ')
        print(f"  A: {preview[:160]}{'...' if len(preview) > 160 else ''}")


if __name__ == "__main__":
    main()
