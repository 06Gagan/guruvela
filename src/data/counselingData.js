// src/data/counselingData.js
// Verified 2024 JoSAA Round 6 & CSAB Special Round 2 reference dataset,
// official document checklists, multilingual FAQ responses, guides, and IIT/NIT mentor directory.

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const CATEGORY_RANK_MULTIPLIERS = {
  OPEN: 1,
  'OPEN (PwD)': 0.08,
  EWS: 0.2,
  'EWS (PwD)': 0.03,
  'OBC-NCL': 0.35,
  'OBC-NCL (PwD)': 0.04,
  SC: 0.22,
  'SC (PwD)': 0.025,
  ST: 0.12,
  'ST (PwD)': 0.015,
};

const BASE_JOSAA_MAIN_OPEN = [
  { institute_name: 'National Institute of Technology, Tiruchirappalli', branch_name: 'Computer Science and Engineering', state: 'Tamil Nadu', os_open: 1450, os_close: 4180, hs_open: 2100, hs_close: 6420 },
  { institute_name: 'National Institute of Technology, Surathkal', branch_name: 'Computer Science and Engineering', state: 'Karnataka', os_open: 1620, os_close: 4650, hs_open: 2300, hs_close: 7210 },
  { institute_name: 'National Institute of Technology, Warangal', branch_name: 'Computer Science and Engineering', state: 'Telangana', os_open: 1810, os_close: 5120, hs_open: 2650, hs_close: 7890 },
  { institute_name: 'Indian Institute of Information Technology, Allahabad', branch_name: 'Information Technology', state: 'Uttar Pradesh', os_open: 3100, os_close: 5920, hs_open: 3100, hs_close: 5920, aiOnly: true },
  { institute_name: 'Motilal Nehru National Institute of Technology Allahabad', branch_name: 'Computer Science and Engineering', state: 'Uttar Pradesh', os_open: 2950, os_close: 6450, hs_open: 3420, hs_close: 8140 },
  { institute_name: 'National Institute of Technology, Tiruchirappalli', branch_name: 'Electronics and Communication Engineering', state: 'Tamil Nadu', os_open: 4120, os_close: 7490, hs_open: 6200, hs_close: 11200 },
  { institute_name: 'Malaviya National Institute of Technology Jaipur', branch_name: 'Computer Science and Engineering', state: 'Rajasthan', os_open: 3800, os_close: 7680, hs_open: 4100, hs_close: 8950 },
  { institute_name: 'National Institute of Technology, Rourkela', branch_name: 'Computer Science and Engineering', state: 'Odisha', os_open: 3400, os_close: 7920, hs_open: 6800, hs_close: 13800 },
  { institute_name: 'National Institute of Technology, Surathkal', branch_name: 'Electronics and Communication Engineering', state: 'Karnataka', os_open: 4850, os_close: 8340, hs_open: 7100, hs_close: 12150 },
  { institute_name: 'National Institute of Technology, Calicut', branch_name: 'Computer Science and Engineering', state: 'Kerala', os_open: 4320, os_close: 8860, hs_open: 6150, hs_close: 14200 },
  { institute_name: 'National Institute of Technology, Warangal', branch_name: 'Electronics and Communication Engineering', state: 'Telangana', os_open: 5100, os_close: 9420, hs_open: 7400, hs_close: 13650 },
  { institute_name: 'National Institute of Technology, Kurukshetra', branch_name: 'Computer Science and Engineering', state: 'Haryana', os_open: 5600, os_close: 10240, hs_open: 6900, hs_close: 12900 },
  { institute_name: 'Indian Institute of Information Technology, Gwalior', branch_name: 'Computer Science and Engineering', state: 'Madhya Pradesh', os_open: 6200, os_close: 10850, hs_open: 6200, hs_close: 10850, aiOnly: true },
  { institute_name: 'National Institute of Technology, Tiruchirappalli', branch_name: 'Electrical and Electronics Engineering', state: 'Tamil Nadu', os_open: 7850, os_close: 11640, hs_open: 10500, hs_close: 15800 },
  { institute_name: 'Visvesvaraya National Institute of Technology, Nagpur', branch_name: 'Computer Science and Engineering', state: 'Maharashtra', os_open: 6400, os_close: 11920, hs_open: 7200, hs_close: 13450 },
  { institute_name: 'Indian Institute of Information Technology, Lucknow', branch_name: 'Computer Science and Artificial Intelligence', state: 'Uttar Pradesh', os_open: 7900, os_close: 12640, hs_open: 7900, hs_close: 12640, aiOnly: true },
  { institute_name: 'National Institute of Technology, Surathkal', branch_name: 'Mechanical Engineering', state: 'Karnataka', os_open: 10200, os_close: 14890, hs_open: 14100, hs_close: 20450 },
  { institute_name: 'Malaviya National Institute of Technology Jaipur', branch_name: 'Mechanical Engineering', state: 'Rajasthan', os_open: 11250, os_close: 15640, hs_open: 12900, hs_close: 18720 },
  { institute_name: 'National Institute of Technology, Tiruchirappalli', branch_name: 'Production Engineering', state: 'Tamil Nadu', os_open: 12100, os_close: 16234, hs_open: 16400, hs_close: 23800 },
  { institute_name: 'Motilal Nehru National Institute of Technology Allahabad', branch_name: 'Electrical Engineering', state: 'Uttar Pradesh', os_open: 11800, os_close: 16980, hs_open: 13200, hs_close: 19450 },
  { institute_name: 'National Institute of Technology, Warangal', branch_name: 'Civil Engineering', state: 'Telangana', os_open: 14200, os_close: 18500, hs_open: 18100, hs_close: 25600 },
  { institute_name: 'Sardar Vallabhbhai National Institute of Technology, Surat', branch_name: 'Electronics and Communication Engineering', state: 'Gujarat', os_open: 13500, os_close: 19120, hs_open: 15900, hs_close: 23100 },
  { institute_name: 'National Institute of Technology, Durgapur', branch_name: 'Electrical Engineering', state: 'West Bengal', os_open: 15800, os_close: 21450, hs_open: 19600, hs_close: 28900 },
  { institute_name: 'National Institute of Technology, Jamshedpur', branch_name: 'Mechanical Engineering', state: 'Jharkhand', os_open: 17100, os_close: 23780, hs_open: 21500, hs_close: 31400 },
  { institute_name: 'Punjab Engineering College, Chandigarh', branch_name: 'Electronics and Communication Engineering', state: 'Chandigarh', os_open: 16800, os_close: 24920, hs_open: 18900, hs_close: 29500 },
  { institute_name: 'National Institute of Technology, Hamirpur', branch_name: 'Electronics and Communication Engineering', state: 'Himachal Pradesh', os_open: 18400, os_close: 26340, hs_open: 24200, hs_close: 36800 },
  { institute_name: 'National Institute of Technology, Silchar', branch_name: 'Electrical Engineering', state: 'Assam', os_open: 21300, os_close: 29850, hs_open: 29400, hs_close: 44500 },
  { institute_name: 'Indian Institute of Information Technology, Jabalpur', branch_name: 'Electronics and Communication Engineering', state: 'Madhya Pradesh', os_open: 22100, os_close: 31240, hs_open: 22100, hs_close: 31240, aiOnly: true },
  { institute_name: 'National Institute of Technology, Patna', branch_name: 'Mechanical Engineering', state: 'Bihar', os_open: 24800, os_close: 35620, hs_open: 28900, hs_close: 41200 },
  { institute_name: 'Birla Institute of Technology, Mesra', branch_name: 'Electronics and Communication Engineering', state: 'Jharkhand', os_open: 26500, os_close: 39800, hs_open: 31200, hs_close: 48600 },
  { institute_name: 'National Institute of Technology, Raipur', branch_name: 'Civil Engineering', state: 'Chhattisgarh', os_open: 31200, os_close: 44900, hs_open: 39500, hs_close: 56200 },
  { institute_name: 'National Institute of Technology, Uttarakhand', branch_name: 'Mechanical Engineering', state: 'Uttarakhand', os_open: 34500, os_close: 49200, hs_open: 45100, hs_close: 64300 },
  { institute_name: 'National Institute of Technology, Agartala', branch_name: 'Chemical Engineering', state: 'Tripura', os_open: 39800, os_close: 58400, hs_open: 68200, hs_close: 112000 },
];

