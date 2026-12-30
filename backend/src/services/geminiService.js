import { GoogleGenAI } from '@google/genai';

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

function hasRealGeminiKey() {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() !== '' && key.trim() !== 'your_gemini_api_key_here');
}

function getGeminiClient() {
  if (!hasRealGeminiKey()) {
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() });
}

/**
 * Calls Gemini with Google Search Grounding first.
 * If the API key's free-tier quota rejects the googleSearch tool (429 RESOURCE_EXHAUSTED),
 * retries seamlessly using live Gemini without the search tool so real AI responses still work.
 */
async function callGeminiSmart(ai, contents, { temperature = 0.25, useSearch = true } = {}) {
  if (useSearch) {
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents,
        config: {
          tools: [{ googleSearch: {} }],
          temperature
        }
      });
      return { response, usedSearch: true };
    } catch (err) {
      const msg = String(err?.message || '');
      const isQuotaOrToolError =
        msg.includes('429') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        msg.toLowerCase().includes('quota') ||
        msg.toLowerCase().includes('grounding');

      if (!isQuotaOrToolError) {
        throw err;
      }
      console.warn(
        `[SahayPath AI] Search Grounding hit quota/limit on ${GEMINI_MODEL}; retrying live Gemini without googleSearch tool.`
      );
    }
  }

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents,
    config: { temperature }
  });
  return { response, usedSearch: false };
}

/**
 * Resilient JSON extractor: strips markdown code fences and extracts outermost { ... } or [ ... ].
 */
export function extractJSON(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('Empty AI response from Gemini.');
  }

  // Remove markdown fences globally first
  let cleaned = text.trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }

    const firstBracket = cleaned.indexOf('[');
    const lastBracket = cleaned.lastIndexOf(']');
    if (firstBracket !== -1 && lastBracket > firstBracket) {
      return JSON.parse(cleaned.slice(firstBracket, lastBracket + 1));
    }

    throw new Error(`Could not parse valid JSON from Gemini output: ${cleaned.slice(0, 140)}`);
  }
}

/**
 * Dynamic query-aware fallback ONLY used when GEMINI_API_KEY is missing/placeholder.
 * Produces completely distinct schemes depending on state, role, education, income, category, and goal.
 */
