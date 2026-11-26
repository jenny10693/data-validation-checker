# Data Validation Checker

A small command-line tool that checks CSV records against a set of validation rules and produces a QA report. It is built with plain Node.js and has no external dependencies.

It is meant for the kind of work done in data evaluation and quality assurance: checking records for missing values, duplicates, invalid formats, values outside allowed sets or ranges, and missing columns, then documenting every finding in one place.

## Features

- Parses CSV files, including quoted fields with commas and escaped quotes
- Rule types: `required`, `unique`, `patterns` (regex), `allowed` (fixed values), `ranges` (numeric min and max)
- Detects missing required columns
- Prints a readable summary to the terminal
- Exports the issues to a CSV report, ready to open in Excel
- Exits with code `1` when issues are found, so it can be used in scripts or CI

## Requirements

- Node.js 18 or newer

## Usage

```bash
node src/index.js samples/records.csv samples/rules.json
```

To save the report as a CSV file:

```bash
node src/index.js samples/records.csv samples/rules.json --out report.csv
```

Run the tests:

```bash
npm test
```

## Writing your own rules

Create a JSON file with any of these keys:

```json
{
  "required": ["id", "name"],
  "unique": ["id"],
  "patterns": { "email": "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$" },
  "allowed": { "status": ["Active", "Inactive"] },
  "ranges": { "age": { "min": 18, "max": 100 } }
}
```

Backslashes in regex patterns must be doubled inside JSON.

## Project structure

```
src/
  csv.js          CSV parser
  validator.js    Rule checks
  report.js       Terminal summary and CSV report
  index.js        Command-line entry point
tests/            Unit tests (node:test)
samples/          Example data and rules
```

## Roadmap

- Support for Excel (.xlsx) input
- HTML report output
- Rule files in YAML
