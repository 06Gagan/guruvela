// scripts/scrapeJosaaArchive.mjs
// Scrapes official JoSAA Opening & Closing Ranks (2021-2025 final rounds) directly
// from https://josaa.admissions.nic.in/applicant/seatmatrix/openingclosingrankarchieve.aspx

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseJosaaHtmlTable, packJosaaArchive } from '../src/lib/josaaParser.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const ARCHIVE_URL =
  'https://josaa.admissions.nic.in/applicant/seatmatrix/openingclosingrankarchieve.aspx';
const TARGET_YEARS = [2025, 2024, 2023, 2022, 2021];

function extractHiddenFields(html) {
  const fields = {};
  for (const m of html.matchAll(/<input[^>]*type="hidden"[^>]*>/gi)) {
    const name = m[0].match(/name="([^"]+)"/)?.[1];
    const value = m[0].match(/value="([^"]*)"/)?.[1] ?? '';
    if (name) fields[name] = value;
  }
  return fields;
}

function extractSelectOptions(html, selectName) {
  const regex = new RegExp(
    `<select[^>]*name="${selectName.replace(/\$/g, '\\$')}"[^>]*>([\\s\\S]*?)<\\/select>`,
    'i'
  );
  const match = html.match(regex);
  if (!match) return [];
  return [...match[1].matchAll(/<option[^>]*value="([^"]*)"[^>]*>([^<]*)<\/option>/gi)].map(
    (o) => ({
      value: o[1],
      text: o[2].trim(),
    })
  );
}

class JosaaSession {
  constructor() {
    this.cookieMap = new Map();
  }

  captureCookies(res) {
    const list = res.headers.getSetCookie?.() || [];
    for (const entry of list) {
      const pair = entry.split(';')[0];
      const eq = pair.indexOf('=');
      if (eq > 0) {
        this.cookieMap.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim());
      }
    }
  }

  cookieHeader() {
    return [...this.cookieMap.entries()].map(([k, v]) => `${k}=${v}`).join('; ');
  }

  async get() {
    const res = await fetch(ARCHIVE_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; GuruvelaArchiveSync/1.0)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!res.ok) throw new Error(`GET ${ARCHIVE_URL} failed with ${res.status}`);
    this.captureCookies(res);
    return await res.text();
  }

  async post(formObj) {
    const body = new URLSearchParams(formObj).toString();
    const res = await fetch(ARCHIVE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Cookie: this.cookieHeader(),
        'User-Agent': 'Mozilla/5.0 (compatible; GuruvelaArchiveSync/1.0)',
        Referer: ARCHIVE_URL,
      },
      body,
    });
    if (!res.ok) throw new Error(`POST ${ARCHIVE_URL} failed with ${res.status}`);
    this.captureCookies(res);
    return await res.text();
  }
}

