/**
 * Jurisdiction Rules Engine
 *
 * Rules are applied AFTER LLM analysis to override flag status
 * based on local laws and regulations.
 *
 * Format:
 * - jurisdiction: US state code (US-CA) or country (CA for Canada)
 * - taxonomy: The clause type this rule applies to
 * - condition: When to apply (always, or based on flag properties)
 * - override: What to change (status, add to rationale)
 * - citation: Legal basis for the rule
 */

export interface JurisdictionRule {
  id: string;
  jurisdiction: string | string[];  // US-CA, US-NY, CA-ON, etc.
  taxonomy: string;                  // NON_COMPETE, IP_OWNERSHIP, etc.
  condition: 'always' | {
    currentStatus?: ('RED' | 'YELLOW' | 'GREEN')[];
    containsKeyword?: string[];
  };
  override: {
    status: 'RED' | 'YELLOW' | 'GREEN';
    appendRationale: string;
  };
  citation: string;
  effectiveDate?: string;  // When law took effect
  expirationDate?: string; // If law sunsets
}

/**
 * JURISDICTION RULES DATABASE
 *
 * To add a new rule:
 * 1. Add entry to JURISDICTION_RULES array
 * 2. Include legal citation
 * 3. Test with sample contract
 */
export const JURISDICTION_RULES: JurisdictionRule[] = [
  // ============================================
  // CALIFORNIA (US-CA)
  // ============================================
  {
    id: 'US-CA-NON_COMPETE-001',
    jurisdiction: 'US-CA',
    taxonomy: 'NON_COMPETE',
    condition: 'always',
    override: {
      status: 'GREEN',
      appendRationale: 'Non-compete clauses are void and unenforceable in California under Business & Professions Code § 16600.',
    },
    citation: 'Cal. Bus. & Prof. Code § 16600',
    effectiveDate: '1872-01-01',
  },
  {
    id: 'US-CA-NON_COMPETE-002',
    jurisdiction: 'US-CA',
    taxonomy: 'NON_SOLICIT_EMPLOYEE',
    condition: 'always',
    override: {
      status: 'GREEN',
      appendRationale: 'Employee non-solicitation agreements are unenforceable in California per recent case law.',
    },
    citation: 'AMN Healthcare v. Aya Healthcare (2018)',
  },

  // ============================================
  // NEW YORK (US-NY)
  // ============================================
  {
    id: 'US-NY-NON_COMPETE-001',
    jurisdiction: 'US-NY',
    taxonomy: 'NON_COMPETE',
    condition: {
      currentStatus: ['RED', 'YELLOW'],
    },
    override: {
      status: 'YELLOW',
      appendRationale: 'NY courts apply strict scrutiny to non-competes. Must be reasonable in time, geography, and scope. Proposed legislation may ban them entirely.',
    },
    citation: 'BDO Seidman v. Hirshberg (1999)',
  },

  // ============================================
  // COLORADO (US-CO)
  // ============================================
  {
    id: 'US-CO-NON_COMPETE-001',
    jurisdiction: 'US-CO',
    taxonomy: 'NON_COMPETE',
    condition: 'always',
    override: {
      status: 'GREEN',
      appendRationale: 'Colorado prohibits non-compete agreements for workers earning below $123,750/year (2024). Highly compensated workers require specific disclosures.',
    },
    citation: 'C.R.S. § 8-2-113',
    effectiveDate: '2022-08-10',
  },

  // ============================================
  // MINNESOTA (US-MN)
  // ============================================
  {
    id: 'US-MN-NON_COMPETE-001',
    jurisdiction: 'US-MN',
    taxonomy: 'NON_COMPETE',
    condition: 'always',
    override: {
      status: 'GREEN',
      appendRationale: 'Minnesota banned non-compete agreements effective July 1, 2023.',
    },
    citation: 'Minn. Stat. § 181.988',
    effectiveDate: '2023-07-01',
  },

  // ============================================
  // NORTH DAKOTA (US-ND)
  // ============================================
  {
    id: 'US-ND-NON_COMPETE-001',
    jurisdiction: 'US-ND',
    taxonomy: 'NON_COMPETE',
    condition: 'always',
    override: {
      status: 'GREEN',
      appendRationale: 'Non-compete agreements are void in North Dakota.',
    },
    citation: 'N.D. Cent. Code § 9-08-06',
  },

  // ============================================
  // OKLAHOMA (US-OK)
  // ============================================
  {
    id: 'US-OK-NON_COMPETE-001',
    jurisdiction: 'US-OK',
    taxonomy: 'NON_COMPETE',
    condition: 'always',
    override: {
      status: 'GREEN',
      appendRationale: 'Oklahoma prohibits non-compete agreements that restrict employment.',
    },
    citation: '15 O.S. § 219A',
  },

  // ============================================
  // WASHINGTON (US-WA)
  // ============================================
  {
    id: 'US-WA-NON_COMPETE-001',
    jurisdiction: 'US-WA',
    taxonomy: 'NON_COMPETE',
    condition: 'always',
    override: {
      status: 'YELLOW',
      appendRationale: 'Washington restricts non-competes for employees earning under $116,593/year (2024). Must be disclosed in writing.',
    },
    citation: 'RCW 49.62',
    effectiveDate: '2020-01-01',
  },

  // ============================================
  // ILLINOIS (US-IL)
  // ============================================
  {
    id: 'US-IL-NON_COMPETE-001',
    jurisdiction: 'US-IL',
    taxonomy: 'NON_COMPETE',
    condition: 'always',
    override: {
      status: 'YELLOW',
      appendRationale: 'Illinois bans non-competes for workers earning under $75,000/year. Requires 14 days to review before signing.',
    },
    citation: '820 ILCS 90 (Illinois Freedom to Work Act)',
    effectiveDate: '2022-01-01',
  },

  // ============================================
  // OREGON (US-OR)
  // ============================================
  {
    id: 'US-OR-NON_COMPETE-001',
    jurisdiction: 'US-OR',
    taxonomy: 'NON_COMPETE',
    condition: 'always',
    override: {
      status: 'YELLOW',
      appendRationale: 'Oregon limits non-competes to 18 months max, requires $113,241+ salary (2024), and 2 weeks written notice.',
    },
    citation: 'ORS 653.295',
  },

  // ============================================
  // CANADA - ONTARIO (CA-ON)
  // ============================================
  {
    id: 'CA-ON-NON_COMPETE-001',
    jurisdiction: 'CA-ON',
    taxonomy: 'NON_COMPETE',
    condition: 'always',
    override: {
      status: 'GREEN',
      appendRationale: 'Ontario banned non-compete clauses for most employees effective October 25, 2021. Only C-suite executives are exempt.',
    },
    citation: 'Working for Workers Act, 2021 (Bill 27)',
    effectiveDate: '2021-10-25',
  },

  // ============================================
  // ARBITRATION RULES
  // ============================================
  {
    id: 'US-CA-ARBITRATION-001',
    jurisdiction: 'US-CA',
    taxonomy: 'ARBITRATION',
    condition: {
      currentStatus: ['YELLOW', 'GREEN'],
    },
    override: {
      status: 'YELLOW',
      appendRationale: 'California law (AB 51) attempted to ban mandatory arbitration for employment claims, though federal preemption issues remain contested.',
    },
    citation: 'Cal. Lab. Code § 432.6 (AB 51)',
  },

  // ============================================
  // TERMINATION / AT-WILL
  // ============================================
  {
    id: 'US-MT-TERMINATION-001',
    jurisdiction: 'US-MT',
    taxonomy: 'TERMINATION',
    condition: 'always',
    override: {
      status: 'YELLOW',
      appendRationale: 'Montana is the only US state without at-will employment. After probation, employers need good cause to terminate.',
    },
    citation: 'Montana Wrongful Discharge from Employment Act',
  },
];

