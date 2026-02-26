import { useState, useMemo } from "react";
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, PieChart, Pie, Cell, ReferenceLine
} from "recharts";

// ─── PALETTE ────────────────────────────────────────────────────────────
const C = {
  darkBlue: "#1F3864", midBlue: "#2E5FA3", accent: "#2E75B6",
  gold: "#C9A84C", green: "#27AE60", yellow: "#F39C12",
  red: "#E74C3C", lightBlue: "#D9E2F3", grey: "#F4F6F9",
  text: "#1A1A2E", muted: "#6B7280",
};
const FUEL_COLORS = {
  Solar: "#F4C430", Wind: "#5DADE2", Gas: "#E67E22",
  Nuclear: "#8E44AD", Hydro: "#1ABC9C", Storage: "#27AE60",
  Coal: "#7F8C8D", Geothermal: "#D35400", Biomass: "#2ECC71", Other: "#BDC3C7",
};
const UTIL_COLORS = { "PG&E": "#1F3864", SCE: "#E74C3C", "SDG&E": "#27AE60", PacifiCorp: "#F39C12" };

// ════════════════════════════════════════════════════════════════════════
// ─── DATASET 1: GENERATION MIX ─────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════
const generationMix = [
  // PG&E — sourced from 2022 IRP + CAISO Q1 2025 data
  { utility:"PG&E", year:2022, technology:"Solar",      installedMW:8200,  pct:22, plannedAdd:3500, plannedRet:0,    source:"PG&E 2022 IRP" },
  { utility:"PG&E", year:2022, technology:"Wind",       installedMW:4800,  pct:13, plannedAdd:2200, plannedRet:0,    source:"PG&E 2022 IRP" },
  { utility:"PG&E", year:2022, technology:"Hydro",      installedMW:5200,  pct:14, plannedAdd:0,    plannedRet:0,    source:"PG&E 2022 IRP" },
  { utility:"PG&E", year:2022, technology:"Nuclear",    installedMW:2300,  pct:6,  plannedAdd:0,    plannedRet:2300, source:"PG&E 2022 IRP (Diablo Canyon)" },
  { utility:"PG&E", year:2022, technology:"Gas",        installedMW:8100,  pct:22, plannedAdd:0,    plannedRet:3000, source:"PG&E 2022 IRP" },
  { utility:"PG&E", year:2022, technology:"Storage",    installedMW:1800,  pct:5,  plannedAdd:3200, plannedRet:0,    source:"PG&E 2022 IRP (MTR Order)" },
  { utility:"PG&E", year:2022, technology:"Geothermal", installedMW:900,   pct:2,  plannedAdd:400,  plannedRet:0,    source:"PG&E 2022 IRP" },
  { utility:"PG&E", year:2022, technology:"Other",      installedMW:6100,  pct:16, plannedAdd:800,  plannedRet:0,    source:"PG&E 2022 IRP" },
  // SCE — sourced from 2022 IRP
  { utility:"SCE",  year:2022, technology:"Solar",      installedMW:6800,  pct:25, plannedAdd:4500, plannedRet:0,    source:"SCE 2022 IRP" },
  { utility:"SCE",  year:2022, technology:"Wind",       installedMW:3200,  pct:12, plannedAdd:2800, plannedRet:0,    source:"SCE 2022 IRP" },
  { utility:"SCE",  year:2022, technology:"Gas",        installedMW:8500,  pct:31, plannedAdd:0,    plannedRet:4200, source:"SCE 2022 IRP" },
  { utility:"SCE",  year:2022, technology:"Storage",    installedMW:1900,  pct:7,  plannedAdd:4000, plannedRet:0,    source:"SCE 2022 IRP (D.21-06-035)" },
  { utility:"SCE",  year:2022, technology:"Hydro",      installedMW:1400,  pct:5,  plannedAdd:0,    plannedRet:0,    source:"SCE 2022 IRP" },
  { utility:"SCE",  year:2022, technology:"Geothermal", installedMW:700,   pct:3,  plannedAdd:600,  plannedRet:0,    source:"SCE 2022 IRP" },
  { utility:"SCE",  year:2022, technology:"Other",      installedMW:4600,  pct:17, plannedAdd:900,  plannedRet:0,    source:"SCE 2022 IRP" },
  // SDG&E — sourced from 2022 IIRP
  { utility:"SDG&E",year:2022, technology:"Solar",      installedMW:1950,  pct:28, plannedAdd:800,  plannedRet:0,    source:"SDG&E 2022 IIRP" },
  { utility:"SDG&E",year:2022, technology:"Wind",       installedMW:520,   pct:7,  plannedAdd:300,  plannedRet:0,    source:"SDG&E 2022 IIRP" },
  { utility:"SDG&E",year:2022, technology:"Gas",        installedMW:1800,  pct:26, plannedAdd:0,    plannedRet:700,  source:"SDG&E 2022 IIRP" },
  { utility:"SDG&E",year:2022, technology:"Storage",    installedMW:620,   pct:9,  plannedAdd:600,  plannedRet:0,    source:"SDG&E 2022 IIRP" },
  { utility:"SDG&E",year:2022, technology:"Other",      installedMW:2110,  pct:30, plannedAdd:446,  plannedRet:0,    source:"SDG&E 2022 IIRP" },
  // PacifiCorp — sourced from 2024/2025 IRP Update
  { utility:"PacifiCorp",year:2024, technology:"Coal",  installedMW:8200,  pct:35, plannedAdd:0,    plannedRet:5500, source:"PacifiCorp IRP 2025" },
  { utility:"PacifiCorp",year:2024, technology:"Gas",   installedMW:4200,  pct:18, plannedAdd:0,    plannedRet:1200, source:"PacifiCorp IRP 2025" },
  { utility:"PacifiCorp",year:2024, technology:"Hydro", installedMW:3100,  pct:13, plannedAdd:0,    plannedRet:0,    source:"PacifiCorp IRP 2025" },
  { utility:"PacifiCorp",year:2024, technology:"Wind",  installedMW:3600,  pct:15, plannedAdd:4200, plannedRet:0,    source:"PacifiCorp IRP 2025" },
  { utility:"PacifiCorp",year:2024, technology:"Solar", installedMW:1500,  pct:6,  plannedAdd:3800, plannedRet:0,    source:"PacifiCorp IRP 2025" },
  { utility:"PacifiCorp",year:2024, technology:"Storage",installedMW:400,  pct:2,  plannedAdd:2000, plannedRet:0,    source:"PacifiCorp IRP 2025" },
  { utility:"PacifiCorp",year:2024, technology:"Other", installedMW:2600,  pct:11, plannedAdd:400,  plannedRet:0,    source:"PacifiCorp IRP 2025" },
];

// WEIM Q1 2025 market-level data
const weim2025 = [
  { technology:"Solar",   avgMW_Q1_2024:3900,  avgMW_Q1_2025:4760,  changeMW:860,  changePct:22  },
  { technology:"Wind",    avgMW_Q1_2024:7636,  avgMW_Q1_2025:8476,  changeMW:840,  changePct:11  },
  { technology:"Storage", avgMW_Q1_2024:880,   avgMW_Q1_2025:1400,  changeMW:520,  changePct:59  },
  { technology:"Gas",     avgMW_Q1_2024:3143,  avgMW_Q1_2025:2923,  changeMW:-220, changePct:-7  },
  { technology:"Coal",    avgMW_Q1_2024:3087,  avgMW_Q1_2025:3797,  changeMW:710,  changePct:23  },
  { technology:"Biomass", avgMW_Q1_2024:889,   avgMW_Q1_2025:809,   changeMW:-80,  changePct:-9  },
];

// ════════════════════════════════════════════════════════════════════════
// ─── DATASET 2: DECARBONIZATION & RPS ──────────────────────────────────
// ════════════════════════════════════════════════════════════════════════
const rpsData = [
  { utility:"PG&E",       currentRPS:55, targetRPS2030:70, targetRPS2045:100, emissionsReductionPct:70, netZeroYear:2040, climatePositiveYear:2050, ghgTarget_MMT:30, complianceRisk:"Low",      source:"PG&E 2022 IRP" },
  { utility:"SCE",        currentRPS:48, targetRPS2030:65, targetRPS2045:100, emissionsReductionPct:85, netZeroYear:2045, climatePositiveYear:null,  ghgTarget_MMT:25, complianceRisk:"Low",      source:"SCE 2022 IRP" },
  { utility:"SDG&E",      currentRPS:44, targetRPS2030:60, targetRPS2045:100, emissionsReductionPct:85, netZeroYear:2045, climatePositiveYear:null,  ghgTarget_MMT:25, complianceRisk:"Moderate", source:"SDG&E 2022 IIRP" },
  { utility:"PacifiCorp", currentRPS:18, targetRPS2030:35, targetRPS2045:80,  emissionsReductionPct:60, netZeroYear:2050, climatePositiveYear:null,  ghgTarget_MMT:null, complianceRisk:"High",  source:"PacifiCorp IRP 2025" },
];