function buildDynamicDemoSchemes(filters) {
  const state = (filters.state || 'India').trim();
  const role = (filters.role || 'Student').trim();
  const education = (filters.education || 'Not Applicable').trim();
  const income = (filters.income || 'Below ₹2.5 Lakhs').trim();
  const category = (filters.category || 'All / General').trim();
  const goal = (filters.goal || '').trim();

  const lowerRole = role.toLowerCase();
  const lowerState = state.toLowerCase();
  const lowerGoal = goal.toLowerCase();

  const schemes = [];

  // ---- FARMER / SOLAR / AGRICULTURE ----
  if (
    lowerRole.includes('farmer') ||
    lowerGoal.includes('solar') ||
    lowerGoal.includes('pump') ||
    lowerGoal.includes('agri') ||
    lowerGoal.includes('crop') ||
    lowerGoal.includes('kisan')
  ) {
    schemes.push({
      id: 'pm-kusum-solar-pump',
      name: 'PM-KUSUM Component B & C (Solar Water Pump Subsidy)',
      level: 'Central Govt',
      ministry: 'Ministry of New & Renewable Energy (MNRE)',
      benefitAmount: '60% Direct Capital Subsidy + 30% Collateral-Free Bank Loan (Only 10% Farmer Share)',
      matchScore: '99% MATCH',
      whyYouQualify: `Directly matches your agricultural / solar pump requirement in ${state} as a ${role} with ${income} income.`,
      requiredDocuments: [
        'Aadhaar Card',
        'Land Record / Pattadar Passbook',
        'Bank Account Passbook (DBT Linked)',
        'Self-Declaration of No Existing Grid Pump',
        'Water Source Certificate'
      ],
      deadline: 'Rolling Window via State Nodal Agency',
      officialUrl: 'https://pmkusum.mnre.gov.in/'
    });

    if (lowerState.includes('telangana')) {
      schemes.push({
        id: 'ts-rythu-bharosa-solar',
        name: 'Telangana Rythu Bharosa & TGREDCO Solar Irrigation Support',
        level: 'State Govt',
        ministry: 'Dept. of Agriculture & TGREDCO, Govt. of Telangana',
        benefitAmount: '₹12,000/acre/year Investment Support + Priority Solar Feeder Subsidy',
        matchScore: '97% MATCH',
        whyYouQualify: `Exclusive Telangana state welfare support for ${role} landholders looking for crop input & irrigation cost reduction.`,
        requiredDocuments: [
          'Telangana Dharani Pattadar Passbook',
          'Aadhaar Card',
          'Active Bank Account Details',
          'Crop Sowing Certificate'
        ],
        deadline: 'Seasonal Kharif / Rabi Enrollment',
        officialUrl: 'https://tgredco.telangana.gov.in/'
      });
    } else if (lowerState.includes('andhra')) {
      schemes.push({
        id: 'ap-annadata-sukhibhava',
        name: 'Andhra Pradesh Annadata Sukhibhava & NREDCAP Solar Pump Aid',
        level: 'State Govt',
        ministry: 'Dept. of Agriculture & NREDCAP, Govt. of Andhra Pradesh',
        benefitAmount: 'Up to ₹20,000/year Total Aid + State Solar Irrigation Top-Up',
        matchScore: '96% MATCH',
        whyYouQualify: `Tailored for ${state} farmers pursuing energy-efficient solar irrigation${goal ? ` (${goal})` : ''}.`,
        requiredDocuments: [
          'Webland Adangal / 1B Record',
          'Aadhaar Card',
          'AP Rice Card',
          'Bank Passbook'
        ],
        deadline: 'Ongoing at Rythu Seva Kendram',
        officialUrl: 'https://nredcap.in/'
      });
    } else {
      schemes.push({
        id: `${lowerState.replace(/\s+/g, '-')}-state-solar-agri`,
        name: `${state} State Solar Agricultural Pump & Horticulture Mission`,
        level: 'State Govt',
        ministry: `Department of Agriculture & Energy, Govt. of ${state}`,
        benefitAmount: 'Up to 60%–75% Combined Subsidy on 3HP to 10HP Solar Pumps',
        matchScore: '94% MATCH',
        whyYouQualify: `Matches ${state} domicile farmer criteria seeking solar irrigation and input assistance.`,
        requiredDocuments: [
          `${state} Land Ownership Record`,
          'Aadhaar Card',
          'Farmer Registration ID',
          'Bank Passbook Copy'
        ],
        deadline: 'Check State Agriculture Portal',
        officialUrl: 'https://www.myscheme.gov.in/'
      });
    }

    schemes.push(
      {
        id: 'pm-kisan-samman-nidhi',
        name: 'PM-KISAN Samman Nidhi Yojana',
        level: 'Central Govt',
        ministry: 'Ministry of Agriculture & Farmers Welfare',
        benefitAmount: '₹6,000 / Year (3 Equal ₹2,000 DBT Installments)',
        matchScore: '96% MATCH',
        whyYouQualify: `Available to eligible landholding farmer families in ${state} (${category}).`,
        requiredDocuments: [
          'Aadhaar Card (e-KYC Completed)',
          'Land Mutation / RoR Papers',
          'NPCI-Seeded Bank Account'
        ],
        deadline: 'Open Year-Round (PM-KISAN Portal / CSC)',
        officialUrl: 'https://pmkisan.gov.in/'
      },
      {
        id: 'pm-fasal-bima-kcc',
        name: 'PM Fasal Bima Yojana (PMFBY) & Kisan Credit Card',
        level: 'Central Govt',
        ministry: 'Ministry of Agriculture & Farmers Welfare',
        benefitAmount: 'Full Crop Loss Insurance (Only 1.5%–2% Premium) + 4% Interest Crop Loan',
        matchScore: '92% MATCH',
        whyYouQualify: `Protects ${state} farmers against weather loss while supplying low-interest working capital.`,
        requiredDocuments: [
          'Aadhaar Card',
          'Sowing Certificate / Patwari Record',
          'Bank Account Details',
          'Crop Insurance Application Form'
        ],
        deadline: '31 July (Kharif) / 31 Dec (Rabi)',
        officialUrl: 'https://pmfby.gov.in/'
      }
    );
  }
  // ---- WOMEN ENTREPRENEUR / BUSINESS / LOAN ----
  else if (
    lowerRole.includes('women') ||
    lowerRole.includes('entrepreneur') ||
    lowerRole.includes('msme') ||
    lowerRole.includes('artisan') ||
    lowerGoal.includes('startup') ||
    lowerGoal.includes('business') ||
    lowerGoal.includes('loan')
  ) {
    schemes.push(
      {
        id: 'pm-mudra-yojana',
        name: 'Pradhan Mantri MUDRA Yojana (Shishu / Kishore / Tarun Plus)',
        level: 'Central Govt',
        ministry: 'Ministry of Finance / Dept. of Financial Services',
        benefitAmount: 'Collateral-Free Business Loan ₹50,000 up to ₹20 Lakhs',
        matchScore: '98% MATCH',
        whyYouQualify: `Built for ${role} applicants in ${state} seeking micro-enterprise capital${goal ? ` for "${goal}"` : ''}.`,
        requiredDocuments: [
          'Aadhaar & PAN Card',
          'Business Plan / Equipment Quotation',
          '6-Month Bank Statement',
          'Udyam Registration Certificate'
        ],
        deadline: 'Open Year-Round on JanSamarth Portal',
        officialUrl: 'https://www.jansamarth.in/'
      },
      {
        id: 'stand-up-india-scheme',
        name: 'Stand-Up India Enterprise Financing Scheme',
        level: 'Central Govt',
        ministry: 'SIDBI & Ministry of Finance',
        benefitAmount: '₹10 Lakhs to ₹1 Crore Greenfield Enterprise Composite Loan',
        matchScore: '95% MATCH',
        whyYouQualify: `Priority allocation for women and SC/ST/entrepreneur applicants (${category}) in ${state}.`,
        requiredDocuments: [
          'Identity & Address Proof (Aadhaar/PAN)',
          'Category / Woman Entrepreneur Proof',
          'Detailed Project Report (DPR)',
          'ITR / Financial Projections'
        ],
        deadline: 'Open Year-Round',
        officialUrl: 'https://www.standupmitra.in/'
      },
      {
        id: `${lowerState.replace(/\s+/g, '-')}-msme-incentive`,
        name: `${state} State Industrial & Women MSME Subsidy Scheme`,
        level: 'State Govt',
        ministry: `Department of Industries & Commerce, Govt. of ${state}`,
        benefitAmount: '25%–35% Capital Investment Subsidy + Power Tariff Concession',
        matchScore: '93% MATCH',
        whyYouQualify: `Supports new MSME units and artisan ventures registered in ${state}.`,
        requiredDocuments: [
          'Udyam / MSME Registration',
          `${state} Domicile Proof`,
          'GST / Incorporation Proof',
          'Bank Loan Sanction Letter'
        ],
        deadline: 'Ongoing via State Single Window Portal',
        officialUrl: 'https://www.myscheme.gov.in/'
      },
      {
        id: 'pm-vishwakarma-lakhpati',
        name: 'PM Vishwakarma & Lakhpati Didi Skill-to-Enterprise Program',
        level: 'Central Govt',
        ministry: 'Ministry of MSME / Rural Development',
        benefitAmount: '₹15,000 Toolkit Grant + ₹3 Lakh Collateral-Free Loan at 5% Interest',
        matchScore: '90% MATCH',
        whyYouQualify: `Ideal for ${state} citizens starting trade, craft, or SHG micro-businesses in the ${income} bracket.`,
        requiredDocuments: [
          'Aadhaar Card',
          'Mobile Linked Bank Account',
          'SHG / Trade Self-Declaration',
          'Ration Card'
        ],
        deadline: 'Open Year-Round at CSC Centers',
        officialUrl: 'https://pmvishwakarma.gov.in/'
      }
    );
  }
  // ---- SENIOR CITIZEN / PENSION / HEALTH ----
  else if (
    lowerRole.includes('senior') ||
    lowerGoal.includes('pension') ||
    lowerGoal.includes('health') ||
    lowerGoal.includes('medical')
  ) {
    schemes.push(
      {
        id: 'ayushman-vay-vandana',
        name: 'Ayushman Bharat PM-JAY & Vay Vandana Health Cover',
        level: 'Central Govt',
        ministry: 'National Health Authority (MoHFW)',
        benefitAmount: '₹5,00,000 / Year Free Cashless Hospitalization Cover',
        matchScore: '99% MATCH',
        whyYouQualify: `Provides universal cashless inpatient health security for eligible citizens & seniors in ${state}.`,
        requiredDocuments: [
          'Aadhaar Card (Age Proof)',
          'Ration Card / Family ID',
          'Active Mobile Number for e-KYC'
        ],
        deadline: 'Open Year-Round',
        officialUrl: 'https://beneficiary.nha.gov.in/'
      },
      {
        id: 'nsap-old-age-pension',
        name: 'Indira Gandhi National Old Age Pension Scheme (IGNOAPS)',
        level: 'Central Govt',
        ministry: 'Ministry of Rural Development',
        benefitAmount: 'Monthly Direct Benefit Transfer Pension (Central + State Top-Up)',
        matchScore: '94% MATCH',
        whyYouQualify: `Supports ${state} senior citizens in low-income households (${income}).`,
        requiredDocuments: [
          'Aadhaar Card',
          'Age Verification Certificate',
          'BPL / Income Certificate',
          'Bank / Post Office Passbook'
        ],
        deadline: 'Ongoing via Grama / Ward Office',
        officialUrl: 'https://nsap.nic.in/'
      },
      {
        id: `${lowerState.replace(/\s+/g, '-')}-social-security-pension`,
        name: `${state} State Social Security & Senior Welfare Pension`,
        level: 'State Govt',
        ministry: `Social Welfare Dept., Govt. of ${state}`,
        benefitAmount: '₹2,500 – ₹4,000 / Month Direct Pension + Free Health Card',
        matchScore: '96% MATCH',
        whyYouQualify: `State-level enhanced monthly assistance for ${state} residents (${category}).`,
        requiredDocuments: [
          `${state} Residence Proof`,
          'Aadhaar Card',
          'Income / Ration Card',
          'Bank Passbook'
        ],
        deadline: 'Ongoing at Local Welfare Office',
        officialUrl: 'https://www.myscheme.gov.in/'
      }
    );
  }
  // ---- STUDENT / SCHOLARSHIP / EDUCATION (DEFAULT) ----
  else {
    if (lowerState.includes('andhra')) {
      schemes.push({
        id: 'ap-vidya-deevena-rtf',
        name: 'Jagananna Vidya Deevena (RTF) & Vasathi Deevena (MTF)',
        level: 'State Govt',
        ministry: 'Dept. of Social Welfare, Govt. of Andhra Pradesh',
        benefitAmount: '100% Tuition Fee Reimbursement + ₹20,000/Year Hostel & Mess Grant',
        matchScore: '98% MATCH',
        whyYouQualify: `Directly matches ${education} students domiciled in Andhra Pradesh with family income ${income} (${category}).`,
        requiredDocuments: [
          'AP Income Certificate',
          'Aadhaar e-KYC (Student & Mother)',
          "Mother's Bank Account Passbook",
          'College Bonafide Certificate',
          'AP Rice Card'
        ],
        deadline: 'Ongoing via JnanaBhumi / Grama Sachivalayam',
        officialUrl: 'https://jnanabhumi.ap.gov.in/'
      });
    } else if (lowerState.includes('telangana')) {
      schemes.push({
        id: 'ts-epass-post-matric',
        name: 'Telangana ePASS Post-Matric Scholarship & Tuition Reimbursement',
        level: 'State Govt',
        ministry: 'Dept. of Welfare, Govt. of Telangana',
        benefitAmount: 'Full Tuition Fee Waiver + Monthly Maintenance Allowance',
        matchScore: '97% MATCH',
        whyYouQualify: `Exclusive to ${state} students pursuing ${education} with family income ${income}.`,
        requiredDocuments: [
          'Telangana Income & Caste Certificate (MeeSeva)',
          'Aadhaar Card',
          'SSC / Previous Year Memo',
          'Bonafide Study Certificate',
          'Bank Passbook'
        ],
        deadline: 'Check ePASS Annual Cycle',
        officialUrl: 'https://telanganaepass.cgg.gov.in/'
      });
    } else {
      schemes.push({
        id: `${lowerState.replace(/\s+/g, '-')}-state-scholarship`,
        name: `${state} State Post-Matric & Merit-cum-Means Scholarship`,
        level: 'State Govt',
        ministry: `Department of Higher Education, Govt. of ${state}`,
        benefitAmount: '₹15,000 – ₹60,000 / Year Tuition & Hostel Support',
        matchScore: '95% MATCH',
        whyYouQualify: `Targets ${state} residents pursuing ${education} with family income ${income}.`,
        requiredDocuments: [
          `${state} Domicile Certificate`,
          'Family Income Certificate',
          'Aadhaar Card',
          'Bonafide Certificate',
          'Bank Passbook'
        ],
        deadline: 'Check State e-Scholarship Portal',
        officialUrl: 'https://www.myscheme.gov.in/'
      });
    }

    schemes.push(
      {
        id: 'aicte-pragati-saksham',
        name: 'AICTE Pragati & Saksham Technical Scholarship',
        level: 'Central Govt',
        ministry: 'AICTE / Ministry of Education',
        benefitAmount: '₹50,000 / Annum (Technical Degree & Diploma Support)',
        matchScore: '95% MATCH',
        whyYouQualify: `Matches ${education} learners in ${state} with income ${income}${goal ? ` aiming for "${goal}"` : ''}.`,
        requiredDocuments: [
          'AICTE Enrollment Proof',
          'Income Certificate',
          'Bonafide Certificate',
          '10th & 12th Marksheets',
          'Bank Passbook'
        ],
        deadline: '31 October (Annual NSP Window)',
        officialUrl: 'https://scholarships.gov.in/'
      },
      {
        id: 'nsp-post-matric-central',
        name: 'Central Sector & Post-Matric Scholarship Scheme (NSP)',
        level: 'Central Govt',
        ministry: 'Ministry of Social Justice & Empowerment',
        benefitAmount: '₹12,000 – ₹20,000 / Year Direct Benefit Transfer',
        matchScore: '93% MATCH',
        whyYouQualify: `Open to meritorious ${category} students across ${state} studying ${education}.`,
        requiredDocuments: [
          'Aadhaar Card',
          'Income Certificate (Tahsildar)',
          'Caste / EWS Certificate',
          'Previous Year Marksheet',
          'NPCI-Seeded Bank Account'
        ],
        deadline: '31 October (Annual NSP Cycle)',
        officialUrl: 'https://scholarships.gov.in/'
      },
      {
        id: 'pm-vidyalaxmi-2026',
        name: 'PM-Vidyalaxmi Education Loan & Interest Subvention',
        level: 'Central Govt',
        ministry: 'Department of Higher Education, Govt. of India',
        benefitAmount: 'Collateral-Free Loan + 3% to 100% Interest Subsidy',
        matchScore: '91% MATCH',
        whyYouQualify: `Supports ${education} students in ${state} earning ${income} without requiring family collateral.`,
        requiredDocuments: [
          'Aadhaar & PAN Card',
          'College Admission Letter',
          'Valid Income Certificate',
          'Academic Transcripts'
        ],
        deadline: 'Open Year-Round',
        officialUrl: 'https://pmvidyalaxmi.co.in/'
      }
    );
  }

  return {
    aiSource: 'demo-dynamic',
    isFallback: true,
    researchSummary: `[DEMO DYNAMIC MODE — Add real GEMINI_API_KEY in backend/.env for live Google Search Grounding] Matched ${schemes.length} tailored schemes for ${state} // ${role} // ${education} // Income: ${income}${goal ? ` // Goal: ${goal}` : ''}.`,
    schemes
  };
}

