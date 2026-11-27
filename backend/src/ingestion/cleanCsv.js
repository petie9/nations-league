import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { parse } from "csv-parse/sync";

export class CsvDataError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "CsvDataError";
  }
}

function requiredValue(value, field) {
  if (value === undefined || value === null || String(value).trim() === "") {
    throw new CsvDataError(`${field} is required.`);
  }
  return String(value).trim();
}

export function cleanText(value) {
  if (value === undefined || value === null) return null;
  const cleaned = String(value).trim();
  return cleaned === "" ? null : cleaned;
}

export function normalizeIdentifier(value, field = "identifier") {
  const text = requiredValue(value, field);
  if (!/^\d+(?:\.0+)?$/.test(text)) {
    throw new CsvDataError(`${field} must be a positive integer identifier.`);
  }

  const number = Number(text);
  if (!Number.isSafeInteger(number)) {
    throw new CsvDataError(`${field} must be a safe integer identifier.`);
  }
  if (number <= 0) {
    throw new CsvDataError(`${field} must be a positive integer identifier.`);
  }
  return number;
}

export function parseInteger(value, field, { required = false } = {}) {
  const text = cleanText(value);
  if (text === null) {
    if (required) throw new CsvDataError(`${field} is required.`);
    return null;
  }
  if (!/^[+-]?\d+(?:\.0+)?$/.test(text)) {
    throw new CsvDataError(`${field} must be an integer.`);
  }

  const number = Number(text);
  if (!Number.isSafeInteger(number)) {
    throw new CsvDataError(`${field} must be a safe integer.`);
  }
  return number;
}

export function parseNumber(value, field, { required = false } = {}) {
  const text = cleanText(value);
  if (text === null) {
    if (required) throw new CsvDataError(`${field} is required.`);
    return null;
  }
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) {
    throw new CsvDataError(`${field} must be a finite number.`);
  }

  const number = Number(text);
  if (!Number.isFinite(number)) {
    throw new CsvDataError(`${field} must be a finite number.`);
  }
  return number;
}

export function parseDate(value, field = "date", { required = true } = {}) {
  const text = cleanText(value);
  if (text === null) {
    if (required) throw new CsvDataError(`${field} is required.`);
    return null;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    throw new CsvDataError(`${field} must be a valid YYYY-MM-DD date.`);
  }

  const date = new Date(`${text}T00:00:00.000Z`);
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== text) {
    throw new CsvDataError(`${field} must be a valid YYYY-MM-DD date.`);
  }
  return text;
}

export function parseTimestamp(value, field = "timestamp", { required = false } = {}) {
  const text = cleanText(value);
  if (text === null) {
    if (required) throw new CsvDataError(`${field} is required.`);
    return null;
  }
  if (!/^\d{4}-\d{2}-\d{2}T.+(?:Z|[+-]\d{2}:\d{2})$/i.test(text)) {
    throw new CsvDataError(`${field} must be a valid ISO timestamp with a timezone.`);
  }

  const parsed = new Date(text);
  if (Number.isNaN(parsed.valueOf())) {
    throw new CsvDataError(`${field} must be a valid ISO timestamp.`);
  }
  return parsed.toISOString();
}

export function normalizeEnum(value, allowedValues, field, { required = true } = {}) {
  const text = cleanText(value);
  if (text === null) {
    if (required) throw new CsvDataError(`${field} is required.`);
    return null;
  }
  const normalized = text.toUpperCase();
  if (!allowedValues.includes(normalized)) {
    throw new CsvDataError(`${field} has unsupported value "${text}".`);
  }
  return normalized;
}

export function parseCsvContent(content, { fileName = "CSV file", requiredColumns = [] } = {}) {
  if (typeof content !== "string" || content.trim() === "") {
    throw new CsvDataError(`${fileName} is empty.`);
  }

  let headers = [];
  let rows;
  try {
    rows = parse(content, {
      bom: true,
      skip_empty_lines: true,
      record_delimiter: ["\r\n", "\n", "\r"],
      relax_column_count: false,
      columns(columns) {
        headers = columns.map((column) => column.trim());
        return headers;
      },
    });
  } catch (error) {
    throw new CsvDataError(`${fileName} could not be parsed: ${error.message}`, { cause: error });
  }

  if (headers.length === 0) {
    throw new CsvDataError(`${fileName} is missing a header row.`);
  }
  const duplicateHeaders = headers.filter((header, index) => headers.indexOf(header) !== index);
  if (duplicateHeaders.length > 0) {
    throw new CsvDataError(`${fileName} contains duplicate column "${duplicateHeaders[0]}".`);
  }

  const missingColumns = requiredColumns.filter((column) => !headers.includes(column));
  if (missingColumns.length > 0) {
    throw new CsvDataError(`${fileName} is missing required column(s): ${missingColumns.join(", ")}.`);
  }
  return rows;
}

export function parseCsvFile(filePath, options = {}) {
  let content;
  try {
    content = readFileSync(filePath, "utf8");
  } catch (error) {
    throw new CsvDataError(`${basename(filePath)} could not be read: ${error.message}`, { cause: error });
  }
  return parseCsvContent(content, { ...options, fileName: options.fileName || basename(filePath) });
}