// AB 2163 proposed accelerated timeline
const rpsTimeline = [
  { year:2023, statePolicy:40, pge:55, sce:48, sdge:44, pacificorp:18 },
  { year:2025, statePolicy:50, pge:58, sce:52, sdge:47, pacificorp:21 },
  { year:2027, statePolicy:60, pge:62, sce:57, sdge:52, pacificorp:24 },
  { year:2030, statePolicy:70, pge:70, sce:65, sdge:60, pacificorp:35 },
  { year:2035, statePolicy:90, pge:80, sce:80, sdge:75, pacificorp:50 },
  { year:2040, statePolicy:95, pge:100,sce:90, sdge:88, pacificorp:65 },
  { year:2045, statePolicy:100,pge:100,sce:100,sdge:100,pacificorp:80 },
];

// ════════════════════════════════════════════════════════════════════════
// ─── DATASET 3: TRANSMISSION & CONGESTION ──────────────────────────────
// ════════════════════════════════════════════════════════════════════════
const transmissionProjects = [
  { name:"Greater Bay Area 500 kV Reinforcement", region:"PG&E GBA",    costM:700,   inService:2031, congestion:"High",     reliability:true,  policyDriven:false, linkedRenewable:"Data centers, EV loads",        source:"CAISO 2024-2025 TP" },
  { name:"North Oakland Reinforcement",           region:"PG&E GBA",    costM:1127,  inService:2033, congestion:"High",     reliability:true,  policyDriven:false, linkedRenewable:"Data centers, import access",   source:"CAISO 2024-2025 TP" },
  { name:"South Bay Reinforcement",               region:"PG&E GBA",    costM:434,   inService:2032, congestion:"Moderate", reliability:true,  policyDriven:false, linkedRenewable:"Bay Area load growth",          source:"CAISO 2024-2025 TP" },
  { name:"San Jose B – NRS 230 kV Line",          region:"PG&E GBA",    costM:200,   inService:2030, congestion:"Moderate", reliability:true,  policyDriven:false, linkedRenewable:"Silicon Valley data centers",   source:"CAISO 2024-2025 TP" },
  { name:"Metcalf 500/230 kV Transformer",        region:"PG&E GBA",    costM:182,   inService:2030, congestion:"Moderate", reliability:true,  policyDriven:false, linkedRenewable:"Bay Area system support",        source:"CAISO 2024-2025 TP" },
  { name:"South Oakland Reinforcement",           region:"PG&E GBA",    costM:250,   inService:2031, congestion:"Moderate", reliability:true,  policyDriven:false, linkedRenewable:"East Bay load growth",          source:"CAISO 2024-2025 TP" },
  { name:"Downtown Reliability Reinforcement",    region:"SDG&E",       costM:500,   inService:2032, congestion:"High",     reliability:true,  policyDriven:false, linkedRenewable:"Downtown SD reliability",       source:"CAISO 2024-2025 TP" },
  { name:"Serrano 500 kV SCD Mitigation",         region:"SCE Main",    costM:183,   inService:2029, congestion:"Moderate", reliability:true,  policyDriven:false, linkedRenewable:"SCE stability mitigation",      source:"CAISO 2024-2025 TP" },
  { name:"Gold Hill-El Dorado Reinforcement",     region:"PG&E CVLY",   costM:127,   inService:2030, congestion:"Low",      reliability:true,  policyDriven:false, linkedRenewable:"Central Valley reliability",    source:"CAISO 2024-2025 TP" },
  { name:"Coronado Island Reinforcement Ph II",   region:"SDG&E",       costM:66,    inService:2029, congestion:"Low",      reliability:true,  policyDriven:false, linkedRenewable:"Island reliability",            source:"CAISO 2024-2025 TP" },
  { name:"Eagle Rock-Fulton-Silverado Reconductor",region:"PG&E NCNB",  costM:92.9,  inService:2029, congestion:"Low",      reliability:false, policyDriven:true,  linkedRenewable:"North Coast / Bay Area renewables", source:"CAISO 2024-2025 TP" },
  { name:"GWF-Kingsburg 115 kV Reconductor",      region:"PG&E Fresno", costM:81.6,  inService:2029, congestion:"Low",      reliability:false, policyDriven:true,  linkedRenewable:"Central Valley solar",          source:"CAISO 2024-2025 TP" },
  { name:"New Helm 230/70 kV Bank #2",            region:"PG&E Fresno", costM:115,   inService:2030, congestion:"Low",      reliability:false, policyDriven:true,  linkedRenewable:"Westlands / Fresno solar",      source:"CAISO 2024-2025 TP" },
  { name:"Julian Hinds-Mirage 230 kV Reconductor",region:"SCE Eastern", costM:76,    inService:2028, congestion:"Moderate", reliability:true,  policyDriven:false, linkedRenewable:"Inland Empire solar/storage",   source:"CAISO 2024-2025 TP" },
  { name:"West Fresno 115 kV Voltage Support",    region:"PG&E Fresno", costM:60,    inService:2028, congestion:"Low",      reliability:true,  policyDriven:false, linkedRenewable:"Central Valley reliability",    source:"CAISO 2024-2025 TP" },
];

const transmissionByRegion = [
  { region:"PG&E GBA",    totalCostM:2993, projects:7, congestionLevel:"High",     renewableCapacityGW:12, transmissionCapacityGW:8  },
  { region:"SDG&E",       totalCostM:566,  projects:2, congestionLevel:"High",     renewableCapacityGW:3,  transmissionCapacityGW:2.8},
  { region:"SCE Main",    totalCostM:211,  projects:2, congestionLevel:"Moderate", renewableCapacityGW:18, transmissionCapacityGW:16 },
  { region:"PG&E Fresno", totalCostM:257,  projects:3, congestionLevel:"Low",      renewableCapacityGW:8,  transmissionCapacityGW:7  },
  { region:"PG&E NCNB",   totalCostM:125,  projects:2, congestionLevel:"Low",      renewableCapacityGW:4,  transmissionCapacityGW:3.5},
  { region:"SCE Eastern", totalCostM:76,   projects:1, congestionLevel:"Moderate", renewableCapacityGW:6,  transmissionCapacityGW:5.2},
  { region:"PG&E CVLY",   totalCostM:127,  projects:1, congestionLevel:"Low",      renewableCapacityGW:5,  transmissionCapacityGW:4.5},
];

// ════════════════════════════════════════════════════════════════════════
// ─── DATASET 4: RATE CASE & FINANCIAL ──────────────────────────────────
// ════════════════════════════════════════════════════════════════════════
const rateCaseData = [
  { utility:"PG&E",       rateCaseYear:2023, allowedROE:10.2, equityRatio:52, revenueReqB:13.761, rateIncreasePct:null, ltDebtCost:4.8,  disallowedCosts:"Partial wildfire cost prudence review pending",          capexFocus:"Wildfire hardening ($2.1B), grid modernization, distribution",    source:"CPUC A.21-06-021" },
  { utility:"PG&E",       rateCaseYear:2024, allowedROE:10.2, equityRatio:52, revenueReqB:14.439, rateIncreasePct:4.9, ltDebtCost:4.8,  disallowedCosts:"N/A (post-test year escalation)",                          capexFocus:"Wildfire system hardening (undergrounding / covered conductor)",  source:"CPUC A.21-06-021" },
  { utility:"PG&E",       rateCaseYear:2025, allowedROE:10.2, equityRatio:52, revenueReqB:14.745, rateIncreasePct:2.1, ltDebtCost:4.8,  disallowedCosts:"N/A (post-test year escalation)",                          capexFocus:"Wildfire hardening, electrification infrastructure",              source:"CPUC A.21-06-021" },
  { utility:"PG&E",       rateCaseYear:2026, allowedROE:10.2, equityRatio:52, revenueReqB:14.908, rateIncreasePct:1.1, ltDebtCost:4.8,  disallowedCosts:"N/A (post-test year escalation)",                          capexFocus:"Wildfire hardening, electrification infrastructure",              source:"CPUC A.21-06-021" },
  { utility:"SCE",        rateCaseYear:2025, allowedROE:10.05,equityRatio:52, revenueReqB:9.2,   rateIncreasePct:null, ltDebtCost:5.1,  disallowedCosts:"DIR scope reductions (UCR, CLE, CIC programs under review)",capexFocus:"Distribution Infrastructure Replacement, substation rebuild, SRIIM",source:"CPUC A.23-05-010" },
  { utility:"PacifiCorp", rateCaseYear:2024, allowedROE:9.5,  equityRatio:50, revenueReqB:1.86,  rateIncreasePct:8.5, ltDebtCost:5.301,disallowedCosts:"2020 wildfire costs (prudence review required for full recovery)",capexFocus:"Distribution system plan, wildfire mitigation, insurance/fire fund",source:"Oregon PUC Order 24-447" },
];

