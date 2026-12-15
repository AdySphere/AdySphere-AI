// Mock data for the KYC demo. Field names mirror what a Business Central
// table extension / Dataverse table would expose, so the UI can later be
// wired to real OData / Web API endpoints with minimal renaming.

export type RiskLevel = "Low" | "Medium" | "High";
export type CaseStatus =
  | "Open"
  | "Pending Documents"
  | "In Review"
  | "Pending Approval"
  | "Approved"
  | "Rejected";
export type PartyType = "Individual" | "Business";
export type DocStatus = "Verified" | "Pending" | "Expired" | "Rejected";
export type HitStatus = "Clear" | "Potential Match" | "Confirmed" | "False Positive";

export interface KycDocument {
  id: string;
  type: string;
  number: string;
  issuedBy: string;
  expiry: string;
  status: DocStatus;
}

export interface ScreeningHit {
  id: string;
  list: "Sanctions" | "PEP" | "Adverse Media" | "Watchlist";
  source: string;
  matchedName: string;
  score: number;
  status: HitStatus;
}

export interface Ubo {
  name: string;
  nationality: string;
  ownership: number;
  role: string;
  pep: boolean;
}

export interface HistoryEntry {
  at: string;
  by: string;
  text: string;
}

export interface KycCase {
  no: string;
  customerNo: string;
  name: string;
  type: PartyType;
  country: string;
  industry: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postCode: string;
  dateOfBirthOrInc: string;
  taxId: string;
  status: CaseStatus;
  risk: RiskLevel;
  riskScore: number; // 0-100
  assignedTo: string;
  createdAt: string;
  dueDate: string;
  nextReview: string;
  sourceOfFunds: string;
  expectedVolume: number;
  documents: KycDocument[];
  hits: ScreeningHit[];
  ubos: Ubo[];
  history: HistoryEntry[];
  riskFactors: { factor: string; value: string; weight: number; points: number }[];
}

export const officers = ["A. Mensah", "J. Okafor", "L. Fischer", "R. Patel", "S. Nakamura"];

const riskFactors = (country: number, industry: number, pep: number, product: number, channel: number) => [
  { factor: "Country / Jurisdiction", value: country > 20 ? "High-risk jurisdiction" : country > 10 ? "Medium" : "Low", weight: 30, points: country },
  { factor: "Industry / Occupation", value: industry > 15 ? "Cash-intensive" : industry > 8 ? "Regulated" : "Standard", weight: 20, points: industry },
  { factor: "PEP / Sanctions exposure", value: pep > 15 ? "PEP related" : pep > 0 ? "Potential match" : "None", weight: 25, points: pep },
  { factor: "Product / Service", value: product > 8 ? "Cross-border payments" : "Standard trade account", weight: 15, points: product },
  { factor: "Delivery channel", value: channel > 5 ? "Non face-to-face" : "Face-to-face", weight: 10, points: channel },
];