async function scrapeYearFinalRound(year) {
  const session = new JosaaSession();
  let html = await session.get();

  // 1. Select Year
  html = await session.post({
    ...extractHiddenFields(html),
    __EVENTTARGET: 'ctl00$ContentPlaceHolder1$ddlYear',
    __EVENTARGUMENT: '',
    ctl00$ContentPlaceHolder1$ddlYear: String(year),
  });

  const roundOptions = extractSelectOptions(html, 'ctl00$ContentPlaceHolder1$ddlroundno').filter(
    (o) => o.value && o.value !== '0'
  );
  if (roundOptions.length === 0) {
    throw new Error(`No rounds found for JoSAA ${year}`);
  }
  const finalRound = roundOptions[roundOptions.length - 1].value;

  // 2. Select Final Round
  html = await session.post({
    ...extractHiddenFields(html),
    __EVENTTARGET: 'ctl00$ContentPlaceHolder1$ddlroundno',
    __EVENTARGUMENT: '',
    ctl00$ContentPlaceHolder1$ddlYear: String(year),
    ctl00$ContentPlaceHolder1$ddlroundno: finalRound,
  });

  // 3. Select ALL Institute Type
  html = await session.post({
    ...extractHiddenFields(html),
    __EVENTTARGET: 'ctl00$ContentPlaceHolder1$ddlInstype',
    __EVENTARGUMENT: '',
    ctl00$ContentPlaceHolder1$ddlYear: String(year),
    ctl00$ContentPlaceHolder1$ddlroundno: finalRound,
    ctl00$ContentPlaceHolder1$ddlInstype: 'ALL',
  });

  // 4. Select ALL Institute
  html = await session.post({
    ...extractHiddenFields(html),
    __EVENTTARGET: 'ctl00$ContentPlaceHolder1$ddlInstitute',
    __EVENTARGUMENT: '',
    ctl00$ContentPlaceHolder1$ddlYear: String(year),
    ctl00$ContentPlaceHolder1$ddlroundno: finalRound,
    ctl00$ContentPlaceHolder1$ddlInstype: 'ALL',
    ctl00$ContentPlaceHolder1$ddlInstitute: 'ALL',
  });

  // 5. Select ALL Branch
  html = await session.post({
    ...extractHiddenFields(html),
    __EVENTTARGET: 'ctl00$ContentPlaceHolder1$ddlBranch',
    __EVENTARGUMENT: '',
    ctl00$ContentPlaceHolder1$ddlYear: String(year),
    ctl00$ContentPlaceHolder1$ddlroundno: finalRound,
    ctl00$ContentPlaceHolder1$ddlInstype: 'ALL',
    ctl00$ContentPlaceHolder1$ddlInstitute: 'ALL',
    ctl00$ContentPlaceHolder1$ddlBranch: 'ALL',
  });

  // 6. Submit with ALL SeatType
  html = await session.post({
    ...extractHiddenFields(html),
    __EVENTTARGET: '',
    __EVENTARGUMENT: '',
    ctl00$ContentPlaceHolder1$ddlYear: String(year),
    ctl00$ContentPlaceHolder1$ddlroundno: finalRound,
    ctl00$ContentPlaceHolder1$ddlInstype: 'ALL',
    ctl00$ContentPlaceHolder1$ddlInstitute: 'ALL',
    ctl00$ContentPlaceHolder1$ddlBranch: 'ALL',
    ctl00$ContentPlaceHolder1$ddlSeatType: 'ALL',
    ctl00$ContentPlaceHolder1$btnSubmit: 'Submit',
  });

  const records = parseJosaaHtmlTable(html, { year, round: Number(finalRound) });
  return {
    year,
    finalRound: Number(finalRound),
    availableRounds: roundOptions.map((r) => Number(r.value)),
    records,
  };
}

async function main() {
  const allRecords = [];
  const yearsMeta = {};

  for (const year of TARGET_YEARS) {
    process.stdout.write(`Scraping JoSAA ${year} final round... `);
    const result = await scrapeYearFinalRound(year);
    const institutes = new Set(result.records.map((r) => r.institute_name));
    yearsMeta[year] = {
      year,
      finalRound: result.finalRound,
      availableRounds: result.availableRounds,
      recordCount: result.records.length,
      instituteCount: institutes.size,
    };
    allRecords.push(...result.records);
    process.stdout.write(
      `Round ${result.finalRound}: ${result.records.length} rows (${institutes.size} institutes)\n`
    );
  }

  const packed = packJosaaArchive(allRecords, {
    years: TARGET_YEARS,
    yearsMeta,
  });

  const outDir = path.join(ROOT_DIR, 'data');
  await fs.mkdir(outDir, { recursive: true });
  const outFile = path.join(outDir, 'josaa_cutoffs_2021_2025.json');
  await fs.writeFile(outFile, JSON.stringify(packed), 'utf8');

  const stat = await fs.stat(outFile);
  console.log(
    `Saved ${allRecords.length} official JoSAA rows (2021-2025) to ${outFile} (${(
      stat.size /
      (1024 * 1024)
    ).toFixed(2)} MB)`
  );
}

main().catch((err) => {
  console.error('JoSAA scrape failed:', err);
  process.exit(1);
});