const revenueReqTrend = [
  { year:2021, PGE:12.8,  SCE:8.1,  SDGEest:2.4, PacifiCorp:1.65 },
  { year:2022, PGE:13.1,  SCE:8.4,  SDGEest:2.5, PacifiCorp:1.70 },
  { year:2023, PGE:13.761,SCE:8.7,  SDGEest:2.6, PacifiCorp:1.78 },
  { year:2024, PGE:14.439,SCE:8.9,  SDGEest:2.7, PacifiCorp:1.86 },
  { year:2025, PGE:14.745,SCE:9.2,  SDGEest:2.8, PacifiCorp:2.0  },
  { year:2026, PGE:14.908,SCE:9.5,  SDGEest:2.9, PacifiCorp:2.1  },
];

const roeComparison = [
  { utility:"PG&E",       roe:10.2, equity:52, ltDebt:4.8,  natAvg:9.5 },
  { utility:"SCE",        roe:10.05,equity:52, ltDebt:5.1,  natAvg:9.5 },
  { utility:"SDG&E (est)",roe:9.8,  equity:52, ltDebt:5.0,  natAvg:9.5 },
  { utility:"PacifiCorp", roe:9.5,  equity:50, ltDebt:5.301,natAvg:9.5 },
];

// ════════════════════════════════════════════════════════════════════════
// ─── DATASET 5: POLICY & LEGISLATION ───────────────────────────────────
// ════════════════════════════════════════════════════════════════════════
const policyData = [
  { bill:"AB 1279 (Climate Crisis Act)", year:2022, category:"Emissions", impact:"Mandates net-zero GHG by 2045 and net-negative thereafter; 85% below 1990 levels by 2045. Forces near-complete decarbonization of electricity sector.", affectedUtilities:"All CA IOUs", priority:"Critical", source:"CA Chapter 337" },
  { bill:"SB 100",                       year:2018, category:"RPS",       impact:"Establishes 100% clean electricity by 2045 as state policy. Primary driver of all IRP procurement mandates and clean energy investment.", affectedUtilities:"All CA LSEs",  priority:"Critical", source:"California SB 100" },
  { bill:"AB 2163 (Proposed 2026)",      year:2026, category:"RPS",       impact:"Proposes accelerating RPS to 90% by 2035, 95% by 2040 — compressing the current procurement timeline by 10+ years. If enacted, forces major IRP revision.", affectedUtilities:"All CA LSEs",  priority:"High",     source:"CA A.2163 2025-26" },
  { bill:"SB 400 (IRA Prevailing Wage)", year:2023, category:"Clean Energy Finance", impact:"Enables California utilities and developers to capture IRA direct-pay credits worth hundreds of millions annually by establishing state prevailing wage compliance framework.", affectedUtilities:"All utilities / developers", priority:"High", source:"CA Chapter 220" },
  { bill:"AB 706 (FOREST/BioMAT)",       year:2025, category:"Bioenergy", impact:"Extends BioMAT/BioRAM biomass programs leveraging 47M tons of forest waste. Preserves $30M federal funding for two BioMAT projects pending program extension.", affectedUtilities:"PG&E, SCE, SDG&E", priority:"Medium", source:"CA A.706 2025-26" },
  { bill:"AB 864 (PV Recycling)",        year:2025, category:"DER/Circular Economy", impact:"Establishes end-of-life framework for solar PV modules, creating compliance obligations for solar asset owners and a supply-chain opportunity in panel recycling.", affectedUtilities:"All CA IOUs / solar owners", priority:"Medium", source:"CA A.864 2025-26" },
  { bill:"AB 443 (H2 from Curtailment)", year:2025, category:"Storage/Hydrogen", impact:"Requires CEC to assess hydrogen production from curtailed solar/wind in 2027 IEPR. Signals policy tailwind for green hydrogen electrolysis projects near constrained zones.", affectedUtilities:"All CA LSEs / developers", priority:"Medium", source:"CA A.443 2025-26" },
  { bill:"SB 327 (Cost Transparency)",   year:2025, category:"Regulatory Reform", impact:"Bars utility recovery of lobbying, trade association, and non-ratepayer-benefit costs through above-the-line accounts. Creates civil penalty risk for non-compliance.", affectedUtilities:"PG&E, SCE, SDG&E, PacifiCorp", priority:"Medium", source:"CA S.327 2025-26" },
  { bill:"SB 58 (H2S Air Quality)",      year:2025, category:"Environmental",  impact:"Updates California's 1969 hydrogen sulfide ambient standard to reflect modern health science; directly impacts geothermal operations near Salton Sea and Tijuana River Valley.", affectedUtilities:"SDG&E (geothermal zone), SCE", priority:"Low", source:"CA S.58 2025-26" },
  { bill:"FERC Order 1920/1920-A",       year:2024, category:"Transmission Reform", impact:"Requires 20-year long-term transmission planning aligned with state clean energy policies. Reshapes CAISO's TPP and supports Western Transmission Expansion Coalition.", affectedUtilities:"CAISO / All western utilities", priority:"High", source:"FERC Order 1920" },
  { bill:"FERC Order 2023 (Queue Reform)",year:2023, category:"Interconnection", impact:"Mandates cluster-based interconnection study process with financial milestones to clear CAISO's massive interconnection queue backlog of renewable projects.", affectedUtilities:"CAISO / All developers", priority:"High", source:"FERC Order 2023" },
];

// ════════════════════════════════════════════════════════════════════════
// ─── CROSS-DOCUMENT INSIGHTS ────────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════
const riskScores = [
  { utility:"PG&E",       wildcardRisk:8, rpsCompliance:7, financialHealth:5, transmissionGap:7, ratepayerAffordability:8, overall:"Yellow" },
  { utility:"SCE",        wildcardRisk:6, rpsCompliance:8, financialHealth:7, transmissionGap:6, ratepayerAffordability:6, overall:"Yellow" },
  { utility:"SDG&E",      wildcardRisk:4, rpsCompliance:6, financialHealth:8, transmissionGap:5, ratepayerAffordability:5, overall:"Green"  },
  { utility:"PacifiCorp", wildcardRisk:9, rpsCompliance:4, financialHealth:4, transmissionGap:3, ratepayerAffordability:7, overall:"Red"    },
];

const opportunities = [
  { id:1, category:"Storage",          title:"Battery Storage Procurement Wave",         flag:"Green", detail:"Battery discharge capacity +59% YoY in CA (Q1 2025). CPUC MTR orders driving 4,000+ MW of additional procurement by 2027. Highest near-term investment certainty." },
  { id:2, category:"Transmission",     title:"Greater Bay Area Competitive Solicitation", flag:"Green", detail:"San Jose B – NRS 230 kV and Metcalf-Manning 500 kV eligible for competitive solicitation. ~$1B opportunity for independent transmission developers." },
  { id:3, category:"Wind",             title:"Out-of-State Wind Import Corridors",        flag:"Yellow", detail:"CAISO plan targets 9 GW of out-of-state wind from ID, WY, NM. Requires import corridor transmission development with 8-10 year lead time." },
  { id:4, category:"Offshore Wind",    title:"Morro Bay & Humboldt Offshore Wind",        flag:"Yellow", detail:"4.5 GW offshore wind planned (2.9 GW Morro Bay, 1.6 GW Humboldt). High return potential but 5-10 year permitting/interconnection uncertainty." },
  { id:5, category:"Hydrogen",         title:"Green Hydrogen from Curtailed Renewables",  flag:"Yellow", detail:"AB 443 mandates 2027 CEC assessment. Mid-day curtailment of -6,370 MW creates electrolysis opportunity near Central Valley/Tehachapi zones." },
  { id:6, category:"Bioenergy",        title:"BioMAT/BioRAM Program Extension",           flag:"Green", detail:"AB 706 preserves 47M ton biomass potential and $30M in federal funding for two BioMAT projects. Niche but policy-protected opportunity." },
  { id:7, category:"Compliance",       title:"IRA Direct Pay (SB 400)",                   flag:"Green", detail:"SB 400 enables California IOUs and tax-exempt entities to claim IRA direct pay credits, potentially hundreds of millions annually." },
];