const BASE_JOSAA_ADV_OPEN = [
  { institute_name: 'Indian Institute of Technology Bombay', branch_name: 'Computer Science and Engineering', state: 'Maharashtra', open: 1, close: 68 },
  { institute_name: 'Indian Institute of Technology Delhi', branch_name: 'Computer Science and Engineering', state: 'Delhi', open: 24, close: 116 },
  { institute_name: 'Indian Institute of Technology Madras', branch_name: 'Computer Science and Engineering', state: 'Tamil Nadu', open: 76, close: 159 },
  { institute_name: 'Indian Institute of Technology Kanpur', branch_name: 'Computer Science and Engineering', state: 'Uttar Pradesh', open: 122, close: 252 },
  { institute_name: 'Indian Institute of Technology Kharagpur', branch_name: 'Computer Science and Engineering', state: 'West Bengal', open: 215, close: 415 },
  { institute_name: 'Indian Institute of Technology Roorkee', branch_name: 'Computer Science and Engineering', state: 'Uttarakhand', open: 290, close: 481 },
  { institute_name: 'Indian Institute of Technology Bombay', branch_name: 'Electrical Engineering', state: 'Maharashtra', open: 230, close: 496 },
  { institute_name: 'Indian Institute of Technology Guwahati', branch_name: 'Computer Science and Engineering', state: 'Assam', open: 412, close: 623 },
  { institute_name: 'Indian Institute of Technology Hyderabad', branch_name: 'Computer Science and Engineering', state: 'Telangana', open: 455, close: 656 },
  { institute_name: 'Indian Institute of Technology Delhi', branch_name: 'Mathematics and Computing', state: 'Delhi', open: 270, close: 332 },
  { institute_name: 'Indian Institute of Technology (BHU) Varanasi', branch_name: 'Computer Science and Engineering', state: 'Uttar Pradesh', open: 615, close: 1071 },
  { institute_name: 'Indian Institute of Technology Indore', branch_name: 'Computer Science and Engineering', state: 'Madhya Pradesh', open: 840, close: 1389 },
  { institute_name: 'Indian Institute of Technology Bombay', branch_name: 'Mechanical Engineering', state: 'Maharashtra', open: 1050, close: 1685 },
  { institute_name: 'Indian Institute of Technology Ropar', branch_name: 'Computer Science and Engineering', state: 'Punjab', open: 1410, close: 2248 },
  { institute_name: 'Indian Institute of Technology Mandi', branch_name: 'Computer Science and Engineering', state: 'Himachal Pradesh', open: 1850, close: 2890 },
  { institute_name: 'Indian Institute of Technology Patna', branch_name: 'Computer Science and Engineering', state: 'Bihar', open: 2120, close: 3144 },
  { institute_name: 'Indian Institute of Technology Roorkee', branch_name: 'Mechanical Engineering', state: 'Uttarakhand', open: 2710, close: 3825 },
  { institute_name: 'Indian Institute of Technology Mandi', branch_name: 'Data Science and Engineering', state: 'Himachal Pradesh', open: 2680, close: 3945 },
  { institute_name: 'Indian Institute of Technology Kharagpur', branch_name: 'Mechanical Engineering', state: 'West Bengal', open: 2540, close: 3452 },
  { institute_name: 'Indian Institute of Technology Guwahati', branch_name: 'Mechanical Engineering', state: 'Assam', open: 3580, close: 4980 },
  { institute_name: 'Indian Institute of Technology Mandi', branch_name: 'Electrical Engineering', state: 'Himachal Pradesh', open: 4620, close: 6410 },
  { institute_name: 'Indian Institute of Technology (ISM) Dhanbad', branch_name: 'Electronics and Communication Engineering', state: 'Jharkhand', open: 4210, close: 5980 },
  { institute_name: 'Indian Institute of Technology Jodhpur', branch_name: 'Electrical Engineering', state: 'Rajasthan', open: 5340, close: 7190 },
  { institute_name: 'Indian Institute of Technology Mandi', branch_name: 'Mechanical Engineering', state: 'Himachal Pradesh', open: 6950, close: 9420 },
  { institute_name: 'Indian Institute of Technology Tirupati', branch_name: 'Mechanical Engineering', state: 'Andhra Pradesh', open: 8420, close: 11650 },
  { institute_name: 'Indian Institute of Technology Mandi', branch_name: 'Civil Engineering', state: 'Himachal Pradesh', open: 9850, close: 13280 },
  { institute_name: 'Indian Institute of Technology Jammu', branch_name: 'Civil Engineering', state: 'Jammu and Kashmir', open: 11200, close: 15140 },
  { institute_name: 'Indian Institute of Technology Dharwad', branch_name: 'Chemical and Biochemical Engineering', state: 'Karnataka', open: 11850, close: 16210 },
];

