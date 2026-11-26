const { test } = require("node:test");
const assert = require("node:assert/strict");
const { parseCsv, toRecords } = require("../src/csv");
const { validate } = require("../src/validator");

test("parses quoted fields with commas and escaped quotes", () => {
  const rows = parseCsv('a,b\n"x, y","say ""hi"""\n');
  assert.deepEqual(rows, [["a", "b"], ["x, y", 'say "hi"']]);
});

test("reports empty required fields and duplicate values", () => {
  const { headers, records } = toRecords("id,email\n1,a@b.co\n2,a@b.co\n3,\n");
  const issues = validate(records, { required: ["email"], unique: ["email"] }, headers);
  assert.equal(issues.filter(i => i.rule === "unique").length, 1);
  assert.equal(issues.filter(i => i.rule === "required").length, 1);
});

test("checks patterns and allowed values", () => {
  const { headers, records } = toRecords("email,status\nbad-email,Pending\nok@mail.com,Active\n");
  const issues = validate(
    records,
    {
      patterns: { email: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$" },
      allowed: { status: ["Active", "Inactive"] },
    },
    headers
  );
  assert.equal(issues.filter(i => i.rule === "pattern").length, 1);
  assert.equal(issues.filter(i => i.rule === "allowed").length, 1);
});

test("flags numbers outside the allowed range", () => {
  const { headers, records } = toRecords("age\n17\n30\nabc\n");
  const issues = validate(records, { ranges: { age: { min: 18, max: 100 } } }, headers);
  assert.equal(issues.filter(i => i.rule === "range").length, 2);
});

test("reports a missing required column on row 1", () => {
  const { headers, records } = toRecords("name\nAna\n");
  const issues = validate(records, { required: ["email"] }, headers);
  const headerIssue = issues.find(i => i.rule === "header");
  assert.ok(headerIssue);
  assert.equal(headerIssue.row, 1);
});
