// src/lib/josaaParser.js
// Pure parsing and normalization utilities for official JoSAA OR-CR archive HTML.

const HTML_ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
};

export function decodeHtmlEntities(str = '') {
  return String(str)
    .replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (m) => HTML_ENTITIES[m] || m)
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripHtmlTags(str = '') {
  return decodeHtmlEntities(String(str).replace(/<[^>]+>/g, ' '));
}

export function parseRankValue(raw) {
  const cleaned = String(raw || '').trim().toUpperCase();
  if (!cleaned) {
    return { rank: null, isPreparatory: false };
  }
  const isPreparatory = cleaned.endsWith('P');
  const numericPart = isPreparatory ? cleaned.slice(0, -1) : cleaned;
  const parsed = parseInt(numericPart.replace(/,/g, ''), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return { rank: null, isPreparatory: false };
  }
  return { rank: parsed, isPreparatory };
}

export function inferInstituteType(instituteName = '') {
  const name = String(instituteName);
  if (/Indian Institute\s+of\s+Technology/i.test(name)) return 'IIT';
  if (/National Institute\s+of\s+Technology|Indian Institute of Engineering Science and Technology,\s*Shibpur/i.test(name)) {
    return 'NIT';
  }
  if (/Indian Institute\s+of\s+Information\s+Technology|Atal Bihari Vajpayee Indian Institute of Information Technology|Pt\.\s*Dwarka Prasad Mishra/i.test(name)) {
    return 'IIIT';
  }
  return 'GFTI';
}

export function inferExamType(instituteName = '') {
  return inferInstituteType(instituteName) === 'IIT' ? 'JEE Advanced' : 'JEE Main';
}

const INSTITUTE_STATE_RULES = [
  [/Agartala/i, 'Tripura'],
  [/Allahabad|Lucknow|Kanpur|Varanasi/i, 'Uttar Pradesh'],
  [/Andhra Pradesh|Tadepalligudem|Sri City|Kurnool|Tirupati/i, 'Andhra Pradesh'],
  [/Arunachal Pradesh/i, 'Arunachal Pradesh'],
  [/Assam|Silchar|Guwahati|Tezpur/i, 'Assam'],
  [/Bhopal|Jabalpur|Gwalior|Indore/i, 'Madhya Pradesh'],
  [/Calicut|Kottayam|Palakkad/i, 'Kerala'],
  [/Delhi/i, 'Delhi'],
  [/Durgapur|Shibpur|Kalyani|Kharagpur|Ghani Khan/i, 'West Bengal'],
  [/Goa/i, 'Goa'],
  [/Hamirpur|Mandi|Una/i, 'Himachal Pradesh'],
  [/Jaipur|Kota|Jodhpur/i, 'Rajasthan'],
  [/Jalandhar|Ropar|Sant Longowal/i, 'Punjab'],
  [/Jamshedpur|Ranchi|Dhanbad|Deoghar|Bit Mesra|Birla Institute of Technology,\s*Mesra/i, 'Jharkhand'],
  [/Kurukshetra|Sonepat/i, 'Haryana'],
  [/Manipur/i, 'Manipur'],
  [/Meghalaya/i, 'Meghalaya'],
  [/Mizoram/i, 'Mizoram'],
  [/Nagaland/i, 'Nagaland'],
  [/Nagpur|Mumbai|Bombay|Pune/i, 'Maharashtra'],
  [/Patna|Bhagalpur/i, 'Bihar'],
  [/Puducherry|Karaikal/i, 'Puducherry'],
  [/Raipur|Bhilai|Naya Raipur/i, 'Chhattisgarh'],
  [/Rourkela|Bhubaneswar/i, 'Odisha'],
  [/Sikkim/i, 'Sikkim'],
  [/Srinagar|Jammu|Kashmir/i, 'Jammu and Kashmir'],
  [/\bSurathkal\b|\bKarnataka\b|\bDharwad\b|\bRaichur\b/i, 'Karnataka'],
  [/\bSurat\b|\bVadodara\b|\bGandhinagar\b/i, 'Gujarat'],
  [/\bTiruchirappalli\b|\bMadras\b|\bKancheepuram\b/i, 'Tamil Nadu'],
  [/\bUttarakhand\b|\bRoorkee\b|\bGarhwal\b/i, 'Uttarakhand'],
  [/\bWarangal\b|\bHyderabad\b/i, 'Telangana'],
  [/\bChandigarh\b/i, 'Chandigarh'],
];