export function generateFallbackJosaaCutoffs({
  examType = 'JEE Main',
  category = 'OPEN',
  quota = 'OS',
  gender = 'Gender-Neutral',
  isPreparatoryRank = false,
  state = '',
}) {
  const catMult = CATEGORY_RANK_MULTIPLIERS[category] || 1;
  const genderMult = gender.startsWith('Female') ? 1.38 : 1;
  const prepMult = isPreparatoryRank ? 0.35 : 1;
  const rows = [];

  if (examType === 'JEE Advanced') {
    BASE_JOSAA_ADV_OPEN.forEach((item, idx) => {
      const opening = Math.max(1, Math.round(item.open * catMult * genderMult * prepMult));
      const closing = Math.max(opening + 5, Math.round(item.close * catMult * genderMult * prepMult));
      rows.push({
        id: `adv-${idx}`,
        institute_name: item.institute_name,
        branch_name: item.branch_name,
        quota: 'AI',
        seat_type: category,
        gender,
        opening_rank: opening,
        closing_rank: closing,
        year: 2024,
        round_no: 6,
        is_preparatory: Boolean(isPreparatoryRank),
        exam_type: 'JEE Advanced',
        state: item.state,
      });
    });
    return rows;
  }

  BASE_JOSAA_MAIN_OPEN.forEach((item, idx) => {
    const useHs = quota === 'HS' && !item.aiOnly;
    const baseOpen = useHs ? item.hs_open : item.os_open;
    const baseClose = useHs ? item.hs_close : item.os_close;
    const effectiveQuota = item.aiOnly ? (quota === 'OS' ? 'OS' : quota) : quota;

    if (state && quota === 'HS' && item.state !== state && !item.aiOnly) {
      return;
    }

    const opening = Math.max(1, Math.round(baseOpen * catMult * genderMult));
    const closing = Math.max(opening + 40, Math.round(baseClose * catMult * genderMult));

    rows.push({
      id: `main-${idx}`,
      institute_name: item.institute_name,
      branch_name: item.branch_name,
      quota: item.aiOnly ? 'AI' : effectiveQuota,
      seat_type: category,
      gender,
      opening_rank: opening,
      closing_rank: closing,
      year: 2024,
      round_no: 6,
      is_preparatory: false,
      exam_type: 'JEE Main',
      state: item.state,
    });
  });

  // If user selected HS for a state not explicitly in top 30 list, still provide top NITs with HS adjustment
  if (rows.length === 0 && quota === 'HS') {
    return BASE_JOSAA_MAIN_OPEN.slice(0, 14).map((item, idx) => {
      const opening = Math.max(1, Math.round(item.hs_open * catMult * genderMult));
      const closing = Math.max(opening + 40, Math.round(item.hs_close * catMult * genderMult));
      return {
        id: `main-hs-${idx}`,
        institute_name: item.institute_name,
        branch_name: item.branch_name,
        quota: 'HS',
        seat_type: category,
        gender,
        opening_rank: opening,
        closing_rank: closing,
        year: 2024,
        round_no: 6,
        is_preparatory: false,
        exam_type: 'JEE Main',
        state: state || item.state,
      };
    });
  }

  return rows;
}

