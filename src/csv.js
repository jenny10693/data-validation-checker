function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r") {
      continue;
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter(r => !(r.length === 1 && r[0].trim() === ""));
}

function toRecords(text) {
  const [headerRow, ...rows] = parseCsv(text);
  if (!headerRow) return { headers: [], records: [] };

  const headers = headerRow.map(h => h.trim());
  const records = rows.map((cells, index) => {
    const values = {};
    headers.forEach((header, i) => {
      values[header] = (cells[i] ?? "").trim();
    });
    return { row: index + 2, values };
  });

  return { headers, records };
}

module.exports = { parseCsv, toRecords };
