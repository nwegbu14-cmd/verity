export interface SamplePosting {
  id: string;
  label: string;
  description: string;
  text: string;
}

export const samplePostings: SamplePosting[] = [
  {
    id: 'accessible',
    label: 'Accessible',
    description: 'Strong newcomer-friendly signals',
    text: `Senior Product Designer
Luma Health — Remote (Globally Distributed)
$110,000 – $145,000 USD per year

About Luma Health:
Luma Health is a globally distributed health-tech company building care coordination tools used in 14 countries. Our team of 200 spans North America, Europe, and Latin America. We are an equal opportunity employer and actively welcome applications from newcomers, immigrants, and internationally trained professionals.

Role Overview:
We're hiring a Senior Product Designer to lead design across our patient engagement product suite. This is a fully remote, async-first role — we have no core hours and no office requirement. Work when it works for you.

Responsibilities:
- Own end-to-end design for 2–3 product areas, from discovery through to shipped experiences
- Partner with PMs and engineering to ship patient-facing features in 2-week cycles
- Build and contribute to our global design system
- Present work in async video reviews, written specs, and Figma annotations

What we're looking for:
- A strong portfolio — we care more about what you've built than where you went to school
- Equivalent experience accepted in lieu of a formal degree
- AI-assisted workflow experience (Cursor, v0, or similar tools) is a plus
- Experience working in globally distributed or multicultural teams is beneficial

Benefits:
- Visa sponsorship available for eligible candidates
- Relocation support for newcomers to Canada
- $3,000 CAD learning budget annually
- Mentorship program and structured onboarding with an onboarding buddy
- We support work permits and immigration for the right candidate

We're a newcomers-welcome team. If you're internationally trained and unsure whether to apply — apply.`,
  },
  {
    id: 'nuanced',
    label: 'Nuanced',
    description: 'Mixed signals — worth reviewing',
    text: `Senior Product Manager — Enterprise SaaS
Meridian Software — Remote (Canada)
$130,000 – $160,000 CAD per year

About Meridian:
Meridian Software is a 12-year-old Canadian enterprise SaaS company serving mid-market and enterprise customers across financial services and healthcare. Our platform helps teams manage complex workflows across distributed organizations. We're remote-first and have team members across 4 Canadian provinces.

Role Overview:
We're looking for a Senior Product Manager to own roadmap strategy for our core workflow engine. You'll be working closely with enterprise clients, internal engineering, and our design team.

Responsibilities:
- Define and maintain the product roadmap and OKRs for the workflow engine
- Lead quarterly stakeholder workshops with enterprise customers
- Build strategic alignment across engineering, design, and executive stakeholders
- Communicate product strategy to c-suite and board-level audiences
- Drive product-led growth through scalable systems and governance frameworks
- Facilitate executive communication and cross-functional alignment sessions

What we're looking for:
- 5+ years of product management experience in enterprise software or enterprise SaaS
- Strong ability to facilitate stakeholder management and workshops
- Familiarity with the Canadian enterprise software market is considered an asset
- Bachelor's degree or equivalent work experience
- EST timezone collaboration hours (10am–2pm EST core overlap)
- Experience with AI-assisted tools like Cursor is a plus
- Eligible to work in Canada

We do not currently offer work permit sponsorship.

Benefits:
- Quarterly team offsites (travel required, ~4 days/year)
- Benefits after 3 months
- Home office stipend of $1,500 CAD`,
  },
  {
    id: 'barriers',
    label: 'Barriers',
    description: 'Significant structural restrictions',
    text: `Regulatory Affairs Specialist
Crestview Medical Devices Inc. — Hybrid (Toronto, ON)

About Crestview Medical:
Crestview Medical is a Toronto-based manufacturer of Class II and III medical devices, distributing across Canada and the US. We are a regulated industry employer with compliance, governance, and policy at the centre of our operations.

Role Overview:
We are seeking an experienced Regulatory Affairs Specialist to manage Health Canada submissions, post-market surveillance, and regulatory strategy. This is a hybrid role requiring 3 days per week in our Toronto office.

Responsibilities:
- Prepare and submit 510(k), PMA, and Health Canada applications
- Maintain regulatory compliance documentation and SOPs
- Liaise with Health Canada and FDA contacts directly
- Manage regulatory governance across a portfolio of Class II devices
- Train internal teams on compliance obligations

Requirements:
- Must be a Canadian citizen or permanent resident — this role requires ongoing security and regulatory clearance that cannot be supported for temporary permit holders
- Must be located in Ontario (hybrid, Toronto office 3 days/week)
- Professional designation required: RAC (Regulatory Affairs Certified) or equivalent
- Bilingual in English and French required — our regulatory documentation is dual-language
- Bachelor's degree required in Life Sciences, Pharmacy, Engineering, or related field
- Canadian regulatory experience required — minimum 3 years experience with Health Canada submissions specifically
- This role cannot support work permit sponsorship or immigration assistance`,
  },
];

/** Backward compatibility — the "nuanced" sample as a plain string */
export const samplePosting = samplePostings[1].text;