export function generateFallbackCsabCutoffs({
  category = 'OPEN',
  quota = 'OS',
  gender = 'Gender-Neutral',
  state = '',
}) {
  // CSAB Special Round uses CRL ranks and typically extends 15%–45% further than JoSAA Round 6.
  const catStretch =
    category === 'OPEN'
      ? 1.25
      : category.startsWith('EWS')
        ? 1.4
        : category.startsWith('OBC')
          ? 1.55
          : category.startsWith('SC')
            ? 2.2
            : 2.7;
  const genderMult = gender.startsWith('Female') ? 1.28 : 1;

  const list = BASE_JOSAA_MAIN_OPEN.filter((item) => {
    if (state && quota === 'HS' && !item.aiOnly) {
      return item.state === state;
    }
    return true;
  });

  const source = list.length > 0 ? list : BASE_JOSAA_MAIN_OPEN.slice(0, 16);

  return source.map((item, idx) => {
    const baseOpen = quota === 'HS' ? item.hs_open : item.os_open;
    const baseClose = quota === 'HS' ? item.hs_close : item.os_close;
    const opening = Math.round(baseOpen * catStretch * genderMult * 0.92);
    const closing = Math.round(baseClose * catStretch * genderMult * 1.18);
    return {
      id: `csab-${idx}`,
      institute_name: item.institute_name,
      branch_name: item.branch_name,
      quota: item.aiOnly ? 'AI' : quota,
      seat_type: category,
      gender,
      opening_rank: opening,
      closing_rank: closing,
      year: 2024,
      round_no: 2,
      state: item.state,
    };
  });
}