export const initialCases: KycCase[] = [
  {
    no: "KYC-000124",
    customerNo: "C10450",
    name: "Northwind Metals Trading Ltd.",
    type: "Business",
    country: "United Arab Emirates",
    industry: "Commodity Trading (Base Metals)",
    email: "compliance@northwindmetals.example",
    phone: "+971 4 555 0142",
    address: "Office 1204, Gold Tower, JLT",
    city: "Dubai",
    postCode: "00000",
    dateOfBirthOrInc: "2014-03-11",
    taxId: "TRN 100345678900003",
    status: "In Review",
    risk: "High",
    riskScore: 78,
    assignedTo: "A. Mensah",
    createdAt: "2026-12-02",
    dueDate: "2026-12-18",
    nextReview: "2027-06-18",
    sourceOfFunds: "Trading revenue – aluminium & copper cathodes",
    expectedVolume: 4_500_000,
    documents: [
      { id: "D1", type: "Certificate of Incorporation", number: "DMCC-14-11203", issuedBy: "DMCC Authority", expiry: "—", status: "Verified" },
      { id: "D2", type: "Trade Licence", number: "TL-778201", issuedBy: "DMCC Authority", expiry: "2027-03-10", status: "Verified" },
      { id: "D3", type: "Register of Shareholders", number: "RS-2026-04", issuedBy: "Company Secretary", expiry: "—", status: "Pending" },
      { id: "D4", type: "Audited Financial Statements 2025", number: "AFS-25", issuedBy: "KPMG Lower Gulf", expiry: "—", status: "Pending" },
    ],
    hits: [
      { id: "H1", list: "PEP", source: "Global PEP Database", matchedName: "Omar K. Haddad", score: 91, status: "Potential Match" },
      { id: "H2", list: "Adverse Media", source: "News screening", matchedName: "Northwind Metals", score: 64, status: "Potential Match" },
      { id: "H3", list: "Sanctions", source: "OFAC SDN", matchedName: "—", score: 0, status: "Clear" },
    ],
    ubos: [
      { name: "Omar K. Haddad", nationality: "Jordan", ownership: 55, role: "Director / Shareholder", pep: true },
      { name: "Priya Raman", nationality: "India", ownership: 30, role: "Shareholder", pep: false },
      { name: "Westbay Holdings SPV", nationality: "BVI", ownership: 15, role: "Corporate Shareholder", pep: false },
    ],
    history: [
      { at: "2026-12-02 09:14", by: "System", text: "Case created from customer onboarding request" },
      { at: "2026-12-02 09:15", by: "System", text: "Automated screening run – 2 potential matches" },
      { at: "2026-12-04 14:02", by: "A. Mensah", text: "Requested register of shareholders and audited financials" },
      { at: "2026-12-10 11:30", by: "A. Mensah", text: "Status changed to In Review" },
    ],
    riskFactors: riskFactors(22, 16, 20, 12, 8),
  },
  {
    no: "KYC-000123",
    customerNo: "C10449",
    name: "Helena Brooks",
    type: "Individual",
    country: "United Kingdom",
    industry: "Private Investor",
    email: "h.brooks@mail.example",
    phone: "+44 20 7946 0811",
    address: "14 Marlowe Crescent",
    city: "London",
    postCode: "SW1A 2BB",
    dateOfBirthOrInc: "1981-07-22",
    taxId: "NI QQ 12 34 56 C",
    status: "Approved",
    risk: "Low",
    riskScore: 18,
    assignedTo: "J. Okafor",
    createdAt: "2026-11-25",
    dueDate: "2026-12-05",
    nextReview: "2029-12-04",
    sourceOfFunds: "Salary & investment income",
    expectedVolume: 120_000,
    documents: [
      { id: "D1", type: "Passport", number: "5338****1", issuedBy: "HM Passport Office", expiry: "2031-04-02", status: "Verified" },
      { id: "D2", type: "Proof of Address (Utility bill)", number: "UB-0926", issuedBy: "Thames Water", expiry: "—", status: "Verified" },
    ],
    hits: [{ id: "H1", list: "Sanctions", source: "UN Consolidated", matchedName: "—", score: 0, status: "Clear" }],
    ubos: [],
    history: [
      { at: "2026-11-25 10:00", by: "System", text: "Case created" },
      { at: "2026-12-04 16:41", by: "J. Okafor", text: "Approved – standard due diligence complete" },
    ],
    riskFactors: riskFactors(4, 3, 0, 5, 6),
  },
  {
    no: "KYC-000122",
    customerNo: "C10447",
    name: "Contoso Cables GmbH",
    type: "Business",
    country: "Germany",
    industry: "Manufacturing – Copper Wire",
    email: "finance@contosocables.example",
    phone: "+49 89 1234 5600",
    address: "Industriestraße 42",
    city: "München",
    postCode: "80339",
    dateOfBirthOrInc: "1998-09-01",
    taxId: "DE 811 234 567",
    status: "Pending Approval",
    risk: "Medium",
    riskScore: 46,
    assignedTo: "L. Fischer",
    createdAt: "2026-11-28",
    dueDate: "2026-12-16",
    nextReview: "2028-12-16",
    sourceOfFunds: "Operating revenue",
    expectedVolume: 2_100_000,
    documents: [
      { id: "D1", type: "Handelsregisterauszug", number: "HRB 123456", issuedBy: "Amtsgericht München", expiry: "—", status: "Verified" },
      { id: "D2", type: "Director ID (Personalausweis)", number: "L01X****6", issuedBy: "Stadt München", expiry: "2026-12-30", status: "Verified" },
    ],
    hits: [{ id: "H1", list: "Watchlist", source: "EU Consolidated", matchedName: "Contoso Kabel AG", score: 58, status: "False Positive" }],
    ubos: [
      { name: "Markus Weber", nationality: "Germany", ownership: 62, role: "Geschäftsführer", pep: false },
      { name: "Anja Hoffmann", nationality: "Germany", ownership: 38, role: "Shareholder", pep: false },
    ],
    history: [
      { at: "2026-11-28 08:30", by: "System", text: "Case created" },
      { at: "2026-12-09 13:12", by: "L. Fischer", text: "Watchlist hit marked as False Positive" },
      { at: "2026-12-11 09:05", by: "L. Fischer", text: "Sent for approval to Compliance Manager" },
    ],
    riskFactors: riskFactors(6, 10, 4, 14, 12),
  },
  {
    no: "KYC-000121",
    customerNo: "C10446",
    name: "Rafael Ortega Sánchez",
    type: "Individual",
    country: "Panama",
    industry: "Real Estate Broker",
    email: "rortega@mail.example",
    phone: "+507 6123 4567",
    address: "Calle 50, Torre Global, Piso 22",
    city: "Panama City",
    postCode: "0816",
    dateOfBirthOrInc: "1975-02-03",
    taxId: "8-765-4321",
    status: "Pending Documents",
    risk: "High",
    riskScore: 71,
    assignedTo: "R. Patel",
    createdAt: "2026-12-06",
    dueDate: "2026-12-20",
    nextReview: "2027-06-20",
    sourceOfFunds: "Commission income – property sales",
    expectedVolume: 900_000,
    documents: [
      { id: "D1", type: "Passport", number: "PA****882", issuedBy: "Autoridad de Pasaportes", expiry: "2026-11-30", status: "Expired" },
      { id: "D2", type: "Source of Wealth Declaration", number: "—", issuedBy: "Customer", expiry: "—", status: "Pending" },
    ],
    hits: [{ id: "H1", list: "Adverse Media", source: "News screening", matchedName: "R. Ortega", score: 72, status: "Potential Match" }],
    ubos: [],
    history: [
      { at: "2026-12-06 12:00", by: "System", text: "Case created" },
      { at: "2026-12-07 10:22", by: "R. Patel", text: "Passport expired – requested renewed ID" },
    ],
    riskFactors: riskFactors(24, 18, 10, 10, 9),
  },
  {
    no: "KYC-000120",
    customerNo: "C10445",
    name: "Fabrikam Logistics Pte. Ltd.",
    type: "Business",
    country: "Singapore",
    industry: "Freight & Logistics",
    email: "kyc@fabrikamlogistics.example",
    phone: "+65 6555 0199",
    address: "8 Marina View, #30-01",
    city: "Singapore",
    postCode: "018960",
    dateOfBirthOrInc: "2009-05-19",
    taxId: "UEN 200912345K",
    status: "Open",
    risk: "Medium",
    riskScore: 38,
    assignedTo: "S. Nakamura",
    createdAt: "2026-12-12",
    dueDate: "2026-12-26",
    nextReview: "2028-12-26",
    sourceOfFunds: "Operating revenue",
    expectedVolume: 1_250_000,
    documents: [{ id: "D1", type: "ACRA Business Profile", number: "BP-2026-1102", issuedBy: "ACRA", expiry: "—", status: "Pending" }],
    hits: [],
    ubos: [{ name: "Tan Wei Ling", nationality: "Singapore", ownership: 100, role: "Director / Shareholder", pep: false }],
    history: [{ at: "2026-12-12 15:47", by: "System", text: "Case created" }],
    riskFactors: riskFactors(5, 9, 0, 14, 10),
  },
  {
    no: "KYC-000119",
    customerNo: "C10441",
    name: "Adatum Mining Corp.",
    type: "Business",
    country: "Chile",
    industry: "Mining – Copper Concentrate",
    email: "legal@adatummining.example",
    phone: "+56 2 2345 6789",
    address: "Av. Apoquindo 3000",
    city: "Santiago",
    postCode: "7550000",
    dateOfBirthOrInc: "2001-10-30",
    taxId: "RUT 76.543.210-K",
    status: "Rejected",
    risk: "High",
    riskScore: 84,
    assignedTo: "A. Mensah",
    createdAt: "2026-11-10",
    dueDate: "2026-11-24",
    nextReview: "—",
    sourceOfFunds: "Undisclosed",
    expectedVolume: 7_800_000,
    documents: [{ id: "D1", type: "Certificate of Incorporation", number: "CI-2001-883", issuedBy: "CMF Chile", expiry: "—", status: "Rejected" }],
    hits: [{ id: "H1", list: "Sanctions", source: "EU Consolidated", matchedName: "Adatum Mining Corp.", score: 97, status: "Confirmed" }],
    ubos: [{ name: "Undisclosed nominee", nationality: "Unknown", ownership: 100, role: "Nominee", pep: false }],
    history: [
      { at: "2026-11-10 09:00", by: "System", text: "Case created" },
      { at: "2026-11-11 09:01", by: "System", text: "Sanctions hit confirmed" },
      { at: "2026-11-21 17:20", by: "A. Mensah", text: "Rejected – confirmed sanctions match; SAR filed" },
    ],
    riskFactors: riskFactors(14, 18, 25, 15, 10),
  },
  {
    no: "KYC-000118",
    customerNo: "C10440",
    name: "Mei Chen",
    type: "Individual",
    country: "Hong Kong SAR",
    industry: "Import / Export Owner",
    email: "mei.chen@mail.example",
    phone: "+852 5555 0123",
    address: "Flat 18B, Harbour View Court",
    city: "Hong Kong",
    postCode: "—",
    dateOfBirthOrInc: "1988-12-14",
    taxId: "HKID Z***456(7)",
    status: "In Review",
    risk: "Medium",
    riskScore: 42,
    assignedTo: "S. Nakamura",
    createdAt: "2026-12-08",
    dueDate: "2026-12-17",
    nextReview: "2028-12-17",
    sourceOfFunds: "Business ownership dividends",
    expectedVolume: 380_000,
    documents: [
      { id: "D1", type: "HKID Card", number: "Z***456(7)", issuedBy: "Immigration Dept.", expiry: "—", status: "Verified" },
      { id: "D2", type: "Bank Statement (3 months)", number: "BS-Q4", issuedBy: "HSBC", expiry: "—", status: "Verified" },
    ],
    hits: [{ id: "H1", list: "PEP", source: "Global PEP Database", matchedName: "Chen Mei", score: 55, status: "Potential Match" }],
    ubos: [],
    history: [{ at: "2026-12-08 08:12", by: "System", text: "Case created" }],
    riskFactors: riskFactors(10, 10, 8, 8, 6),
  },
  {
    no: "KYC-000117",
    customerNo: "C10438",
    name: "Tailspin Aluminium S.A.",
    type: "Business",
    country: "Brazil",
    industry: "Aluminium Smelting",
    email: "compliance@tailspinal.example",
    phone: "+55 11 5555 0100",
    address: "Rua Funchal 418",
    city: "São Paulo",
    postCode: "04551-060",
    dateOfBirthOrInc: "1992-04-07",
    taxId: "CNPJ 12.345.678/0001-90",
    status: "Approved",
    risk: "Medium",
    riskScore: 35,
    assignedTo: "L. Fischer",
    createdAt: "2026-11-01",
    dueDate: "2026-11-15",
    nextReview: "2028-11-14",
    sourceOfFunds: "Operating revenue",
    expectedVolume: 3_300_000,
    documents: [
      { id: "D1", type: "Contrato Social", number: "CS-1992-07", issuedBy: "JUCESP", expiry: "—", status: "Verified" },
      { id: "D2", type: "Director Passport", number: "FX****12", issuedBy: "Polícia Federal", expiry: "2027-01-08", status: "Verified" },
    ],
    hits: [],
    ubos: [{ name: "Carla Mendes", nationality: "Brazil", ownership: 70, role: "CEO / Shareholder", pep: false }],
    history: [
      { at: "2026-11-01 10:00", by: "System", text: "Case created" },
      { at: "2026-11-14 12:44", by: "L. Fischer", text: "Approved" },
    ],
    riskFactors: riskFactors(10, 9, 0, 10, 6),
  },
];

export const riskFromScore = (s: number): RiskLevel => (s >= 60 ? "High" : s >= 30 ? "Medium" : "Low");

export const fmtMoney = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