/**
 * Apply jurisdiction rules to a flag
 */
export function applyJurisdictionRules(
  flag: { taxonomy: string; status: string; rationale: string },
  jurisdiction: string
): { status: string; rationale: string; ruleApplied?: string } {
  const applicableRules = JURISDICTION_RULES.filter(rule => {
    // Check jurisdiction match
    const jurisdictions = Array.isArray(rule.jurisdiction)
      ? rule.jurisdiction
      : [rule.jurisdiction];
    if (!jurisdictions.includes(jurisdiction)) return false;

    // Check taxonomy match
    if (rule.taxonomy !== flag.taxonomy) return false;

    // Check effective/expiration dates
    const now = new Date();
    if (rule.effectiveDate && new Date(rule.effectiveDate) > now) return false;
    if (rule.expirationDate && new Date(rule.expirationDate) < now) return false;

    // Check condition
    if (rule.condition === 'always') return true;
    if (rule.condition.currentStatus &&
        !rule.condition.currentStatus.includes(flag.status as any)) return false;

    return true;
  });

  if (applicableRules.length === 0) {
    return { status: flag.status, rationale: flag.rationale };
  }

  // Apply first matching rule (rules are ordered by specificity)
  const rule = applicableRules[0];
  return {
    status: rule.override.status,
    rationale: `${flag.rationale}\n\n📍 Jurisdiction Note: ${rule.override.appendRationale}`,
    ruleApplied: rule.id,
  };
}

/**
 * Get all rules for a jurisdiction (for documentation/transparency)
 */
export function getRulesForJurisdiction(jurisdiction: string): JurisdictionRule[] {
  return JURISDICTION_RULES.filter(rule => {
    const jurisdictions = Array.isArray(rule.jurisdiction)
      ? rule.jurisdiction
      : [rule.jurisdiction];
    return jurisdictions.includes(jurisdiction);
  });
}