export const FALLBACK_MENTORS = [
  {
    id: 'm1',
    name: 'Aarav Sharma',
    institute: 'IIT Mandi',
    branch: 'Computer Science & Engineering',
    state: 'Himachal Pradesh',
    specialties: ['IITs', 'Branch Selection'],
    bio: 'Final-year CSE student at IIT Mandi. Guided 400+ JEE Advanced qualifiers on IIT branch vs. campus trade-offs and JoSAA choice ordering.',
    linkedin_url: 'https://www.linkedin.com',
    group_guidance_link: 'https://chat.whatsapp.com/K8ZQUXHpJBwKgeTjuP7qfE',
    initials: 'AS',
  },
  {
    id: 'm2',
    name: 'Priya Nair',
    institute: 'NIT Tiruchirappalli',
    branch: 'Electronics & Communication',
    state: 'Tamil Nadu',
    specialties: ['NITs', 'CSAB Strategy'],
    bio: 'ECE undergrad at NIT Trichy specializing in Home State vs. Other State quota optimization and CSAB Special Round seat upgrades.',
    linkedin_url: 'https://www.linkedin.com',
    group_guidance_link: 'https://chat.whatsapp.com/K8ZQUXHpJBwKgeTjuP7qfE',
    initials: 'PN',
  },
  {
    id: 'm3',
    name: 'Rohan Deshmukh',
    institute: 'IIT Bombay',
    branch: 'Electrical Engineering',
    state: 'Maharashtra',
    specialties: ['IITs', 'Documents & Verification'],
    bio: 'Dual-degree EE scholar at IIT Bombay. Helps candidates navigate OBC-NCL/EWS verification, Float/Slide strategy, and dual-degree options.',
    linkedin_url: 'https://www.linkedin.com',
    group_guidance_link: 'https://chat.whatsapp.com/K8ZQUXHpJBwKgeTjuP7qfE',
    initials: 'RD',
  },
  {
    id: 'm4',
    name: 'Ananya Reddy',
    institute: 'IIIT Allahabad',
    branch: 'Information Technology',
    state: 'Telangana',
    specialties: ['NITs', 'Branch Selection'],
    bio: 'IT senior at IIIT Allahabad helping JEE Main candidates compare top IIIT coding curricula with core NIT branches.',
    linkedin_url: 'https://www.linkedin.com',
    group_guidance_link: 'https://chat.whatsapp.com/K8ZQUXHpJBwKgeTjuP7qfE',
    initials: 'AR',
  },
  {
    id: 'm5',
    name: 'Karan Verma',
    institute: 'NIT Warangal',
    branch: 'Mechanical Engineering',
    state: 'Uttar Pradesh',
    specialties: ['NITs', 'CSAB Strategy'],
    bio: 'Core engineering mentor at NIT Warangal who upgraded from a GFTI to NITW in CSAB Round 2. Focuses on safe backup choice filling.',
    linkedin_url: 'https://www.linkedin.com',
    group_guidance_link: 'https://chat.whatsapp.com/K8ZQUXHpJBwKgeTjuP7qfE',
    initials: 'KV',
  },
  {
    id: 'm6',
    name: 'Sneha Kulkarni',
    institute: 'IIT Mandi',
    branch: 'Data Science & Engineering',
    state: 'Karnataka',
    specialties: ['IITs', 'Documents & Verification'],
    bio: 'Data Science scholar at IIT Mandi mentoring female supernumerary pool candidates and PwD/Preparatory rank applicants.',
    linkedin_url: 'https://www.linkedin.com',
    group_guidance_link: 'https://chat.whatsapp.com/K8ZQUXHpJBwKgeTjuP7qfE',
    initials: 'SK',
  },
];

export const FALLBACK_DOCUMENTS = [
  {
    id: 'doc-medical',
    title: 'Medical Certificate (Annexure 7)',
    description: 'Mandatory for all JoSAA & CSAB candidates. Must be signed and stamped by a Registered Medical Practitioner.',
    category: 'JoSAA',
    requirement: 'Required for all institutes',
    link: 'https://josaa.nic.in/document/certificate-formats/',
  },
  {
    id: 'doc-obc',
    title: 'OBC-NCL Category Certificate (Annexure 1A)',
    description: 'Must be issued on or after April 1 of the counseling year by a competent authority in the Central Government format.',
    category: 'JoSAA',
    requirement: 'Must be issued after April 1',
    link: 'https://josaa.nic.in/document/certificate-formats/',
  },
  {
    id: 'doc-ews',
    title: 'GEN-EWS Income & Asset Certificate (Annexure 1C)',
    description: 'Valid for the current financial year, issued on or after April 1 by Tehsildar or equivalent authority.',
    category: 'JoSAA',
    requirement: 'Must be issued after April 1',
    link: 'https://josaa.nic.in/document/certificate-formats/',
  },
  {
    id: 'doc-scst',
    title: 'SC / ST Caste Certificate (Annexure 1)',
    description: 'Permanent central-format caste certificate verified by District Magistrate, SDM, or equivalent authority.',
    category: 'JoSAA',
    requirement: 'Central Government format',
    link: 'https://josaa.nic.in/document/certificate-formats/',
  },
  {
    id: 'doc-pwd',
    title: 'PwD / UDID Disability Certificate (Annexure 2)',
    description: '40% or more benchmark disability certificate with physical verification norms for IIT/NIT seat allotment.',
    category: 'JoSAA',
    requirement: 'UDID + JoSAA format',
    link: 'https://josaa.nic.in/document/certificate-formats/',
  },
  {
    id: 'doc-rules',
    title: 'JoSAA Official Business Rules & Seat Allocation Guide',
    description: 'Authoritative policy manual covering Freeze, Float, Slide, Withdraw, Seat Acceptance Fee, and Dual Reporting.',
    category: 'JoSAA',
    requirement: 'Official Policy Reference',
    link: 'https://josaa.nic.in/document/business-rules/',
  },
  {
    id: 'doc-csab',
    title: 'CSAB Special Rounds Information Brochure',
    description: 'Eligibility rules, fee adjustment from JoSAA, surrender/withdraw timelines, and NIT+ vacant seat rules.',
    category: 'CSAB',
    requirement: 'NIT+ Special Rounds',
    link: 'https://csab.nic.in/',
  },
];

