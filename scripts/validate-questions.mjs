import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const RAW_PATH = path.join(ROOT, 'scripts', 'raw_questions.json');
const DATA_DIR = path.join(ROOT, 'src', 'data', 'questions');

const EXPECTED_COUNTS = {
  jose: 43,
  moises: 53,
  josue: 42,
  elias: 39,
  eliseo: 39,
  jeremias: 47,
};

const CHARACTER_IDS = Object.keys(EXPECTED_COUNTS);
const MAX_LENGTH_RATIO = 2.8;

function normalizeCompare(str) {
  return String(str ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[.。!¡?¿"'«»()]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function main() {
  const errors = [];
  const warnings = [];

  if (!fs.existsSync(RAW_PATH)) {
    console.error(`ERROR: Falta ${RAW_PATH}. Ejecuta primero scripts/extract_pdf.py`);
    process.exit(1);
  }

  const rawList = JSON.parse(fs.readFileSync(RAW_PATH, 'utf8'));
  const rawById = new Map(rawList.map((q) => [q.id, q]));

  const seenIds = new Set();
  const counts = {};
  let total = 0;

  for (const charId of CHARACTER_IDS) {
    const filePath = path.join(DATA_DIR, `${charId}.json`);
    if (!fs.existsSync(filePath)) {
      errors.push(`Falta archivo de datos: src/data/questions/${charId}.json`);
      continue;
    }

    let items;
    try {
      items = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (err) {
      errors.push(`JSON inválido en ${charId}.json: ${err.message}`);
      continue;
    }

    if (!Array.isArray(items)) {
      errors.push(`${charId}.json debe ser un arreglo JSON.`);
      continue;
    }

    counts[charId] = items.length;
    total += items.length;

    const expected = EXPECTED_COUNTS[charId];
    if (items.length !== expected) {
      errors.push(`Conteo incorrecto en ${charId}: esperadas ${expected}, encontradas ${items.length}.`);
    }

    items.forEach((q, idx) => {
      const expectedOrder = idx + 1;
      const expectedId = `${charId}-${String(expectedOrder).padStart(2, '0')}`;
      const label = q?.id || `${charId}[${idx}]`;

      if (!q || typeof q !== 'object') {
        errors.push(`${label}: registro no es un objeto válido.`);
        return;
      }

      if (q.id !== expectedId) {
        errors.push(`${label}: ID esperado '${expectedId}', recibido '${q.id}'.`);
      }
      if (seenIds.has(q.id)) {
        errors.push(`${label}: ID duplicado.`);
      }
      seenIds.add(q.id);

      if (q.characterId !== charId) {
        errors.push(`${label}: characterId '${q.characterId}' no coincide con '${charId}'.`);
      }
      if (q.order !== expectedOrder) {
        errors.push(`${label}: order esperado ${expectedOrder}, recibido ${q.order}.`);
      }

      for (const field of ['question', 'officialAnswer', 'bibleHint', 'correctOption']) {
        if (typeof q[field] !== 'string' || q[field].trim().length === 0) {
          errors.push(`${label}: campo obligatorio '${field}' vacío o inválido.`);
        }
      }

      // Citation rule: null ONLY in jeremias-46
      if (q.id === 'jeremias-46') {
        if (q.citation !== null) {
          errors.push(`${label}: citation debe ser null (Jeremías #46 no tiene cita entre paréntesis en el PDF).`);
        }
      } else if (typeof q.citation !== 'string' || q.citation.trim().length === 0) {
        errors.push(`${label}: citation no puede ser null/vacía fuera de jeremias-46.`);
      }

      // Distractors validation
      if (!Array.isArray(q.distractors) || q.distractors.length !== 3) {
        errors.push(`${label}: debe tener exactamente 3 distractores.`);
      } else {
        const optionNorms = new Set();
        const correctNorm = normalizeCompare(q.correctOption);
        optionNorms.add(correctNorm);

        q.distractors.forEach((d, di) => {
          if (typeof d !== 'string' || d.trim().length === 0) {
            errors.push(`${label}: distractor #${di + 1} vacío.`);
            return;
          }
          const dNorm = normalizeCompare(d);
          if (optionNorms.has(dNorm)) {
            errors.push(`${label}: distractor #${di + 1} duplicado o igual a la respuesta correcta ('${d}').`);
          }
          optionNorms.add(dNorm);
        });

        // Balance de longitud entre las 4 opciones
        const lengths = [q.correctOption, ...q.distractors]
          .filter((s) => typeof s === 'string')
          .map((s) => s.trim().length);
        if (lengths.length === 4) {
          const minLen = Math.max(1, Math.min(...lengths));
          const maxLen = Math.max(...lengths);
          const ratio = maxLen / minLen;
          if (ratio > MAX_LENGTH_RATIO) {
            errors.push(
              `${label}: desbalance de longitud ${ratio.toFixed(2)}x (min=${minLen}, max=${maxLen}, límite=${MAX_LENGTH_RATIO}x).`,
            );
          } else if (ratio > 2.3) {
            warnings.push(
              `${label}: longitud algo desigual ${ratio.toFixed(2)}x (min=${minLen}, max=${maxLen}).`,
            );
          }
        }
      }

      // Paridad textual exacta frente a la extracción cruda del PDF
      const raw = rawById.get(q.id);
      if (!raw) {
        errors.push(`${label}: no existe en scripts/raw_questions.json.`);
      } else {
        if (q.question !== raw.question) {
          errors.push(`${label}: 'question' difiere de la extracción cruda del PDF.`);
        }
        if (q.officialAnswer !== raw.officialAnswer) {
          errors.push(`${label}: 'officialAnswer' difiere de la extracción cruda del PDF.`);
        }
        if (q.citation !== raw.citation) {
          errors.push(`${label}: 'citation' difiere de la extracción cruda del PDF (${JSON.stringify(q.citation)} vs ${JSON.stringify(raw.citation)}).`);
        }
      }
    });
  }

  if (total !== 263) {
    errors.push(`Total incorrecto: esperadas 263 preguntas, encontradas ${total}.`);
  }

  console.log('=== Resumen de validación GEC Trivia ===');
  for (const charId of CHARACTER_IDS) {
    console.log(`  - ${charId.padEnd(9)}: ${counts[charId] ?? 0} / ${EXPECTED_COUNTS[charId]}`);
  }
  console.log(`  - TOTAL    : ${total} / 263`);
  console.log(`  - Errores  : ${errors.length}`);
  console.log(`  - Avisos   : ${warnings.length}`);

  if (warnings.length > 0) {
    console.log('\nAvisos de longitud (>2.3x, <=2.8x):');
    warnings.slice(0, 20).forEach((w) => console.log(`  ! ${w}`));
    if (warnings.length > 20) {
      console.log(`  ... y ${warnings.length - 20} aviso(s) más.`);
    }
  }

  if (errors.length > 0) {
    console.error('\nERRORES ENCONTRADOS:');
    errors.forEach((e) => console.error(`  ✗ ${e}`));
    process.exit(1);
  }

  console.log('\nOK: Todas las 263 preguntas y 789 distractores son válidos.');
}

main();