export async function discoverSchemes(filters) {
  const ai = getGeminiClient();
  if (!ai) {
    return buildDynamicDemoSchemes(filters);
  }

  const prompt = `
You are SahayPath, an expert Indian Government Scheme & Scholarship researcher.
Use Google Search Grounding to find currently active, REAL, verified Indian Central Government and State Government schemes/scholarships from official portals (myscheme.gov.in, scholarships.gov.in, jansamarth.in, pmkisan.gov.in, pmc/state portals, mnre.gov.in).

CRITICAL: Tailor EVERY returned scheme specifically to this exact citizen profile. Never return generic student scholarships if the user is a Farmer, Entrepreneur, or Senior Citizen.

Citizen Profile:
- State/UT: ${filters.state}
- Role/Occupation: ${filters.role}
- Education Level: ${filters.education}
- Annual Family Income: ${filters.income}
- Social Category: ${filters.category}
- Specific Goal/Need: ${filters.goal || 'Best matching welfare schemes, subsidies, and financial aid'}

Return STRICT JSON ONLY (no markdown fences, no extra prose outside JSON):
{
  "researchSummary": "2-sentence aerospace telemetry brief summarizing active schemes matched for this exact profile and total potential aid.",
  "schemes": [
    {
      "id": "unique-kebab-case-id",
      "name": "Official Scheme Name",
      "level": "Central Govt" | "State Govt",
      "ministry": "Issuing Ministry or State Department",
      "benefitAmount": "Exact cash benefit, subsidy %, fee waiver, or loan limit",
      "matchScore": "e.g. 98% MATCH",
      "whyYouQualify": "1-2 sentences explaining exactly why THIS profile qualifies",
      "requiredDocuments": ["Doc 1", "Doc 2", "Doc 3", "Doc 4"],
      "deadline": "Current cycle deadline or Ongoing",
      "officialUrl": "https://official-portal-url"
    }
  ]
}
Include 4 to 6 unique, verified schemes mixing Central Govt and ${filters.state} State Govt programs.
`;

  const { response, usedSearch } = await callGeminiSmart(ai, prompt, {
    temperature: 0.25,
    useSearch: true
  });

  const parsed = extractJSON(response.text);
  if (!parsed || !Array.isArray(parsed.schemes) || parsed.schemes.length === 0) {
    throw new Error('Gemini returned an invalid or empty schemes list.');
  }

  return {
    aiSource: usedSearch ? 'gemini-live-search' : 'gemini-live',
    isFallback: false,
    researchSummary:
      parsed.researchSummary ||
      (usedSearch
        ? 'Live AI Research completed via Google Search Grounding.'
        : 'Live AI Research generated by Gemini.'),
    schemes: parsed.schemes.map((s, idx) => ({
      id: s.id || `scheme-${Date.now()}-${idx + 1}`,
      name: s.name || 'Government Scheme',
      level: s.level === 'State Govt' ? 'State Govt' : 'Central Govt',
      ministry: s.ministry || 'Government of India',
      benefitAmount: s.benefitAmount || 'See official portal',
      matchScore: s.matchScore || `${Math.max(88, 98 - idx * 2)}% MATCH`,
      whyYouQualify: s.whyYouQualify || 'Matches your selected citizen profile.',
      requiredDocuments: Array.isArray(s.requiredDocuments)
        ? s.requiredDocuments
        : ['Aadhaar Card', 'Income Certificate'],
      deadline: s.deadline || 'Check official portal',
      officialUrl: s.officialUrl || 'https://www.myscheme.gov.in/'
    }))
  };
}