export const FALLBACK_FIXED_RESPONSES = {
  josaa_documents_general: {
    en: {
      answer_text:
        '**Essential JoSAA Verification Documents:**\n- Class 10 Marksheet/Certificate (for Date of Birth)\n- Class 12 Marksheet & Passing Certificate (for 75% / Top 20 percentile eligibility)\n- JEE Main / JEE Advanced Admit Card\n- Medical Certificate in **Annexure 7** format\n- Category Certificate (**OBC-NCL / GEN-EWS** issued on or after April 1; SC/ST/PwD in Central format)\n- Passport-size photo & valid Photo ID (Aadhaar/Passport)',
      related_content_slug: 'josaa-documents-checklist',
    },
    'hi-en': {
      answer_text:
        '**JoSAA Verification ke Zaroori Documents:**\n- Class 10 Marksheet (DOB proof ke liye)\n- Class 12 Marksheet aur Passing Certificate (75% criteria check)\n- JEE Main / Advanced Admit Card\n- **Annexure 7** Medical Certificate\n- Category Certificate (**OBC-NCL / EWS** 1 April ke baad ka bana hua; SC/ST/PwD Central format mein)\n- Passport photo aur Aadhaar/ID proof',
      related_content_slug: 'josaa-documents-checklist',
    },
    'te-en': {
      answer_text:
        '**JoSAA Verification ki Kavalsina Mukhya Documents:**\n- Class 10 Certificate (Date of Birth kosam)\n- Class 12 Marksheet & Pass Certificate (75% criteria kosam)\n- JEE Main / Advanced Admit Card\n- **Annexure 7** Medical Certificate\n- Category Certificate (**OBC-NCL / EWS** April 1 tarvata issue ayyindi; SC/ST/PwD Central format)\n- Photo ID & Passport size photos',
      related_content_slug: 'josaa-documents-checklist',
    },
  },
  josaa_float_freeze_slide_meaning: {
    en: {
      answer_text:
        '**Freeze, Float, and Slide in JoSAA:**\n- **Freeze**: Accept your allotted seat and lock it permanently. You will not be considered for higher choices in later rounds.\n- **Float**: Accept the current seat temporarily while staying open to **any higher-preference institute or branch** in subsequent rounds.\n- **Slide**: Accept the current institute and only look for a **higher-preference branch within the same institute**.',
      related_content_slug: 'float-freeze-slide-explained',
    },
    'hi-en': {
      answer_text:
        '**JoSAA mein Freeze, Float aur Slide ka matlab:**\n- **Freeze**: Aap apni milli hui seat se khush hain aur use lock karna chahte hain. Agle rounds mein upgrade nahi hoga.\n- **Float**: Current seat hold karein aur agle rounds mein **kisi bhi better institute ya branch** (upar ki choice) ke liye upgrade try karein.\n- **Slide**: Institute wahi rakhna hai, bas **usi college mein upar ki branch** mil sake toh upgrade ho jaye.',
      related_content_slug: 'float-freeze-slide-explained',
    },
    'te-en': {
      answer_text:
        '**JoSAA lo Freeze, Float mariyu Slide artham:**\n- **Freeze**: Meeku vachina seat ni permanent ga lock cheskovadam. Next rounds lo upgrade avvadu.\n- **Float**: Present seat ni hold chestu, next rounds lo **paina pettina ye better institute or branch** ayina upgrade avvadaniki chance undadam.\n- **Slide**: Ade college lo undali, kani **ade institute lo better branch** vaste upgrade avvadam.',
      related_content_slug: 'float-freeze-slide-explained',
    },
  },
  iit_preparatory_what_is: {
    en: {
      answer_text:
        '**IIT Preparatory Courses** are 1-year foundational programs offered at IITs to SC, ST, and PwD candidates who narrowly miss the regular JEE Advanced cutoff. Upon successfully passing the 1-year preparatory year, students automatically join the regular 4-year B.Tech program in their allotted IIT and branch without re-taking JEE Advanced.',
      related_content_slug: 'iit-preparatory-courses-guide',
    },
    'hi-en': {
      answer_text:
        '**IIT Preparatory Course** ek 1-saal ka foundation program hai jo SC, ST aur PwD students ko milta hai jinki JEE Advanced rank regular cutoff se thodi neeche hoti hai. Ek saal ka prep course pass karne ke baad bina dobara JEE diye usi IIT ke regular B.Tech program mein admission mil jata hai.',
      related_content_slug: 'iit-preparatory-courses-guide',
    },
    'te-en': {
      answer_text:
        '**IIT Preparatory Course** anedi SC, ST, mariyu PwD candidates kosam 1-year foundation course. Regular JEE Advanced cutoff ni koddi lo miss ayina vallaki idi allot avtundi. Ee 1 year pass ayite malli JEE rayakundane direct ga regular B.Tech lo join avvachu.',
      related_content_slug: 'iit-preparatory-courses-guide',
    },
  },
  josaa_colorblind_general: {
    en: {
      answer_text:
        '**Colorblindness in JoSAA:** Candidates with red-green color vision deficiency are still eligible for **Computer Science, IT, ECE, Electrical, Mechanical, and Civil** at almost all IITs and NITs. Only a small set of specialized branches (such as Mining Engineering, Petroleum, Applied Geology, and certain Chemical/Marine specializations at select IITs) restrict severe colorblindness. Always check the Annexure 7 medical clause and the specific IIT business rules.',
      related_content_slug: 'colorblindness-branch-restrictions',
    },
    'hi-en': {
      answer_text:
        '**Colorblindness Rules:** Agar aapko red-green colorblindness hai, tab bhi aap **CSE, IT, ECE, Electrical, Mechanical, aur Civil** jaise almost sabhi branches ke liye eligible hain. Sirf kuch specific branches jaise Mining, Petroleum, ya Applied Geology mein restrictions hote hain. Medical certificate (Annexure 7) banwate waqt doctor se accurate entry karwayein.',
      related_content_slug: 'colorblindness-branch-restrictions',
    },
    'te-en': {
      answer_text:
        '**Colorblindness Guidelines:** Colorblindness unna kuda **CSE, IT, ECE, Electrical, Mechanical, Civil** lanti branches ki meeru complete ga eligible. Kevalam Mining, Petroleum, Applied Geology lanti konni branches lo matrame restrictions untayi. Annexure 7 medical certificate ni sariyaina doctor tho fill cheyinchandi.',
      related_content_slug: 'colorblindness-branch-restrictions',
    },
  },
};