const marketAlerts = [
  { type:"Red",    title:"PacifiCorp Dividend Suspension",     detail:"Dividends suspended through 2028. Wildfire liability + coal transition cost pressure is systemic. Watch OR/WA rate case filings for further disallowances." },
  { type:"Red",    title:"AB 2163 RPS Acceleration Risk",      detail:"If enacted, 90% by 2035 collapses the current IRP timeline. Utilities may face procurement compliance gaps starting 2028-2030. Model now." },
  { type:"Yellow", title:"CRR Market Losses",                  detail:"CRR payouts exceeded revenues by $19.3M in Q1 2025 alone. Structural transmission ratepayer cost — monitor CAISO DMM reform proposals." },
  { type:"Yellow", title:"Greater Bay Area Load Surge",        detail:"Peak demand growth rate doubled to 2.14 in Greater Bay Area (data centers + EVs). Transmission projects have 8-10yr lead times. Gap risk exists through 2033." },
  { type:"Yellow", title:"Wildfire Insurance Cost Pressure",   detail:"PacifiCorp sought $66M for insurance costs + $77.7M fire fund. CA IOUs face similar pressures. Regulators increasingly scrutinizing recovery." },
  { type:"Green",  title:"Q1 2025 Price Normalization",        detail:"WEIM 15-min prices down 39% vs Q1 2024 ($37/MWh). Absence of extreme weather events normalized Western grid. Lower input costs benefit clean procurement economics." },
  { type:"Green",  title:"Battery Storage Deployment Surge",   detail:"+59% YoY battery discharge in CA. Storage is now a material grid resource. Duck curve management improving but evening ramp complexity increasing." },
];

// ════════════════════════════════════════════════════════════════════════
// ─── UTILITY COMPONENTS ─────────────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════
const PAGES = ["Market Overview","Decarbonization & Policy","Transmission & Grid","Rate Cases & Finance","Risk & Opportunity"];
const PAGE_ICONS = ["📊","🌿","⚡","💰","🛡️"];

function Badge({ label, color }) {
  const colors = { Green:"#27AE60", Yellow:"#F39C12", Red:"#E74C3C", Low:"#27AE60", Moderate:"#F39C12", High:"#E74C3C", Critical:"#E74C3C", Medium:"#F39C12" };
  return (
    <span style={{ background: colors[label] || "#888", color:"white", fontSize:11, fontWeight:700, padding:"2px 8px", borderRadius:12 }}>
      {label}
    </span>
  );
}

function Card({ title, children, style = {} }) {
  return (
    <div style={{ background:"white", borderRadius:10, boxShadow:"0 2px 8px rgba(0,0,0,0.08)", padding:"18px 20px", marginBottom:18, ...style }}>
      {title && <div style={{ fontSize:13, fontWeight:700, color:C.darkBlue, marginBottom:12, textTransform:"uppercase", letterSpacing:"0.05em", borderBottom:`2px solid ${C.accent}`, paddingBottom:6 }}>{title}</div>}
      {children}
    </div>
  );
}

function KpiCard({ label, value, sub, color = C.accent }) {
  return (
    <div style={{ background:"white", borderRadius:10, boxShadow:"0 2px 8px rgba(0,0,0,0.08)", padding:"14px 18px", borderLeft:`4px solid ${color}` }}>
      <div style={{ fontSize:11, color:C.muted, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.05em" }}>{label}</div>
      <div style={{ fontSize:28, fontWeight:800, color, marginTop:2 }}>{value}</div>
      {sub && <div style={{ fontSize:11, color:C.muted, marginTop:2 }}>{sub}</div>}
    </div>
  );
}

const CONG_COLORS = { High: "#E74C3C", Moderate: "#F39C12", Low: "#27AE60" };

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:"white", border:`1px solid #ddd`, borderRadius:8, padding:"10px 14px", fontSize:12 }}>
      <div style={{ fontWeight:700, marginBottom:4, color:C.darkBlue }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color }}>{p.name}: {typeof p.value === "number" ? p.value.toLocaleString() : p.value}</div>
      ))}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════
