function formatSummary(fileName, totalRecords, issues) {
  const lines = [
    `File: ${fileName}`,
    `Records checked: ${totalRecords}`,
    `Issues found: ${issues.length}`,
    "",
  ];

  if (issues.length === 0) {
    lines.push("All records passed.");
    return lines.join("\n");
  }

  for (const issue of issues) {
    lines.push(`Row ${issue.row} | ${issue.field} | ${issue.rule} | ${issue.message}`);
  }
  return lines.join("\n");
}

function escapeCsv(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function issuesToCsv(issues) {
  const header = "row,field,rule,message";
  const body = issues.map(i => [i.row, i.field, i.rule, i.message].map(escapeCsv).join(","));
  return [header, ...body].join("\n") + "\n";
}

module.exports = { formatSummary, issuesToCsv };