export async function translateSchemes(schemes, researchSummary, targetLanguage) {
  if (!targetLanguage || targetLanguage === 'English') {
    return { researchSummary, schemes };
  }

  const ai = getGeminiClient();
  if (!ai) {
    const langPrefix = {
      Telugu: '[తెలుగు అనువాదం - Demo Mode]',
      Hindi: '[हिंदी अनुवाद - Demo Mode]',
      Tamil: '[தமிழ் மொழிபெயர்ப்பு - Demo Mode]',
      Kannada: '[ಕನ್ನಡ ಅನುವಾದ - Demo Mode]'
    }[targetLanguage] || `[${targetLanguage}]`;

    return {
      isFallback: true,
      researchSummary: `${langPrefix} ${researchSummary}`,
      schemes: schemes.map((s) => ({
        ...s,
        whyYouQualify: `${langPrefix} ${s.whyYouQualify}`
      }))
    };
  }

  const prompt = `
Translate the following JSON object containing Indian government scheme cards into natural, simple, citizen-friendly ${targetLanguage}.
CRITICAL RULES:
1. Keep ALL JSON keys in English.
2. Keep "id", "level", "matchScore", and "officialUrl" completely UNCHANGED.
3. Translate "researchSummary", "name", "ministry", "benefitAmount", "whyYouQualify", "requiredDocuments" items, and "deadline" into ${targetLanguage}.
4. Return STRICT JSON ONLY.

Input JSON:
${JSON.stringify({ researchSummary, schemes })}
`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      temperature: 0.2,
      responseMimeType: 'application/json'
    }
  });
  const parsed = extractJSON(response.text);
  return {
    isFallback: false,
    researchSummary: parsed.researchSummary || researchSummary,
    schemes: Array.isArray(parsed.schemes) ? parsed.schemes : schemes
  };
}

