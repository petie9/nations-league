import { ApiError } from "./apiError.js";
import { parseDate } from "../../ingestion/cleanCsv.js";

function parseIntegerQuery(value, name, rule) {
  if (!/^\d+$/.test(value)) {
    throw new ApiError(400, "VALIDATION_ERROR", `${name} must be an integer.`);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < (rule.min ?? 0) || parsed > (rule.max ?? Number.MAX_SAFE_INTEGER)) {
    const range = `between ${rule.min ?? 0} and ${rule.max ?? Number.MAX_SAFE_INTEGER}`;
    throw new ApiError(400, "VALIDATION_ERROR", `${name} must be ${range}.`);
  }
  return parsed;
}

function parseValue(value, name, rule) {
  if (rule.type === "integer") return parseIntegerQuery(value, name, rule);
  if (rule.type === "date") {
    try {
      return parseDate(value, name);
    } catch (error) {
      throw new ApiError(400, "VALIDATION_ERROR", `${name} must be a valid YYYY-MM-DD date.`);
    }
  }
  if (rule.type === "enum") {
    if (!rule.values.includes(value)) {
      throw new ApiError(400, "VALIDATION_ERROR", `${name} must be one of: ${rule.values.join(", ")}.`);
    }
    return value;
  }
  if (rule.type === "text") {
    const normalized = value.trim();
    if (!normalized || normalized.length > (rule.maxLength ?? 120)) {
      throw new ApiError(400, "VALIDATION_ERROR", `${name} must be a non-empty text value.`);
    }
    return normalized;
  }
  throw new TypeError(`Unsupported query parameter type for "${name}".`);
}

export function validateQuery(schema) {
  if (!schema || typeof schema !== "object" || Array.isArray(schema)) {
    throw new TypeError("A query validation schema is required.");
  }

  return (request, _response, next) => {
    try {
      const allowedKeys = new Set(Object.keys(schema));
      const unknownKey = Object.keys(request.query).find((key) => !allowedKeys.has(key));
      if (unknownKey) {
        throw new ApiError(400, "VALIDATION_ERROR", `Unknown query parameter "${unknownKey}".`);
      }

      request.validatedQuery = Object.fromEntries(
        Object.entries(schema).flatMap(([name, rule]) => {
          const value = request.query[name];
          if (value === undefined || value === "") {
            if (rule.required) {
              throw new ApiError(400, "VALIDATION_ERROR", `${name} is required.`);
            }
            if (rule.defaultValue !== undefined) return [[name, rule.defaultValue]];
            return [];
          }
          if (Array.isArray(value)) {
            throw new ApiError(400, "VALIDATION_ERROR", `${name} must be provided once.`);
          }
          return [[name, parseValue(value, name, rule)]];
        }),
      );
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function parsePathInteger(value, name) {
  if (!/^\d+$/.test(value || "")) {
    throw new ApiError(400, "VALIDATION_ERROR", `${name} must be a positive integer.`);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    throw new ApiError(400, "VALIDATION_ERROR", `${name} must be a positive integer.`);
  }
  return parsed;
}
