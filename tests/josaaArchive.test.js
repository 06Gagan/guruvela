// tests/josaaArchive.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  parseRankValue,
  parseJosaaHtmlTable,
  packJosaaArchive,
  unpackJosaaArchive,
  queryJosaaArchiveRows,
  getFiveYearTrendForProgram,
} from '../src/lib/josaaParser.js';

test('parseRankValue parses numeric and preparatory ranks accurately', () => {
  assert.deepEqual(parseRankValue('15420'), { rank: 15420, isPreparatory: false });
  assert.deepEqual(parseRankValue('128P'), { rank: 128, isPreparatory: true });
  assert.deepEqual(parseRankValue(''), { rank: null, isPreparatory: false });
});

test('parseJosaaHtmlTable decodes entities, exam types, preparatory flags, and states', () => {
  const sampleHtml = `
    <table>
      <tr><th>Institute</th><th>Program</th><th>Quota</th><th>Seat Type</th><th>Gender</th><th>Opening</th><th>Closing</th></tr>
      <tr>
        <td>Indian Institute  of Technology Bombay</td>
        <td>Computer Science &amp; Engineering (4 Years, Bachelor of Technology)</td>
        <td>AI</td>
        <td>OPEN</td>
        <td>Gender-Neutral</td>
        <td>1</td>
        <td>66</td>
      </tr>
      <tr>
        <td>National Institute of Technology, Surathkal</td>
        <td>Mechanical Engineering (4 Years, Bachelor of Technology)</td>
        <td>HS</td>
        <td>OBC-NCL</td>
        <td>Female-only (including Supernumerary)</td>
        <td>4500</td>
        <td>7890</td>
      </tr>
      <tr>
        <td>Indian Institute of Technology Delhi</td>
        <td>Civil Engineering (4 Years, Bachelor of Technology)</td>
        <td>AI</td>
        <td>SC</td>
        <td>Gender-Neutral</td>
        <td>210P</td>
        <td>420P</td>
      </tr>
    </table>
  `;

  const rows = parseJosaaHtmlTable(sampleHtml, { year: 2025, round: 6 });
  assert.equal(rows.length, 3);
  assert.equal(rows[0].exam_type, 'JEE Advanced');
  assert.equal(rows[0].institute_name, 'Indian Institute of Technology Bombay');
  assert.equal(rows[0].branch_name, 'Computer Science & Engineering (4 Years, Bachelor of Technology)');
  assert.equal(rows[1].exam_type, 'JEE Main');
  assert.equal(rows[1].state, 'Karnataka');
  assert.equal(rows[2].is_preparatory, true);
  assert.equal(rows[2].closing_rank, 420);

  const packed = packJosaaArchive(rows, { years: [2025] });
  const unpacked = unpackJosaaArchive(packed);
  assert.equal(unpacked.length, 3);
  assert.equal(unpacked[0].closing_rank, 66);
  assert.equal(unpacked[2].is_preparatory, true);
});

test('scraped official JoSAA 2021-2025 archive exists and supports multi-year queries and 5-year trends', () => {
  const archivePath = path.resolve(process.cwd(), 'data', 'josaa_cutoffs_2021_2025.json');
  assert.equal(fs.existsSync(archivePath), true, 'Expected scraped archive file to exist');

  const packed = JSON.parse(fs.readFileSync(archivePath, 'utf8'));
  const rows = unpackJosaaArchive(packed);
  assert.ok(rows.length > 45000, `Expected >45,000 official rows, got ${rows.length}`);

  for (const year of [2025, 2024, 2023, 2022, 2021]) {
    const matches = queryJosaaArchiveRows(rows, {
      rank: 15000,
      year,
      examType: 'JEE Main',
      category: 'OPEN',
      quota: 'OS',
      gender: 'Gender-Neutral',
      isPreparatoryRank: false,
    });
    assert.ok(matches.length > 20, `Expected >20 JEE Main OPEN OS matches for ${year}, got ${matches.length}`);
    assert.ok(matches.every((m) => m.year === year));
  }

  const iitMatches = queryJosaaArchiveRows(rows, {
    rank: 100,
    year: 2025,
    examType: 'JEE Advanced',
    category: 'OPEN',
    quota: 'AI',
    gender: 'Gender-Neutral',
    isPreparatoryRank: false,
  });
  assert.ok(iitMatches.length > 0, 'Expected JEE Advanced IIT matches for rank 100 in 2025');

  const first = iitMatches[0];
  const trend = getFiveYearTrendForProgram(rows, {
    institute_name: first.institute_name,
    branch_name: first.branch_name,
    quota: first.quota,
    seat_type: first.seat_type,
    gender: first.gender,
    is_preparatory: first.is_preparatory,
  });
  assert.equal(trend.length, 5);
  assert.ok(
    trend.filter((pt) => pt.available).length >= 3,
    `Expected at least 3 years of historical trend for ${first.institute_name} - ${first.branch_name}`
  );
});