export async function decodeRejection(rejectionText) {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      isFallback: true,
      reasonSummary: `Demo Analysis: This rejection message ("${rejectionText.slice(0, 90)}") typically indicates an Aadhaar-Bank NPCI seeding mismatch, outdated Income Certificate, or pending e-KYC verification.`,
      severity: 'Fixable within 7–14 days',
      stepsToFix: [
        'Visit your bank branch and request "Aadhaar NPCI DBT Mapping / Seeding" for your active account.',
        'Renew your Income / Caste certificate at your nearest MeeSeva / CSC center if older than 6–12 months.',
        'Log into the scheme portal to re-verify e-KYC and raise a grievance ticket with your Application ID.'
      ],
      helplineTip: 'National Scholarship Helpline: 0120-6619540 | CPGRAMS Portal for formal escalation.'
    };
  }

  const prompt = `
You are an Indian citizen-help expert. A citizen received this cryptic government rejection SMS or notice:
"${rejectionText}"

Explain what it means in plain language and provide a 3-step fix plan.
Return STRICT JSON ONLY:
{
  "reasonSummary": "Clear 2-sentence explanation of why it was rejected",
  "severity": "Easily Fixable | Requires Re-application | Document Mismatch",
  "stepsToFix": ["Step 1", "Step 2", "Step 3"],
  "helplineTip": "Relevant official helpline, portal, or CSC/MeeSeva tip"
}
`;

  const { response } = await callGeminiSmart(ai, prompt, {
    temperature: 0.2,
    useSearch: true
  });
  return extractJSON(response.text);
}

