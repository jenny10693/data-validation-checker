function validate(records, rules = {}, headers = null) {
  const issues = [];
  const add = (row, field, rule, message) => issues.push({ row, field, rule, message });

  const required = rules.required || [];
  const patterns = rules.patterns || {};
  const allowed = rules.allowed || {};
  const ranges = rules.ranges || {};
  const unique = rules.unique || [];

  if (headers) {
    for (const field of required) {
      if (!headers.includes(field)) add(1, field, "header", `missing column "${field}"`);
    }
  }

  for (const { row, values } of records) {
    for (const field of required) {
      if (!values[field]) add(row, field, "required", `${field} is empty`);
    }

    for (const [field, pattern] of Object.entries(patterns)) {
      const value = values[field];
      if (value && !new RegExp(pattern).test(value)) {
        add(row, field, "pattern", `${field} "${value}" has an invalid format`);
      }
    }

    for (const [field, options] of Object.entries(allowed)) {
      const value = values[field];
      if (value && !options.includes(value)) {
        add(row, field, "allowed", `${field} "${value}" is not one of: ${options.join(", ")}`);
      }
    }

    for (const [field, { min, max }] of Object.entries(ranges)) {
      const value = values[field];
      if (!value) continue;
      const n = Number(value);
      if (Number.isNaN(n)) {
        add(row, field, "range", `${field} "${value}" is not a number`);
      } else if ((min !== undefined && n < min) || (max !== undefined && n > max)) {
        add(row, field, "range", `${field} ${value} is outside ${min ?? "any"} to ${max ?? "any"}`);
      }
    }
  }

  for (const field of unique) {
    const seen = new Map();
    for (const { row, values } of records) {
      const value = values[field];
      if (!value) continue;
      if (seen.has(value)) {
        add(row, field, "unique", `${field} "${value}" duplicates row ${seen.get(value)}`);
      } else {
        seen.set(value, row);
      }
    }
  }

  return issues;
}

module.exports = { validate };