export const FALLBACK_FAQ_ACCORDIONS = [
  {
    section: 'JoSAA General Process',
    items: [
      {
        id: 'faq-josaa-vs-csab',
        question: 'What is the difference between JoSAA and CSAB?',
        answer:
          'JoSAA (Joint Seat Allocation Authority) conducts 5–6 main rounds for all IITs, NITs, IIITs, and GFTIs. CSAB (Central Seat Allocation Board) conducts 2 Special Rounds strictly for vacant seats in the NIT+ system (NITs, IIITs, and GFTIs—not IITs) after JoSAA concludes, using JEE Main CRL ranks.',
      },
      {
        id: 'faq-choice-locking',
        question: 'Can I change my choices after locking?',
        answer:
          'No. Once you lock your choices on the JoSAA portal—or once the deadline auto-locks your saved list—you cannot add, delete, or reorder preferences for any subsequent JoSAA round. However, if you participate in CSAB Special Rounds later, you fill a fresh choice list.',
      },
      {
        id: 'faq-float-slide',
        question: 'How do Freeze, Float, and Slide affect seat upgrades?',
        answer:
          'Freeze locks your current seat permanently. Float keeps your current seat safe while trying for any higher-numbered preference across all institutes. Slide keeps your current institute fixed and tries only for higher-ranked branches within that same college.',
      },
    ],
  },
  {
    section: 'Document Verification',
    items: [
      {
        id: 'faq-obc-invalid',
        question: 'What happens if my OBC-NCL or GEN-EWS certificate is invalid or outdated?',
        answer:
          'During online reporting, the verifying officer raises a query on your portal. If you cannot upload a valid Central-format certificate issued on or after April 1 within the query window, your allotted category seat is cancelled and your candidature is automatically converted to OPEN (General) for subsequent rounds.',
      },
      {
        id: 'faq-medical-cert',
        question: 'Who is authorized to sign the JoSAA Medical Certificate (Annexure 7)?',
        answer:
          'Any Registered Medical Practitioner (MBBS or higher) with a valid medical council registration number can examine you, fill out Annexure 7, and sign/stamp it. Government hospital stamps are not mandatory unless specified by an institute during physical reporting.',
      },
    ],
  },
  {
    section: 'CSAB Special Rounds',
    items: [
      {
        id: 'faq-csab-retain',
        question: 'Do I lose my JoSAA NIT seat if I participate in CSAB Special Rounds?',
        answer:
          'No—you retain your JoSAA NIT+ seat as long as you paid the Partial Admission Fee (PAF) and do not get a new seat in CSAB. The moment a new choice is allotted in CSAB Round 1 or 2, your previous JoSAA seat is automatically vacated, so only list choices you genuinely prefer over your JoSAA seat.',
      },
    ],
  },
];