export async function compareSchemes(schemeA, schemeB) {
  const ai = getGeminiClient();
  if (!ai) {
    const docsA = new Set(schemeA.requiredDocuments || []);
    const docsB = new Set(schemeB.requiredDocuments || []);
    const overlap = [...docsA].filter((d) => docsB.has(d));
    const uniqueA = [...docsA].filter((d) => !docsB.has(d));
    const uniqueB = [...docsB].filter((d) => !docsA.has(d));

    return {
      isFallback: true,
      higherPayoutWinner: schemeA.name,
      payoutComparison: `${schemeA.name} (${schemeA.benefitAmount}) vs ${schemeB.name} (${schemeB.benefitAmount}).`,
      documentOverlap: overlap.length > 0 ? overlap : ['Aadhaar Card', 'Bank Passbook'],
      uniqueDocumentsA: uniqueA,
      uniqueDocumentsB: uniqueB,
      canClaimBoth:
        schemeA.level !== schemeB.level
          ? 'Conditional — Verify State/Central Double-Benefit Rules'
          : 'Usually No (Same-Level Double Benefit Prohibited)',
      conflictAnalysis:
        'Most DBT & NSP guidelines prohibit claiming two full tuition reimbursements or duplicate capital subsidies for the same purpose in the same year.',
      recommendation:
        'Prioritize the scheme with higher direct payout/subsidy first and keep shared documents ready for your MeeSeva/CSC visit.'
    };
  }

  const prompt = `
Compare these two Indian government schemes side-by-side:
Scheme A: ${JSON.stringify(schemeA)}
Scheme B: ${JSON.stringify(schemeB)}

Use Google Search Grounding if needed to check Indian double-benefit rules ("Can a citizen claim both?").
Return STRICT JSON ONLY:
{
  "higherPayoutWinner": "Name of scheme with stronger financial value",
  "payoutComparison": "2-sentence comparison of benefits",
  "documentOverlap": ["Shared doc 1", "Shared doc 2"],
  "uniqueDocumentsA": ["Doc only for A"],
  "uniqueDocumentsB": ["Doc only for B"],
  "canClaimBoth": "Yes | No | Conditional",
  "conflictAnalysis": "Clear explanation of double-benefit rules",
  "recommendation": "Practical 1-2 sentence advice"
}
`;

  const { response } = await callGeminiSmart(ai, prompt, {
    temperature: 0.2,
    useSearch: true
  });
  return extractJSON(response.text);
}