export function inferInstituteState(instituteName = '') {
  const name = String(instituteName);
  for (const [regex, state] of INSTITUTE_STATE_RULES) {
    if (regex.test(name)) return state;
  }
  return '';
}

export function normalizeInstituteName(name = '') {
  return decodeHtmlEntities(name).replace(/\s+/g, ' ').trim();
}

export function normalizeBranchName(name = '') {
  return decodeHtmlEntities(name).replace(/\s+/g, ' ').trim();
}

export function normalizeGender(raw = '') {
  const cleaned = decodeHtmlEntities(raw);
  if (/female/i.test(cleaned)) return 'Female-only (including Supernumerary)';
  return 'Gender-Neutral';
}

export function parseJosaaHtmlTable(html, { year, round }) {
  const records = [];
  const rowMatches = html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi);

  for (const rowMatch of rowMatches) {
    const cells = [...rowMatch[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((c) =>
      stripHtmlTags(c[1])
    );
    if (cells.length < 7) continue;

    const [
      rawInstitute,
      rawProgram,
      rawQuota,
      rawSeatType,
      rawGender,
      rawOpening,
      rawClosing,
    ] = cells;

    const openParsed = parseRankValue(rawOpening);
    const closeParsed = parseRankValue(rawClosing);
    if (!openParsed.rank || !closeParsed.rank) continue;

    const institute_name = normalizeInstituteName(rawInstitute);
    const branch_name = normalizeBranchName(rawProgram);
    if (!institute_name || !branch_name) continue;

    const is_preparatory = openParsed.isPreparatory || closeParsed.isPreparatory;
    const institute_type = inferInstituteType(institute_name);
    const exam_type = institute_type === 'IIT' ? 'JEE Advanced' : 'JEE Main';
    const state = inferInstituteState(institute_name);

    records.push({
      year: Number(year),
      round_no: Number(round),
      institute_name,
      institute_type,
      exam_type,
      state,
      branch_name,
      quota: decodeHtmlEntities(rawQuota),
      seat_type: decodeHtmlEntities(rawSeatType),
      gender: normalizeGender(rawGender),
      opening_rank: openParsed.rank,
      closing_rank: closeParsed.rank,
      is_preparatory,
    });
  }

  return records;
}

/**
 * Compact columnar/dictionary serialization so ~55,000 rows occupy minimal disk space
 * and hydrate back into full row objects instantaneously.
 */
export function packJosaaArchive(records, meta = {}) {
  const institutes = [];
  const instituteIndex = new Map();
  const branches = [];
  const branchIndex = new Map();
  const quotas = [];
  const quotaIndex = new Map();
  const seatTypes = [];
  const seatTypeIndex = new Map();
  const states = [];
  const stateIndex = new Map();

  const intern = (arr, map, val) => {
    const key = val || '';
    let idx = map.get(key);
    if (idx === undefined) {
      idx = arr.length;
      arr.push(key);
      map.set(key, idx);
    }
    return idx;
  };

  const rows = records.map((r) => [
    r.year,
    r.round_no,
    intern(institutes, instituteIndex, r.institute_name),
    intern(branches, branchIndex, r.branch_name),
    intern(quotas, quotaIndex, r.quota),
    intern(seatTypes, seatTypeIndex, r.seat_type),
    r.gender.startsWith('Female') ? 1 : 0,
    r.opening_rank,
    r.closing_rank,
    r.is_preparatory ? 1 : 0,
    r.exam_type === 'JEE Advanced' ? 1 : 0,
    intern(states, stateIndex, r.state),
  ]);

  return {
    meta: {
      source: 'https://josaa.admissions.nic.in/applicant/seatmatrix/openingclosingrankarchieve.aspx',
      scrapedAt: new Date().toISOString(),
      totalRecords: rows.length,
      ...meta,
    },
    dict: {
      institutes,
      branches,
      quotas,
      seatTypes,
      states,
    },
    rows,
  };
}

export function unpackJosaaArchive(packed) {
  if (!packed || !packed.dict || !Array.isArray(packed.rows)) return [];
  const { institutes, branches, quotas, seatTypes, states } = packed.dict;

  return packed.rows.map((r, idx) => ({
    id: `josaa-${r[0]}-r${r[1]}-${idx}`,
    year: r[0],
    round_no: r[1],
    institute_name: institutes[r[2]],
    branch_name: branches[r[3]],
    quota: quotas[r[4]],
    seat_type: seatTypes[r[5]],
    gender: r[6] === 1 ? 'Female-only (including Supernumerary)' : 'Gender-Neutral',
    opening_rank: r[7],
    closing_rank: r[8],
    is_preparatory: r[9] === 1,
    exam_type: r[10] === 1 ? 'JEE Advanced' : 'JEE Main',
    state: inferInstituteState(institutes[r[2]]) || states[r[11]] || '',
  }));
}

/**
 * Queries hydrated official JoSAA archive records for a given year and student parameters.
 */
export function queryJosaaArchiveRows(allRows, params = {}) {
  const {
    rank,
    year = 2025,
    examType = 'JEE Main',
    category = 'OPEN',
    quota = 'OS',
    gender = 'Gender-Neutral',
    isPreparatoryRank = false,
    state = '',
    limit = 200,
  } = params;

  const userRankInt = parseInt(String(rank), 10);
  if (Number.isNaN(userRankInt) || userRankInt <= 0) {
    return [];
  }

  const targetYear = Number(year);
  const minClosing = Math.max(1, userRankInt - 500);
  const wantPrep = Boolean(isPreparatoryRank);
  const normalizedState = String(state || '').trim().toLowerCase();

  const matches = [];
  for (const row of allRows) {
    if (row.year !== targetYear) continue;
    if (row.exam_type !== examType) continue;
    if (row.seat_type !== category) continue;
    if (Boolean(row.is_preparatory) !== wantPrep) continue;
    if (row.closing_rank < minClosing) continue;
    if (gender && row.gender !== gender) continue;

    if (examType === 'JEE Advanced') {
      if (quota && row.quota !== quota) continue;
    } else if (normalizedState && quota === 'HS') {
      if (row.quota !== 'HS' || (row.state || '').toLowerCase() !== normalizedState) continue;
    } else if (normalizedState && quota === 'OS') {
      if (row.quota !== 'OS' || (row.state || '').toLowerCase() === normalizedState) continue;
    } else if (quota) {
      if (row.quota !== quota) continue;
    }

    matches.push(row);
  }

  matches.sort((a, b) => a.closing_rank - b.closing_rank);
  return matches.slice(0, limit);
}

/**
 * Computes the 5-year (2021-2025) Opening & Closing Rank trajectory for an exact
 * institute + program + quota + seat_type + gender combination.
 */
export function getFiveYearTrendForProgram(allRows, criteria = {}) {
  const {
    institute_name,
    branch_name,
    quota,
    seat_type,
    gender = 'Gender-Neutral',
    is_preparatory = false,
    years = [2021, 2022, 2023, 2024, 2025],
  } = criteria;

  if (!institute_name || !branch_name) return [];

  const targetInst = normalizeInstituteName(institute_name).toLowerCase();
  const targetBranch = normalizeBranchName(branch_name).toLowerCase();
  const byYear = new Map();

  for (const row of allRows) {
    if (row.institute_name.toLowerCase() !== targetInst) continue;
    if (row.branch_name.toLowerCase() !== targetBranch) continue;
    if (quota && row.quota !== quota) continue;
    if (seat_type && row.seat_type !== seat_type) continue;
    if (gender && row.gender !== gender) continue;
    if (Boolean(row.is_preparatory) !== Boolean(is_preparatory)) continue;

    byYear.set(row.year, {
      year: row.year,
      round_no: row.round_no,
      opening_rank: row.opening_rank,
      closing_rank: row.closing_rank,
    });
  }

  return years.map((yr) => {
    const found = byYear.get(yr);
    return found
      ? { ...found, available: true }
      : { year: yr, round_no: null, opening_rank: null, closing_rank: null, available: false };
  });
}