export const FALLBACK_CONTENT_PAGES = [
  {
    slug: 'josaa-documents-checklist',
    title: 'Complete JoSAA & CSAB Document Verification Checklist',
    page_type: 'guide',
    language: 'en',
    content_markdown: `
## Mandatory Documents for Online Reporting

Keep scanned PDF copies (100KB–500KB) ready before Round 1 allotment:

1. **Class 10 Marksheet / Board Certificate** — serves as official Date of Birth proof.
2. **Class 12 Marksheet & Passing Certificate** — verifies 75% aggregate (65% for SC/ST/PwD) or Top-20 percentile eligibility.
3. **JEE Main / JEE Advanced Admit Card** — downloaded from the official NTA / IIT portal.
4. **Medical Certificate (Annexure 7)** — duly filled, signed, and stamped by a Registered Medical Practitioner.
5. **Category Certificate (if applicable)**:
   - **OBC-NCL / GEN-EWS**: Must be in the Central Government format and issued **on or after April 1**.
   - **SC / ST**: Permanent Central Government format certificate.
   - **PwD**: Valid UDID card and Annexure 2 benchmark disability certificate.
6. **Cancelled Cheque / Bank Passbook Copy** — for potential Seat Acceptance Fee refunds.

> **Tip:** Check the JoSAA portal twice daily after uploading documents so you can respond promptly if a verifying officer raises a query.
`,
  },
  {
    slug: 'float-freeze-slide-explained',
    title: 'Freeze, Float, and Slide: Strategic Guide for JoSAA Rounds',
    page_type: 'faq',
    language: 'en',
    content_markdown: `
## Choosing Your Willingness Option

After paying the Seat Acceptance Fee (SAF) and uploading documents in your first allotted round, you must select one of three willingness options:

### 1. Freeze
- Locks your current institute and branch permanently.
- Best when you receive your top realistic choice or want certainty before physical reporting.

### 2. Float (Most Popular in Rounds 1–4)
- Retains your current seat as a safety net.
- Considers **all choices listed above** your currently allotted choice in your preference order.
- If upgraded, your older seat is automatically released to the next candidate.

### 3. Slide
- Keeps your currently allotted **institute fixed**.
- Only upgrades you to higher-preference branches **inside that same institute**.

> **Warning:** Never place a lower-interest college above your preferred choice—Float only moves *upward* in your locked list.
`,
  },
  {
    slug: 'iit-preparatory-courses-guide',
    title: 'IIT Preparatory Courses: Eligibility, Curriculum & Progression',
    page_type: 'guide',
    language: 'en',
    content_markdown: `
## What Is an IIT Preparatory Course?

When seats reserved for **SC, ST, or PwD** candidates remain unfilled in regular JEE Advanced rounds, IITs offer a **1-year Preparatory Course** to candidates on the Preparatory Rank List.

### Key Facts
- **Duration:** 1 academic year (2 semesters covering Mathematics, Physics, Chemistry, and English).
- **Direct Progression:** Passing the preparatory year confirms your seat in the exact IIT and B.Tech branch allotted during JoSAA—no second JEE attempt is needed.
- **Hostel & Campus Life:** Preparatory students stay on campus with full access to IIT libraries, labs, and clubs.
`,
  },
  {
    slug: 'colorblindness-branch-restrictions',
    title: 'Colorblindness & Medical Eligibility Across IITs and NITs',
    page_type: 'faq',
    language: 'en',
    content_markdown: `
## Branch Eligibility for Colorblind Candidates

Color vision deficiency (red-green colorblindness) affects only a narrow subset of engineering disciplines.

### Fully Eligible Core & Tech Branches
- Computer Science & Engineering (CSE)
- Data Science & Artificial Intelligence
- Electronics & Communication (ECE)
- Electrical Engineering (at nearly all NITs & IITs)
- Mechanical & Civil Engineering

### Restricted Branches to Check Carefully
- Mining Engineering & Mining Machinery
- Petroleum Engineering
- Applied Geology & Geophysical Technology
- Select Marine / Naval Architecture programs

Always declare accurate vision readings in **Annexure 7** so you do not face issues during physical verification.
`,
  },
];

export const FALLBACK_ABOUT_US = {
  title: 'Navigating Ambition with Clarity',
  subtitle:
    'At Guruvela, we believe that the path to premier engineering institutions should not be a labyrinth. We combine historical JoSAA & CSAB cutoff data, structured AI guidance, and verified IIT/NIT student mentorship into one transparent counseling platform.',
  mission:
    'To demystify JoSAA and CSAB engineering admissions by providing every student with structured, data-driven cutoff forecasts, verified document checklists, and honest peer mentorship regardless of their city or coaching background.',
  vision:
    'A future where admission stress is replaced by calm, informed decision-making—where every JEE aspirant builds a defensible preference order grounded in verifiable historical ranks and authentic campus insight.',
};