export async function analyzeDocument({ fileBuffer, mimeType, fileName, docType }) {
  const ai = getGeminiClient();
  if (!ai) {
    return {
      isFallback: true,
      aiSummary: `Demo Verification for ${fileName} (${docType}): File stored securely in Vault. Add a real GEMINI_API_KEY in backend/.env to run Gemini multimodal OCR & authenticity checks.`,
      eligibilityNotes: `Ready for ${docType} attachment. Ensure the digital barcode/QR code and issuing authority seal are clearly visible.`
    };
  }

  const prompt = `
You are verifying an Indian citizen's uploaded document (${docType}, filename: ${fileName}) for government scheme eligibility.
Return STRICT JSON ONLY:
{
  "aiSummary": "2-3 sentence summary of what the document shows (holder name if visible, certificate type, issuing authority, key income/caste/enrollment values, clarity).",
  "eligibilityNotes": "Eligibility guidance and any expiry/legibility warnings."
}
`;

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: [
      {
        inlineData: {
          data: fileBuffer.toString('base64'),
          mimeType
        }
      },
      prompt
    ],
    config: { temperature: 0.2 }
  });
  const parsed = extractJSON(response.text);
  return {
    isFallback: false,
    aiSummary: parsed.aiSummary || 'Document analyzed successfully.',
    eligibilityNotes: parsed.eligibilityNotes || 'Keep this document ready for portal upload.'
  };
}

const KNOWN_STATES = [
  'Andhra Pradesh',
  'Telangana',
  'Tamil Nadu',
  'Karnataka',
  'Maharashtra',
  'Kerala',
  'Uttar Pradesh',
  'Bihar',
  'Rajasthan',
  'Gujarat',
  'Madhya Pradesh',
  'West Bengal',
  'Odisha',
  'Punjab',
  'Haryana',
  'Delhi',
  'Assam',
  'Jharkhand',
  'Chhattisgarh'
];

function extractFiltersDynamically(text) {
  const lower = (text || '').toLowerCase();

  let state = 'Andhra Pradesh';
  for (const s of KNOWN_STATES) {
    if (lower.includes(s.toLowerCase())) {
      state = s;
      break;
    }
  }
  if (lower.includes('తెలంగాణ') || lower.includes('तेलंगाना')) state = 'Telangana';
  if (lower.includes('ఆంధ్ర') || lower.includes('आंध्र')) state = 'Andhra Pradesh';

  let role = 'Student';
  if (lower.includes('farmer') || lower.includes('agri') || lower.includes('solar') || lower.includes('pump') || lower.includes('రైతు') || lower.includes('किसान')) {
    role = 'Farmer';
  } else if (lower.includes('women') || lower.includes('woman') || lower.includes('entrepreneur') || lower.includes('business') || lower.includes('mudra') || lower.includes('మహిళ')) {
    role = 'Women Entrepreneur';
  } else if (lower.includes('senior') || lower.includes('pension') || lower.includes('old age') || lower.includes('వృద్ధ')) {
    role = 'Senior Citizen';
  } else if (lower.includes('artisan') || lower.includes('msme') || lower.includes('vishwakarma')) {
    role = 'MSME / Artisan';
  } else if (lower.includes('job') || lower.includes('unemployed') || lower.includes('skill')) {
    role = 'Job Seeker / Youth';
  }

  let education = role === 'Student' ? 'Undergraduate (B.Tech / Degree)' : 'Not Applicable';
  if (lower.includes('b.tech') || lower.includes('btech') || lower.includes('engineering') || lower.includes('degree')) {
    education = 'Undergraduate (B.Tech / Degree)';
  } else if (lower.includes('pg') || lower.includes('postgraduate') || lower.includes('m.tech') || lower.includes('phd')) {
    education = 'Postgraduate / PhD';
  } else if (lower.includes('12th') || lower.includes('inter')) {
    education = '12th / Intermediate';
  } else if (lower.includes('10th') || lower.includes('ssc')) {
    education = '10th / SSC';
  } else if (lower.includes('diploma') || lower.includes('iti')) {
    education = 'Diploma / ITI';
  }

  let income = 'Below ₹2.5 Lakhs';
  if (lower.includes('1 lakh')) income = 'Below ₹1 Lakh';
  else if (lower.includes('5 lakh')) income = '₹2.5 Lakhs – ₹5 Lakhs';
  else if (lower.includes('8 lakh')) income = '₹5 Lakhs – ₹8 Lakhs';

  return {
    state,
    role,
    education,
    income,
    goal: text.trim()
  };
}

