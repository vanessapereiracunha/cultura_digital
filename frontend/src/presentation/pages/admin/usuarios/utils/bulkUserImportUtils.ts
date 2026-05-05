import { Profile } from "../../../../../domain/enums/profile";
import type { CreateUserDTO } from "../../../../../application/ports/userPort";

interface MunicipalityLookup {
  id: string;
  name: string;
  state: string;
}

export interface CsvImportFailure {
  line: number;
  name: string;
  email: string;
  reason: string;
}

export interface CsvImportParseResult {
  rows: CreateUserDTO[];
  failed: CsvImportFailure[];
}

const TEMPLATE_HEADERS = ["nome", "email", "telefone", "endereco", "municipio", "uf", "disciplinas"];

function parseCsvLine(line: string, delimiter: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === "\"") {
      if (inQuotes && nextChar === "\"") {
        current += "\"";
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === delimiter && !inQuotes) {
      values.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  values.push(current.trim());
  return values;
}

function detectDelimiter(headerLine: string): string {
  const commaCount = (headerLine.match(/,/g) || []).length;
  const semicolonCount = (headerLine.match(/;/g) || []).length;
  return semicolonCount > commaCount ? ";" : ",";
}

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase();
}

export function createTemplateCsv(): string {
  const header = TEMPLATE_HEADERS.join(",");
  const example = "Maria Silva,maria@exemplo.com,(11) 90000-0000,Rua A,Centro,SP,Matemática|Ciências";
  return `${header}\n${example}`;
}

export function getTemplateHeaders(): string[] {
  return TEMPLATE_HEADERS;
}

export function normalizeMunicipalityMap(municipalities: MunicipalityLookup[]) {
  return municipalities.map((m) => ({
    id: m.id,
    name: m.name.toLowerCase(),
    state: m.state.toLowerCase(),
  }));
}

export function matchMunicipalityId(
  municipalityMap: Array<{ id: string; name: string; state: string }>,
  name?: string,
  state?: string
) {
  if (!name) return undefined;

  const normalizedName = name.toLowerCase();
  const normalizedState = state?.toLowerCase();

  const exactMatch = municipalityMap.find(
    (m) => m.name === normalizedName && (!normalizedState || m.state === normalizedState)
  );
  if (exactMatch) return exactMatch.id;

  const partialMatch = municipalityMap.find((m) => m.name === normalizedName);
  return partialMatch?.id;
}

export function parseCsvContent(
  content: string,
  municipalityMap: Array<{ id: string; name: string; state: string }>
): CreateUserDTO[] {
  const { rows, failed } = parseCsvContentWithReport(content, municipalityMap);

  if (rows.length === 0 && failed.length > 0) {
    throw new Error("Nenhuma linha válida encontrada no CSV");
  }

  return rows;
}

export function parseCsvContentWithReport(
  content: string,
  municipalityMap: Array<{ id: string; name: string; state: string }>
): CsvImportParseResult {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    throw new Error("Arquivo vazio");
  }

  const delimiter = detectDelimiter(lines[0]);
  const headers = parseCsvLine(lines[0], delimiter).map(normalizeHeader);

  const headerIndex = (keyVariants: string[]) => {
    for (const variant of keyVariants) {
      const index = headers.indexOf(variant);
      if (index >= 0) return index;
    }
    return -1;
  };

  const nameIndex = headerIndex(["nome", "name"]);
  const emailIndex = headerIndex(["email"]);
  const phoneIndex = headerIndex(["telefone", "phone"]);
  const addressIndex = headerIndex(["endereco", "endereço", "address"]);
  const municipalityIndex = headerIndex(["municipio", "município", "municipality"]);
  const municipalityIdIndex = headerIndex([
    "municipio_id",
    "município_id",
    "municipalityid",
    "municipality_id",
  ]);
  const stateIndex = headerIndex(["uf", "estado", "state"]);
  const disciplinesIndex = headerIndex(["disciplinas", "disciplinas_autorizadas", "authorized_disciplines"]);

  if (nameIndex === -1 || emailIndex === -1) {
    throw new Error("O CSV precisa conter as colunas nome e email");
  }

  const parsedRows: CreateUserDTO[] = [];
  const failedRows: CsvImportFailure[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const line = i + 1;
    const columns = parseCsvLine(lines[i], delimiter);
    const name = columns[nameIndex]?.trim();
    const email = columns[emailIndex]?.trim();
    const phone = phoneIndex >= 0 ? columns[phoneIndex]?.trim() : "";
    const address = addressIndex >= 0 ? columns[addressIndex]?.trim() : "";
    const municipalityIdRaw = municipalityIdIndex >= 0 ? columns[municipalityIdIndex]?.trim() : "";
    const municipalityRaw = municipalityIndex >= 0 ? columns[municipalityIndex]?.trim() : "";
    const stateRaw = stateIndex >= 0 ? columns[stateIndex]?.trim() : "";
    const disciplinesRaw = disciplinesIndex >= 0 ? columns[disciplinesIndex]?.trim() : "";

    if (!name || !email) {
      failedRows.push({
        line,
        name: name || "(sem nome)",
        email: email || "(sem email)",
        reason: "Nome e email são obrigatórios",
      });
      continue;
    }

    let municipalityId = municipalityIdRaw || undefined;

    if (!municipalityId) {
      if (municipalityRaw.includes("-")) {
        const [municipalityName, state] = municipalityRaw.split("-").map((value) => value.trim());
        municipalityId = matchMunicipalityId(municipalityMap, municipalityName, state);
      } else {
        municipalityId = matchMunicipalityId(municipalityMap, municipalityRaw, stateRaw);
      }
    }

    if (!municipalityId) {
      failedRows.push({
        line,
        name,
        email,
        reason: `Município não encontrado para ${name}`,
      });
      continue;
    }

    parsedRows.push({
      name,
      email,
      phone: phone || undefined,
      address: address || undefined,
      profile: Profile.PROFESSOR,
      municipalityId,
      authorizedDisciplines: disciplinesRaw
        ? disciplinesRaw.split("|").map((discipline) => discipline.trim()).filter(Boolean)
        : undefined,
    });
  }

  if (parsedRows.length === 0) {
    if (failedRows.length > 0) {
      return { rows: parsedRows, failed: failedRows };
    }

    throw new Error("Nenhuma linha válida encontrada no CSV");
  }

  return { rows: parsedRows, failed: failedRows };
}
