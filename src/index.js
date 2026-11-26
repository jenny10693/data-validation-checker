#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { toRecords } = require("./csv");
const { validate } = require("./validator");
const { formatSummary, issuesToCsv } = require("./report");

function parseArgs(argv) {
  const args = { input: null, rules: null, out: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--out") args.out = argv[++i];
    else if (!args.input) args.input = argv[i];
    else if (!args.rules) args.rules = argv[i];
  }
  return args;
}

function main() {
  const { input, rules, out } = parseArgs(process.argv.slice(2));

  if (!input || !rules) {
    console.error("Usage: node src/index.js <data.csv> <rules.json> [--out report.csv]");
    process.exit(2);
  }

  const csvText = fs.readFileSync(path.resolve(input), "utf8");
  const ruleSet = JSON.parse(fs.readFileSync(path.resolve(rules), "utf8"));
  const { headers, records } = toRecords(csvText);
  const issues = validate(records, ruleSet, headers);

  console.log(formatSummary(path.basename(input), records.length, issues));

  if (out) {
    fs.writeFileSync(path.resolve(out), issuesToCsv(issues));
    console.log(`\nReport saved to ${out}`);
  }

  process.exitCode = issues.length ? 1 : 0;
}

main();