function buildDynamicFallbackVoiceResponse(text = '') {
  const lower = text.toLowerCase();
  const isTelugu = /[\u0C00-\u0C7F]/.test(text);
  const isHindi = /[\u0900-\u097F]/.test(text);

  let actionType = 'SEARCH_SCHEMES';
  if (lower.includes('document') || lower.includes('vault') || lower.includes('certificate') || lower.includes('డాక్యుమెంట్') || lower.includes('दस्तावेज़')) {
    actionType = 'OPEN_DOCUMENT_VAULT';
  } else if (lower.includes('saved') || lower.includes('bookmark') || lower.includes('meeseva') || lower.includes('సేవ్')) {
    actionType = 'OPEN_SAVED_SCHEMES';
  } else if (lower.includes('translate') || lower.includes('తెలుగు') || lower.includes('हिंदी') || lower.includes('tamil') || lower.includes('kannada')) {
    actionType = 'TRANSLATE_RESULTS';
  }

  const filters = extractFiltersDynamically(text);
  let detectedLanguageCode = 'en-IN';
  let spokenReply = `Telemetry locked. Searching ${filters.state} and Central Government schemes for ${filters.role} (${filters.goal || 'all eligible benefits'}).`;

  if (isTelugu) {
    detectedLanguageCode = 'te-IN';
    spokenReply = `${filters.state} మరియు కేంద్ర ప్రభుత్వ పథకాలను మీ వివరాల ఆధారంగా వెతుకుతున్నాను. దయచేసి స్క్రీన్‌పై చూడండి.`;
  } else if (isHindi) {
    detectedLanguageCode = 'hi-IN';
    spokenReply = `${filters.state} और केंद्र सरकार की योजनाएं आपकी जानकारी के अनुसार खोजी जा रही हैं। कृपया स्क्रीन पर देखें।`;
  }

  return {
    aiSource: 'demo-dynamic',
    transcript: text || 'Audio received (Add GEMINI_API_KEY in backend/.env for live Gemini audio transcription)',
    detectedLanguageCode,
    spokenReply,
    agentAction: {
      type: actionType,
      filters
    }
  };
}

export async function processVoiceAgent({ audioBuffer, mimeType, text, preferredLanguage }) {
  const ai = getGeminiClient();
  if (!ai) {
    return buildDynamicFallbackVoiceResponse(
      text || (preferredLanguage === 'Telugu' ? 'తెలుగు స్కాలర్‌షిప్' : preferredLanguage === 'Hindi' ? 'किसान योजना' : 'Student scholarship')
    );
  }

  const systemPrompt = `
You are SahayPath's Multilingual Voice Command Agent.
Help Indian citizens discover Central & State government schemes, translate results, or open Document Vault / Saved Schemes.

Instructions:
1. If audio is attached, transcribe it accurately in its native script/language (Telugu, Hindi, Tamil, Kannada, Marathi, Bengali, English, or mixed).
2. Detect the exact BCP-47 Indian language code ("te-IN", "hi-IN", "ta-IN", "kn-IN", "mr-IN", "bn-IN", or "en-IN").
3. Reply concisely (1-3 TTS-friendly sentences, NO markdown/asterisks/URLs) in the EXACT SAME language the user spoke or typed.
4. CRITICAL: Dynamically extract the user's EXACT spoken state, role, education, income, and goal from what they actually said. DO NOT hardcode "Andhra Pradesh" or "B.Tech" unless they actually mentioned them!
5. Choose agentAction.type:
   - "SEARCH_SCHEMES" when asking for schemes, subsidies, loans, scholarships, pensions, etc.
   - "TRANSLATE_RESULTS" when asking to translate current schemes.
   - "OPEN_DOCUMENT_VAULT" when asking to upload/verify certificates.
   - "OPEN_SAVED_SCHEMES" when asking to view saved schemes or MeeSeva slip.
   - "NONE" for general greetings/chitchat.

Return STRICT JSON ONLY:
{
  "transcript": "Exact spoken or typed text",
  "detectedLanguageCode": "te-IN" | "hi-IN" | "ta-IN" | "kn-IN" | "en-IN",
  "spokenReply": "Warm concise answer in exact spoken language",
  "agentAction": {
    "type": "SEARCH_SCHEMES" | "TRANSLATE_RESULTS" | "OPEN_DOCUMENT_VAULT" | "OPEN_SAVED_SCHEMES" | "NONE",
    "filters": {
      "state": "Inferred Indian State (default 'Andhra Pradesh' only if unstated)",
      "role": "Inferred Role (Student | Farmer | Women Entrepreneur | Job Seeker / Youth | Senior Citizen | MSME / Artisan)",
      "education": "Inferred Education Level or 'Not Applicable'",
      "income": "Inferred Income Bracket",
      "goal": "Exact spoken goal or keywords"
    },
    "targetLanguage": "English" | "Telugu" | "Hindi" | "Tamil" | "Kannada"
  }
}
`;

  const contents = [];
  if (audioBuffer) {
    contents.push({
      inlineData: {
        data: audioBuffer.toString('base64'),
        mimeType: mimeType || 'audio/webm'
      }
    });
    contents.push(systemPrompt + `\nUI language hint: ${preferredLanguage || 'Auto-detect'}.`);
  } else {
    contents.push(systemPrompt + `\nUser message: "${text}"\nUI language hint: ${preferredLanguage || 'Auto-detect'}.`);
  }

  const { response, usedSearch } = await callGeminiSmart(ai, contents, {
    temperature: 0.25,
    useSearch: true
  });

  const parsed = extractJSON(response.text);
  return {
    aiSource: usedSearch ? 'gemini-live-search' : 'gemini-live',
    transcript: parsed.transcript || text || 'Voice command',
    detectedLanguageCode: parsed.detectedLanguageCode || 'en-IN',
    spokenReply: parsed.spokenReply || 'Processing your request now.',
    agentAction: parsed.agentAction || { type: 'NONE', filters: {} }
  };
}