// ─── PAGE 1: MARKET OVERVIEW ────────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════
function Page1({ filters, setFilters }) {
  const [utilFilter, setUtilFilter] = useState("PG&E");
  const utilData = useMemo(() => {
    const rows = generationMix.filter(r => r.utility === utilFilter);
    return rows.map(r => ({ name: r.technology, MW: r.installedMW, planned: r.plannedAdd, retire: r.plannedRet }));
  }, [utilFilter]);

  const weimCols = ["avgMW_Q1_2024","avgMW_Q1_2025"];

  return (
    <div>
      {/* KPIs */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:18 }}>
        <KpiCard label="WEIM Renewable Gen (Q1 2025)" value="42.9 GW" sub="+4,910 MW vs Q1 2024 (+13%)" color={C.green} />
        <KpiCard label="CA Battery Discharge (Q1 2025)" value="1,400 MW" sub="+59% YoY — storage surging" color={C.accent} />
        <KpiCard label="WEIM 15-Min Price (Q1 2025)" value="$37/MWh" sub="Down 39% vs Q1 2024" color={C.gold} />
        <KpiCard label="CA Peak Demand Growth Rate" value="1.53x" sub="Bay Area: 2.14x (data centers + EV)" color={C.midBlue} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1.4fr 1fr", gap:16 }}>
        {/* Generation mix by utility */}
        <Card title="Installed Capacity Mix by Utility">
          <div style={{ display:"flex", gap:8, marginBottom:10, flexWrap:"wrap" }}>
            {["PG&E","SCE","SDG&E","PacifiCorp"].map(u => (
              <button key={u} onClick={() => setUtilFilter(u)}
                style={{ padding:"4px 12px", borderRadius:20, border:"1px solid", cursor:"pointer", fontSize:12, fontWeight:700,
                  background: utilFilter===u ? C.darkBlue : "white",
                  color: utilFilter===u ? "white" : C.darkBlue,
                  borderColor: utilFilter===u ? C.darkBlue : "#ddd" }}>
                {u}
              </button>
            ))}
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={utilData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize:11 }} />
              <YAxis tick={{ fontSize:11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize:11 }} />
              <Bar dataKey="MW" name="Installed (MW)" radius={[3,3,0,0]}>
                {utilData.map((entry, i) => <Cell key={i} fill={FUEL_COLORS[entry.name] || C.muted} />)}
              </Bar>
              <Bar dataKey="planned" name="Planned Add (MW)" fill={C.green} radius={[3,3,0,0]} fillOpacity={0.7} />
              <Bar dataKey="retire" name="Planned Retire (MW)" fill={C.red} radius={[3,3,0,0]} fillOpacity={0.7} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* WEIM Q1 2025 vs Q1 2024 */}
        <Card title="WEIM Generation Change: Q1 2024 vs Q1 2025">
          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={weim2025} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize:10 }} />
              <YAxis dataKey="technology" type="category" tick={{ fontSize:11 }} width={65} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize:11 }} />
              <Bar dataKey="avgMW_Q1_2024" name="Q1 2024 (MW)" fill={C.lightBlue} radius={[0,3,3,0]} />
              <Bar dataKey="avgMW_Q1_2025" name="Q1 2025 (MW)" fill={C.accent} radius={[0,3,3,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Utility Comparison Table */}
      <Card title="Generation Mix Dataset — Full Table">
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
            <thead>
              <tr style={{ background:C.darkBlue, color:"white" }}>
                {["Utility","Year","Technology","Installed (MW)","% Total","Planned Add (MW)","Planned Retire (MW)","Source"].map(h => (
                  <th key={h} style={{ padding:"8px 10px", textAlign:"left", fontWeight:700, fontSize:11 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {generationMix.map((r, i) => (
                <tr key={i} style={{ background: i%2===0 ? C.grey : "white" }}>
                  <td style={{ padding:"6px 10px", fontWeight:600, color: UTIL_COLORS[r.utility] || C.text }}>{r.utility}</td>
                  <td style={{ padding:"6px 10px" }}>{r.year}</td>
                  <td style={{ padding:"6px 10px" }}><span style={{ display:"inline-flex", alignItems:"center", gap:4 }}><span style={{ width:10, height:10, borderRadius:2, background: FUEL_COLORS[r.technology] || C.muted, display:"inline-block" }} />{r.technology}</span></td>
                  <td style={{ padding:"6px 10px", textAlign:"right" }}>{r.installedMW.toLocaleString()}</td>
                  <td style={{ padding:"6px 10px", textAlign:"right" }}>{r.pct}%</td>
                  <td style={{ padding:"6px 10px", textAlign:"right", color: r.plannedAdd > 0 ? C.green : C.muted }}>{r.plannedAdd > 0 ? `+${r.plannedAdd.toLocaleString()}` : "—"}</td>
                  <td style={{ padding:"6px 10px", textAlign:"right", color: r.plannedRet > 0 ? C.red : C.muted }}>{r.plannedRet > 0 ? r.plannedRet.toLocaleString() : "—"}</td>
                  <td style={{ padding:"6px 10px", color:C.muted, fontSize:11 }}>{r.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════
// ─── PAGE 2: DECARBONIZATION & POLICY ──────────────────────────────────
// ════════════════════════════════════════════════════════════════════════
function Page2() {
  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:18 }}>
        <KpiCard label="PG&E Net-Zero Target" value="2040" sub="Climate positive by 2050" color={C.green} />
        <KpiCard label="SCE/SDG&E Clean Target" value="2045" sub="100% per SB 100 + AB 1279" color={C.accent} />
        <KpiCard label="AB 2163 Proposed 2035 RPS" value="90%" sub="Up from 60% — if enacted" color={C.gold} />
        <KpiCard label="PacifiCorp Compliance Risk" value="HIGH" sub="18% current RPS; coal-heavy" color={C.red} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1.2fr 1fr", gap:16 }}>
        {/* RPS Timeline chart */}
        <Card title="RPS Trajectory: Utility vs State Policy (2023–2045)">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={rpsTimeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="year" tick={{ fontSize:11 }} />
              <YAxis tickFormatter={v => v+"%"} tick={{ fontSize:11 }} domain={[0,105]} />
              <Tooltip formatter={(v) => v + "%"} content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize:11 }} />
              <Line dataKey="statePolicy" name="AB 2163 Mandate" stroke={C.red} strokeWidth={2.5} strokeDasharray="6 3" dot={false} />
              <Line dataKey="pge" name="PG&E" stroke={UTIL_COLORS["PG&E"]} strokeWidth={2} dot={false} />
              <Line dataKey="sce" name="SCE" stroke={UTIL_COLORS["SCE"]} strokeWidth={2} dot={false} />
              <Line dataKey="sdge" name="SDG&E" stroke={UTIL_COLORS["SDG&E"]} strokeWidth={2} dot={false} />
              <Line dataKey="pacificorp" name="PacifiCorp" stroke={UTIL_COLORS["PacifiCorp"]} strokeWidth={2} dot={false} />
              <ReferenceLine y={90} stroke={C.red} strokeDasharray="3 3" label={{ value:"AB 2163 90%", position:"right", fontSize:10, fill:C.red }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* RPS Progress Bars */}
        <Card title="RPS & Decarbonization Progress by Utility">
          {rpsData.map(r => (
            <div key={r.utility} style={{ marginBottom:14 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                <span style={{ fontSize:13, fontWeight:700, color: UTIL_COLORS[r.utility] || C.text }}>{r.utility}</span>
                <span style={{ fontSize:12, color:C.muted }}>Current: {r.currentRPS}% → 2030: {r.targetRPS2030}%</span>
              </div>
              {/* Current RPS bar */}
              <div style={{ position:"relative", height:18, background:"#eee", borderRadius:9, marginBottom:3, overflow:"hidden" }}>
                <div style={{ position:"absolute", top:0, left:0, height:"100%", width:`${r.currentRPS}%`, background: UTIL_COLORS[r.utility] || C.accent, borderRadius:9, transition:"width 0.5s" }} />
                <div style={{ position:"absolute", top:0, left:`${r.targetRPS2030}%`, width:2, height:"100%", background:"rgba(0,0,0,0.25)" }} />
                <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700, color:"white", mixBlendMode:"difference" }}>{r.currentRPS}% Current</div>
              </div>
              <div style={{ display:"flex", gap:12, fontSize:11, color:C.muted }}>
                <span>Net-Zero: <b style={{ color:C.text }}>{r.netZeroYear ?? "—"}</b></span>
                <span>GHG Target: <b style={{ color:C.text }}>{r.ghgTarget_MMT ? r.ghgTarget_MMT+" MMT by 2035" : "Multi-state"}</b></span>
                <Badge label={r.complianceRisk} />
              </div>
            </div>
          ))}
        </Card>
      </div>

      {/* Policy Dataset Table */}
      <Card title="Policy & Legislative Dataset">
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
            <thead>
              <tr style={{ background:C.darkBlue, color:"white" }}>
                {["Bill/Regulation","Year","Category","Priority","CAISO Market Impact","Affected Utilities","Source"].map(h => (
                  <th key={h} style={{ padding:"8px 10px", textAlign:"left", fontWeight:700, fontSize:11 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {policyData.map((r, i) => (
                <tr key={i} style={{ background: i%2===0 ? C.grey : "white" }}>
                  <td style={{ padding:"7px 10px", fontWeight:700, color:C.darkBlue }}>{r.bill}</td>
                  <td style={{ padding:"7px 10px" }}>{r.year}</td>
                  <td style={{ padding:"7px 10px" }}><span style={{ background:C.lightBlue, color:C.midBlue, padding:"2px 7px", borderRadius:10, fontSize:11, fontWeight:600 }}>{r.category}</span></td>
                  <td style={{ padding:"7px 10px" }}><Badge label={r.priority} /></td>
                  <td style={{ padding:"7px 10px", color:C.text, maxWidth:260 }}>{r.impact}</td>
                  <td style={{ padding:"7px 10px", color:C.muted }}>{r.affectedUtilities}</td>
                  <td style={{ padding:"7px 10px", color:C.muted, fontSize:11 }}>{r.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Decarbonization Dataset */}
      <Card title="Decarbonization & RPS Dataset">
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
            <thead>
              <tr style={{ background:C.darkBlue, color:"white" }}>
                {["Utility","Current RPS %","2030 Target","2045 Target","GHG Reduction %","Net-Zero Year","Climate Positive","GHG Target (MMT)","Compliance Risk","Source"].map(h => (
                  <th key={h} style={{ padding:"8px 10px", textAlign:"left", fontWeight:700, fontSize:11 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rpsData.map((r, i) => (
                <tr key={i} style={{ background: i%2===0 ? C.grey : "white" }}>
                  <td style={{ padding:"6px 10px", fontWeight:700, color: UTIL_COLORS[r.utility] || C.text }}>{r.utility}</td>
                  <td style={{ padding:"6px 10px" }}>{r.currentRPS}%</td>
                  <td style={{ padding:"6px 10px" }}>{r.targetRPS2030}%</td>
                  <td style={{ padding:"6px 10px" }}>{r.targetRPS2045}%</td>
                  <td style={{ padding:"6px 10px" }}>{r.emissionsReductionPct}%</td>
                  <td style={{ padding:"6px 10px" }}>{r.netZeroYear}</td>
                  <td style={{ padding:"6px 10px" }}>{r.climatePositiveYear ?? "N/A"}</td>
                  <td style={{ padding:"6px 10px" }}>{r.ghgTarget_MMT ? r.ghgTarget_MMT+" MMT" : "Multi-state"}</td>
                  <td style={{ padding:"6px 10px" }}><Badge label={r.complianceRisk} /></td>
                  <td style={{ padding:"6px 10px", color:C.muted, fontSize:11 }}>{r.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════
// ─── PAGE 3: TRANSMISSION & GRID ────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════
function Page3() {
  const [sortCol, setSortCol] = useState("costM");
  const sorted = [...transmissionProjects].sort((a,b) => b[sortCol] - a[sortCol]);

  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:18 }}>
        <KpiCard label="Total Transmission Investment" value="$4.8B" sub="31 projects — 2024-2025 Plan" color={C.darkBlue} />
        <KpiCard label="Reliability-Driven" value="$4.57B" sub="28 projects — load growth & VRE" color={C.accent} />
        <KpiCard label="Policy-Driven" value="$289.5M" sub="3 projects — renewable access" color={C.green} />
        <KpiCard label="New Capacity Target (2039)" value="76 GW" sub="CA CPUC portfolio requirement" color={C.gold} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        {/* Region cost chart */}
        <Card title="Transmission Investment by Region ($M)">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={transmissionByRegion} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize:10 }} tickFormatter={v => `$${v}M`} />
              <YAxis dataKey="region" type="category" width={100} tick={{ fontSize:10 }} />
              <Tooltip formatter={(v, n) => n === "totalCostM" ? `$${v}M` : v} content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize:11 }} />
              <Bar dataKey="totalCostM" name="Investment ($M)" radius={[0,4,4,0]}>
                {transmissionByRegion.map((e,i) => <Cell key={i} fill={CONG_COLORS[e.congestionLevel]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", gap:12, fontSize:11, marginTop:8 }}>
            {["High","Moderate","Low"].map(l => <span key={l} style={{ display:"flex", alignItems:"center", gap:4 }}><span style={{ width:10,height:10,borderRadius:2,background:CONG_COLORS[l],display:"inline-block" }} />{l} Congestion</span>)}
          </div>
        </Card>

        {/* Renewable vs Transmission capacity gap */}
        <Card title="Renewable Capacity vs Transmission Capacity by Zone (GW)">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={transmissionByRegion} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="region" tick={{ fontSize:9 }} angle={-20} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize:11 }} tickFormatter={v => v+"GW"} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize:11 }} />
              <Bar dataKey="renewableCapacityGW" name="Renewable Capacity (GW)" fill={C.green} radius={[3,3,0,0]} fillOpacity={0.8} />
              <Bar dataKey="transmissionCapacityGW" name="Transmission Capacity (GW)" fill={C.accent} radius={[3,3,0,0]} fillOpacity={0.8} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Congestion Zone Map (SVG) */}
      <Card title="Congestion Heatmap — CAISO Planning Zones">
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr 1fr 1fr 1fr", gap:10, marginBottom:8 }}>
          {transmissionByRegion.map(z => (
            <div key={z.region} style={{ background: CONG_COLORS[z.congestionLevel]+"22", border:`2px solid ${CONG_COLORS[z.congestionLevel]}`, borderRadius:8, padding:"10px 8px", textAlign:"center" }}>
              <div style={{ fontSize:11, fontWeight:700, color: CONG_COLORS[z.congestionLevel], marginBottom:4 }}>{z.region}</div>
              <div style={{ fontSize:10, color:C.muted }}>${z.totalCostM}M</div>
              <div style={{ fontSize:10, color:C.muted }}>{z.projects} proj.</div>
              <div style={{ fontSize:10, fontWeight:700, color: CONG_COLORS[z.congestionLevel] }}>{z.congestionLevel}</div>
            </div>
          ))}
        </div>
        <div style={{ display:"flex", gap:16, fontSize:11, color:C.muted, marginTop:4 }}>
          <span>🔴 High — priority investment + near-term reliability risk</span>
          <span>🟡 Moderate — monitoring required, potential future constraint</span>
          <span>🟢 Low — adequate capacity, policy-driven expansion</span>
        </div>
      </Card>

      {/* Full transmission dataset table */}
      <Card title="Transmission & Congestion Dataset — Full Table">
        <div style={{ display:"flex", gap:8, marginBottom:10, fontSize:12, alignItems:"center" }}>
          <span style={{ color:C.muted }}>Sort by:</span>
          {[["costM","Cost"],["inService","In-Service"]].map(([col,label]) => (
            <button key={col} onClick={() => setSortCol(col)}
              style={{ padding:"3px 10px", borderRadius:16, border:"1px solid", cursor:"pointer", fontSize:11, fontWeight:700,
                background: sortCol===col ? C.darkBlue : "white",
                color: sortCol===col ? "white" : C.darkBlue, borderColor: sortCol===col ? C.darkBlue : "#ddd" }}>
              {label}
            </button>
          ))}
        </div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
            <thead>
              <tr style={{ background:C.darkBlue, color:"white" }}>
                {["Project Name","Region","Est. Cost ($M)","In-Service","Congestion","Reliability","Policy-Driven","Linked Renewable Zones","Source"].map(h => (
                  <th key={h} style={{ padding:"8px 10px", textAlign:"left", fontWeight:700, fontSize:11 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((r, i) => (
                <tr key={i} style={{ background: i%2===0 ? C.grey : "white" }}>
                  <td style={{ padding:"6px 10px", fontWeight:600, color:C.darkBlue }}>{r.name}</td>
                  <td style={{ padding:"6px 10px" }}>{r.region}</td>
                  <td style={{ padding:"6px 10px", textAlign:"right", fontWeight:700, color: r.costM >= 400 ? C.red : r.costM >= 100 ? C.gold : C.green }}>${r.costM}M</td>
                  <td style={{ padding:"6px 10px" }}>{r.inService}</td>
                  <td style={{ padding:"6px 10px" }}><Badge label={r.congestion} /></td>
                  <td style={{ padding:"6px 10px", textAlign:"center" }}>{r.reliability ? "✅" : "—"}</td>
                  <td style={{ padding:"6px 10px", textAlign:"center" }}>{r.policyDriven ? "✅" : "—"}</td>
                  <td style={{ padding:"6px 10px", color:C.muted, fontSize:11 }}>{r.linkedRenewable}</td>
                  <td style={{ padding:"6px 10px", color:C.muted, fontSize:11 }}>{r.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════
// ─── PAGE 4: RATE CASES & FINANCE ──────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════
function Page4() {
  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:18 }}>
        <KpiCard label="PG&E 2026 Revenue Req." value="$14.9B" sub="+$1.1B vs 2023 (+8.3%)" color={UTIL_COLORS["PG&E"]} />
        <KpiCard label="SCE 2025 Revenue Req." value="$9.2B" sub="TY 2025 GRC proposed decision" color={UTIL_COLORS["SCE"]} />
        <KpiCard label="PacifiCorp Approved ROE" value="9.5%" sub="Maintained at current level (OR PUC)" color={UTIL_COLORS["PacifiCorp"]} />
        <KpiCard label="PacifiCorp Rate Increase" value="8.5%" sub="Reduced from requested 17.9%" color={C.gold} />
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1.2fr 1fr", gap:16 }}>
        {/* Revenue Requirement Trend */}
        <Card title="Authorized Revenue Requirement Trend ($B)">
          <ResponsiveContainer width="100%" height={270}>
            <LineChart data={revenueReqTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="year" tick={{ fontSize:11 }} />
              <YAxis tick={{ fontSize:11 }} tickFormatter={v => `$${v}B`} domain={[1, 16]} />
              <Tooltip formatter={(v) => `$${v}B`} content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize:11 }} />
              <Line dataKey="PGE" name="PG&E ($B)" stroke={UTIL_COLORS["PG&E"]} strokeWidth={2.5} dot={{ r:3 }} />
              <Line dataKey="SCE" name="SCE ($B)" stroke={UTIL_COLORS["SCE"]} strokeWidth={2.5} dot={{ r:3 }} />
              <Line dataKey="SDGEest" name="SDG&E Est. ($B)" stroke={UTIL_COLORS["SDG&E"]} strokeWidth={2} strokeDasharray="4 2" dot={{ r:2 }} />
              <Line dataKey="PacifiCorp" name="PacifiCorp ($B)" stroke={UTIL_COLORS["PacifiCorp"]} strokeWidth={2} dot={{ r:3 }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* ROE & Cost of Capital */}
        <Card title="ROE & Cost of Capital Comparison">
          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={roeComparison} layout="vertical" barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" domain={[4, 12]} tick={{ fontSize:10 }} tickFormatter={v => v+"%"} />
              <YAxis dataKey="utility" type="category" width={100} tick={{ fontSize:11 }} />
              <Tooltip formatter={v => v+"%"} content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize:11 }} />
              <Bar dataKey="roe" name="Allowed ROE (%)" fill={C.accent} radius={[0,4,4,0]} />
              <Bar dataKey="ltDebt" name="LT Debt Cost (%)" fill={C.gold} radius={[0,4,4,0]} />
              <Bar dataKey="natAvg" name="National Avg ROE (%)" fill={C.muted} radius={[0,4,4,0]} fillOpacity={0.5} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Full Rate Case Table */}
      <Card title="Rate Case & Financial Dataset — Full Table">
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
            <thead>
              <tr style={{ background:C.darkBlue, color:"white" }}>
                {["Utility","Case Year","Allowed ROE","Equity %","LT Debt Cost","Revenue Req.","Rate Increase","Disallowed Costs","CapEx Focus","Source"].map(h => (
                  <th key={h} style={{ padding:"8px 10px", textAlign:"left", fontWeight:700, fontSize:11 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rateCaseData.map((r, i) => (
                <tr key={i} style={{ background: i%2===0 ? C.grey : "white" }}>
                  <td style={{ padding:"6px 10px", fontWeight:700, color: UTIL_COLORS[r.utility] || C.text }}>{r.utility}</td>
                  <td style={{ padding:"6px 10px" }}>{r.rateCaseYear}</td>
                  <td style={{ padding:"6px 10px", textAlign:"right", fontWeight:600 }}>{r.allowedROE}%</td>
                  <td style={{ padding:"6px 10px", textAlign:"right" }}>{r.equityRatio}%</td>
                  <td style={{ padding:"6px 10px", textAlign:"right" }}>{r.ltDebtCost}%</td>
                  <td style={{ padding:"6px 10px", textAlign:"right", fontWeight:700 }}>${r.revenueReqB}B</td>
                  <td style={{ padding:"6px 10px", textAlign:"right", color: r.rateIncreasePct ? (r.rateIncreasePct > 5 ? C.red : C.gold) : C.muted }}>{r.rateIncreasePct ? `+${r.rateIncreasePct}%` : "—"}</td>
                  <td style={{ padding:"6px 10px", color:C.red, fontSize:11 }}>{r.disallowedCosts}</td>
                  <td style={{ padding:"6px 10px", fontSize:11, color:C.muted }}>{r.capexFocus}</td>
                  <td style={{ padding:"6px 10px", color:C.muted, fontSize:11 }}>{r.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Capital Focus chart */}
      <Card title="Capital Expenditure Focus Areas by Utility">
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 }}>
          {[
            { util:"PG&E", areas:[{label:"Wildfire Hardening",pct:38},{ label:"Grid Modernization",pct:22},{ label:"Clean Energy/Storage",pct:20},{label:"Distribution",pct:15},{label:"Other",pct:5}] },
            { util:"SCE",  areas:[{label:"Distribution Infra (DIR)",pct:35},{label:"Substation Rebuild",pct:25},{label:"TE Infrastructure",pct:18},{label:"Grid Monitoring",pct:12},{label:"Other",pct:10}] },
            { util:"PacifiCorp",areas:[{label:"Wildfire Mitigation",pct:30},{label:"Distribution Plan",pct:28},{label:"Insurance/Fire Fund",pct:20},{label:"Coal Transition",pct:15},{label:"Other",pct:7}] },
          ].map(({ util, areas }) => (
            <div key={util} style={{ background:C.grey, borderRadius:8, padding:12 }}>
              <div style={{ fontSize:13, fontWeight:700, color: UTIL_COLORS[util] || C.darkBlue, marginBottom:10 }}>{util}</div>
              {areas.map(a => (
                <div key={a.label} style={{ marginBottom:7 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, marginBottom:2 }}>
                    <span>{a.label}</span><span style={{ fontWeight:600 }}>{a.pct}%</span>
                  </div>
                  <div style={{ background:"#ddd", borderRadius:4, height:8, overflow:"hidden" }}>
                    <div style={{ width:`${a.pct}%`, height:"100%", background: UTIL_COLORS[util] || C.accent, borderRadius:4 }} />
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════
// ─── PAGE 5: RISK & OPPORTUNITY ────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════
function Page5() {
  const radarData = [
    { metric:"Wildfire Risk",   PGE:8,  SCE:6,  SDGandE:4, PacifiCorp:9 },
    { metric:"RPS Compliance",  PGE:7,  SCE:8,  SDGandE:6, PacifiCorp:4 },
    { metric:"Financial Health",PGE:5,  SCE:7,  SDGandE:8, PacifiCorp:4 },
    { metric:"Tx Gap Risk",     PGE:7,  SCE:6,  SDGandE:5, PacifiCorp:3 },
    { metric:"Rate Pressure",   PGE:8,  SCE:6,  SDGandE:5, PacifiCorp:7 },
  ];

  const ALERT_BG = { Red:"#FEE2E2", Yellow:"#FEF9C3", Green:"#DCFCE7" };
  const ALERT_BORDER = { Red:C.red, Yellow:C.gold, Green:C.green };

  return (
    <div>
      {/* Risk Scores */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:18 }}>
        {riskScores.map(r => (
          <div key={r.utility} style={{ background:"white", borderRadius:10, boxShadow:"0 2px 8px rgba(0,0,0,0.08)", padding:"14px 18px", borderLeft:`4px solid ${ALERT_BORDER[r.overall]}` }}>
            <div style={{ fontSize:13, fontWeight:700, color: UTIL_COLORS[r.utility] || C.text }}>{r.utility}</div>
            <div style={{ fontSize:20, fontWeight:800, color: ALERT_BORDER[r.overall], marginTop:2 }}><Badge label={r.overall} /></div>
            <div style={{ marginTop:8 }}>
              {[["Wildfire",r.wildcardRisk],["RPS",r.rpsCompliance],["Financial",r.financialHealth],["Tx Gap",r.transmissionGap],["Affordability",r.ratepayerAffordability]].map(([k,v]) => (
                <div key={k} style={{ display:"flex", justifyContent:"space-between", fontSize:11, marginBottom:3 }}>
                  <span style={{ color:C.muted }}>{k}</span>
                  <div style={{ display:"flex", gap:2 }}>
                    {[1,2,3,4,5,6,7,8,9,10].slice(0,v).map((_,i) => <span key={i} style={{ width:6,height:6,borderRadius:2,background:v>=7?C.red:v>=4?C.gold:C.green,display:"inline-block" }} />)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        {/* Radar Chart */}
        <Card title="Regulatory Risk Radar by Utility (10 = Highest Risk)">
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize:11 }} />
              <PolarRadiusAxis domain={[0,10]} tick={{ fontSize:9 }} />
              <Radar name="PG&E" dataKey="PGE" stroke={UTIL_COLORS["PG&E"]} fill={UTIL_COLORS["PG&E"]} fillOpacity={0.15} />
              <Radar name="SCE" dataKey="SCE" stroke={UTIL_COLORS["SCE"]} fill={UTIL_COLORS["SCE"]} fillOpacity={0.15} />
              <Radar name="SDG&E" dataKey="SDGandE" stroke={UTIL_COLORS["SDG&E"]} fill={UTIL_COLORS["SDG&E"]} fillOpacity={0.15} />
              <Radar name="PacifiCorp" dataKey="PacifiCorp" stroke={UTIL_COLORS["PacifiCorp"]} fill={UTIL_COLORS["PacifiCorp"]} fillOpacity={0.15} />
              <Legend wrapperStyle={{ fontSize:11 }} />
            </RadarChart>
          </ResponsiveContainer>
        </Card>

        {/* Investment Opportunities */}
        <Card title="Investment Opportunity Flags">
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {opportunities.map(op => (
              <div key={op.id} style={{ background: ALERT_BG[op.flag], border:`1px solid ${ALERT_BORDER[op.flag]}`, borderRadius:8, padding:"8px 12px" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:2 }}>
                  <span style={{ fontWeight:700, fontSize:12, color: ALERT_BORDER[op.flag] }}>{op.title}</span>
                  <span style={{ fontSize:10, background: ALERT_BORDER[op.flag], color:"white", padding:"1px 7px", borderRadius:10, fontWeight:700 }}>{op.category}</span>
                </div>
                <div style={{ fontSize:11, color:"#333" }}>{op.detail}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Market Alerts */}
      <Card title="Live Market Alerts & Structural Risk Flags">
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          {marketAlerts.map((a, i) => (
            <div key={i} style={{ background: ALERT_BG[a.type], border:`1px solid ${ALERT_BORDER[a.type]}`, borderRadius:8, padding:"10px 14px" }}>
              <div style={{ fontWeight:700, fontSize:12, color: ALERT_BORDER[a.type], marginBottom:3 }}>{a.type === "Red" ? "🔴" : a.type === "Yellow" ? "🟡" : "🟢"} {a.title}</div>
              <div style={{ fontSize:11, color:"#333" }}>{a.detail}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* Cross-document insight summaries */}
      <Card title="Cross-Document Intelligence — Ranked Insights">
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
          {[
            { rank:"#1", label:"Most Aggressive Decarbonization", color:C.green,
              text:"PG&E leads with net-zero by 2040 (5 yrs ahead of state mandate) and climate-positive by 2050. SCE follows with 25 MMT target for 2035. Both utilities are ahead of SDG&E on adoption timing." },
            { rank:"#2", label:"Highest Compliance Risk", color:C.red,
              text:"PacifiCorp (Red flag) faces multi-state coal retirement liability, wildfire exposure, ROE pressure, dividend suspension through 2028, and 18% current RPS vs. state peers at 44-55%. Systemic financial risk." },
            { rank:"#3", label:"Transmission-Renewable Gap Hotspot", color:C.gold,
              text:"Greater Bay Area has the widest gap between projected renewable/load capacity and existing transmission. $2.7B in new investment needed but 8-10yr development lead times create near-term reliability risk through 2033." },
            { rank:"#4", label:"Rate Case-IRP Capital Correlation", color:C.accent,
              text:"PG&E's $14.9B 2026 revenue requirement directly tracks IRP wildfire hardening + electrification capex. Rate cases and IRP procurement orders are co-creating a compounding rate pressure cycle on CA customers." },
            { rank:"#5", label:"Structural Market Risk: Duck Curve Deepening", color:C.midBlue,
              text:"WEIM mid-day net battery generation at -6,370 MW signals the duck curve is deeper than ever. Curtailment risk is growing faster than storage deployment can offset. AB 443 hydrogen study is the next policy lever." },
            { rank:"#6", label:"Policy-Market Feedback Loop", color:C.darkBlue,
              text:"AB 2163's 90% by 2035 mandate (proposed), if enacted, would compress the current IRP timeline by ~10 years, requiring near-immediate procurement acceleration and creating significant supply chain and interconnection queue pressure." },
          ].map(({ rank, label, color, text }) => (
            <div key={rank} style={{ borderLeft:`4px solid ${color}`, paddingLeft:12 }}>
              <div style={{ display:"flex", gap:8, alignItems:"center", marginBottom:4 }}>
                <span style={{ background:color, color:"white", borderRadius:50, width:24, height:24, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, flexShrink:0 }}>{rank}</span>
                <span style={{ fontWeight:700, fontSize:13, color }}>{label}</span>
              </div>
              <p style={{ fontSize:12, color:C.text, margin:0, lineHeight:1.5 }}>{text}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Suggested KPIs & Data Model */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <Card title="Suggested Executive KPIs">
          {[
            ["GW of new clean capacity procured vs. target (by utility, by year)","Procurement pipeline"],
            ["RPS compliance % vs. 2030/2035 mandated milestones","Regulatory compliance"],
            ["$/MWh average energy cost in WEIM 15-min market (quarterly)","Market efficiency"],
            ["Battery storage discharge capacity (MW) — quarterly trend","Flexibility index"],
            ["Total authorized revenue requirements ($B) — annual trend","Rate trajectory"],
            ["Transmission investment $ authorized vs. renewable GW pipeline","Grid readiness"],
            ["Curtailment volume (MWh) by region / cause (quarterly)","Oversupply indicator"],
            ["CRR market loss ($/quarter) as % of transmission revenue","Market design risk"],
          ].map(([kpi, cat], i) => (
            <div key={i} style={{ display:"flex", gap:10, alignItems:"flex-start", padding:"6px 0", borderBottom:"1px solid #f0f0f0" }}>
              <span style={{ color:C.accent, fontWeight:700, fontSize:13, flexShrink:0 }}>KPI {i+1}</span>
              <div><div style={{ fontSize:12, fontWeight:600, color:C.text }}>{kpi}</div><div style={{ fontSize:11, color:C.muted }}>{cat}</div></div>
            </div>
          ))}
        </Card>
        <Card title="Data Model Relationships">
          {[
            ["Generation Mix ↔ RPS Dataset","Utility + Technology + Year → links installed capacity to compliance trajectory"],
            ["RPS Dataset ↔ Policy Dataset","Net-zero year / GHG target → maps legislative mandate to utility compliance gap"],
            ["Transmission Dataset ↔ Generation Mix","Region/Zone → identifies where renewable capacity is constrained by transmission"],
            ["Rate Case Dataset ↔ IRP / Generation Mix","Utility + Year + CapEx Focus → correlates authorized spending with IRP procurement plans"],
            ["Policy Dataset ↔ All Datasets","Bill category → flags which utilities face compliance obligations from each regulation"],
            ["Market Alerts ↔ Transmission + Generation","Congestion/curtailment indicators → linked to geographic renewable build vs. transmission gap"],
          ].map(([rel, desc], i) => (
            <div key={i} style={{ padding:"7px 0", borderBottom:"1px solid #f0f0f0" }}>
              <div style={{ fontSize:12, fontWeight:700, color:C.darkBlue }}>{rel}</div>
              <div style={{ fontSize:11, color:C.muted, marginTop:2 }}>{desc}</div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════
// ─── MAIN APP ────────────────────────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════════
export default function CAISODashboard() {
  const [activePage, setActivePage] = useState(0);
  const [filters, setFilters] = useState({ utility:"All", year:"All", technology:"All", region:"All" });

  const pages = [
    <Page1 key={0} filters={filters} setFilters={setFilters} />,
    <Page2 key={1} />,
    <Page3 key={2} />,
    <Page4 key={3} />,
    <Page5 key={4} />,
  ];

  return (
    <div style={{ fontFamily:"'Inter',Arial,sans-serif", background:"#F0F4F9", minHeight:"100vh" }}>
      {/* Header */}
      <div style={{ background:C.darkBlue, color:"white", padding:"14px 28px", display:"flex", alignItems:"center", justifyContent:"space-between", boxShadow:"0 3px 12px rgba(0,0,0,0.25)" }}>
        <div>
          <div style={{ fontSize:18, fontWeight:800, letterSpacing:"0.02em" }}>⚡ CAISO RegIntel Dashboard</div>
          <div style={{ fontSize:11, color:"#94B3D0", marginTop:2 }}>California ISO Regulatory Intelligence  |  Alvarez & Marsal  |  Data: 2022-2025</div>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <span style={{ fontSize:11, color:"#94B3D0" }}>Last updated:</span>
          <span style={{ fontSize:11, background:"#2E5FA3", padding:"3px 10px", borderRadius:20, fontWeight:600 }}>February 2026</span>
          <span style={{ background:C.green, color:"white", fontSize:11, padding:"3px 10px", borderRadius:20, fontWeight:700 }}>● LIVE</span>
        </div>
      </div>

      {/* Nav Tabs */}
      <div style={{ background:"white", borderBottom:"2px solid #E5E7EB", display:"flex", paddingLeft:16, gap:0 }}>
        {PAGES.map((p, i) => (
          <button key={i} onClick={() => setActivePage(i)}
            style={{
              padding:"12px 20px", border:"none", background:"transparent", cursor:"pointer",
              fontSize:13, fontWeight:700, color: activePage===i ? C.accent : C.muted,
              borderBottom: activePage===i ? `3px solid ${C.accent}` : "3px solid transparent",
              transition:"all 0.15s", whiteSpace:"nowrap"
            }}>
            {PAGE_ICONS[i]} {p}
          </button>
        ))}
      </div>

      {/* Page Content */}
      <div style={{ padding:"22px 24px", maxWidth:1400, margin:"0 auto" }}>
        <div style={{ marginBottom:16, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <h2 style={{ margin:0, fontSize:17, fontWeight:800, color:C.darkBlue }}>
            {PAGE_ICONS[activePage]} {PAGES[activePage]}
          </h2>
          <div style={{ fontSize:11, color:C.muted }}>
            Sources: CAISO Market Reports Q1-Q3 2025 · CAISO 2024-2025 Transmission Plan · PG&E/SCE/SDG&E 2022 IRPs · PacifiCorp IRP 2025 · CPUC Rate Cases · CA State Legislation
          </div>
        </div>
        {pages[activePage]}
      </div>
    </div>
  );
}
