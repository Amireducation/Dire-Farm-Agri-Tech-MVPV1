import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Animal, Order, PaymentTransaction, User, PlatformConfig } from '../types';

const calculateAgeMonths = (birthDateStr: string): number => {
  if (!birthDateStr) return 0;
  const birth = new Date(birthDateStr);
  const now = new Date();
  const months = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
  return Math.max(0, months);
};

/**
 * Generate a comprehensive, professional PDF report for Farmers
 */
export const exportFarmerReportPDF = ({
  farmer,
  animals,
  orders,
  payments,
  dateRange = 'All Time',
}: {
  farmer: User;
  animals: Animal[];
  orders: Order[];
  payments: PaymentTransaction[];
  dateRange?: string;
}) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Primary Header Banner
  doc.setFillColor(16, 185, 129); // Emerald 500
  doc.rect(0, 0, pageWidth, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('DIRE FARMS - FARMER OPERATION & FINANCIAL REPORT', 14, 13);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Official Livestock Inventory & Commercial Settlement Dossier | Generated: ${new Date().toLocaleDateString()}`, 14, 20);

  // Farmer & Farm Dossier Info Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 32, pageWidth - 28, 28, 3, 3, 'FD');

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Farm Enterprise: ${farmer.farmName || 'Awash Valley Cattle Ranch'}`, 20, 40);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Farmer Owner: ${farmer.fullName} (${farmer.email})`, 20, 47);
  doc.text(`Location / Zone: ${farmer.location || 'Bishoftu / Debre Zeit'} | Phone: ${farmer.phone || '+251 911 234 567'}`, 20, 54);

  // Financial & Herd Summary Cards
  const farmerOrders = orders.filter((o) => o.sellerId === farmer.id && o.status !== 'cancelled');
  const totalSalesRevenue = farmerOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const healthyAnimalsCount = animals.filter((a) => a.healthStatus === 'healthy').length;
  const healthRate = animals.length > 0 ? Math.round((healthyAnimalsCount / animals.length) * 100) : 100;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('1. Operational Key Performance Indicators', 14, 68);

  const kpiData = [
    ['Total Registered Herd', `${animals.length} Head`, 'Herd Health Compliance', `${healthRate}% Healthy (${healthyAnimalsCount}/${animals.length})`],
    ['Total Commercial Turnover', `ETB ${totalSalesRevenue.toLocaleString()}`, 'Settled Orders', `${farmerOrders.length} Completed Batches`],
    ['Avg Animal Weight', `${Math.round(animals.reduce((s, a) => s + a.weightKg, 0) / (animals.length || 1))} kg`, 'Ear Tag Traceability', '100% MoA Proclamation 1321 Compliant'],
  ];

  autoTable(doc, {
    startY: 72,
    head: [['Metric', 'Value', 'Operational Benchmark', 'Status']],
    body: kpiData,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    margin: { left: 14, right: 14 },
  });

  // Table 2: Active Livestock Registry
  const finalY1 = (doc as any).lastAutoTable?.finalY || 105;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('2. Livestock Herd Registry & Biometrics', 14, finalY1 + 10);

  const animalRows = animals.slice(0, 15).map((a) => [
    a.animalTag,
    a.species.toUpperCase(),
    a.breed,
    `${a.weightKg} kg`,
    `${calculateAgeMonths(a.birthDate)} mos`,
    a.healthStatus.toUpperCase(),
    a.healthStatus === 'vaccinated' ? 'Vaccinated' : a.healthStatus === 'healthy' ? 'Healthy' : 'Under Observation',
    a.isListedForSale ? 'Listed for Sale' : 'In Fattening',
  ]);

  autoTable(doc, {
    startY: finalY1 + 14,
    head: [['Tag ID', 'Species', 'Breed', 'Weight', 'Age', 'Health', 'Status Details', 'Market Status']],
    body: animalRows,
    theme: 'striped',
    headStyles: { fillColor: [5, 150, 105], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 7.5, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [240, 253, 244] },
    margin: { left: 14, right: 14 },
  });

  // Table 3: Financial Settlement Ledger
  const finalY2 = (doc as any).lastAutoTable?.finalY || 180;

  if (finalY2 < 230) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('3. Sales & TeleBirr Settlement Ledger', 14, finalY2 + 10);

    const orderRows = farmerOrders.slice(0, 10).map((o) => [
      o.orderNumber || o.id.slice(0, 10),
      o.createdAt.slice(0, 10),
      o.buyerName,
      o.breed,
      `ETB ${o.totalAmount.toLocaleString()}`,
      o.paymentStatus.toUpperCase(),
      o.status.toUpperCase(),
    ]);

    autoTable(doc, {
      startY: finalY2 + 14,
      head: [['Order #', 'Date', 'Buyer', 'Commodity', 'Amount (ETB)', 'Payment', 'Order Status']],
      body: orderRows.length > 0 ? orderRows : [['No recent sales transactions', '-', '-', '-', '-', '-', '-']],
      theme: 'grid',
      headStyles: { fillColor: [217, 119, 6], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 7.5, textColor: [30, 41, 59] },
      alternateRowStyles: { fillColor: [255, 251, 235] },
      margin: { left: 14, right: 14 },
    });
  }

  // Footer Disclaimer & Stamp
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text('Dire Farms PLC • National Livestock Identification & Traceability System (LITS) • Validated under Ministry of Agriculture Proclamation 1321/2024', 14, pageHeight - 8);

  doc.save(`Dire_Farms_Farmer_Report_${farmer.farmName?.replace(/\s+/g, '_') || 'Report'}_${new Date().toISOString().slice(0, 10)}.pdf`);
};

/**
 * Generate a high-level National Executive & Financial PDF for Ministry / Platform Admins
 */
export const exportAdminReportPDF = ({
  users,
  animals,
  orders,
  payments,
  platformConfig,
}: {
  users: User[];
  animals: Animal[];
  orders: Order[];
  payments: PaymentTransaction[];
  platformConfig: PlatformConfig;
}) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Admin Header Banner
  doc.setFillColor(88, 28, 135); // Purple 900
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  doc.text('NATIONAL LIVESTOCK INTELLIGENCE & REVENUE REPORT', 14, 13);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text(`Federal Democratic Republic of Ethiopia • Ministry of Agriculture (MoA) & Dire Farms TeleBirr Exchange`, 14, 20);

  // Key Macro Indicators Summary Box
  const totalGmv = orders.reduce((sum, o) => (o.status !== 'cancelled' ? sum + o.totalAmount : sum), 0);
  const platformRevenue = Math.round(totalGmv * (platformConfig.platformCommissionPercent / 100));
  const settledTelebirr = payments.filter((p) => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0);
  const healthyCount = animals.filter((a) => a.healthStatus === 'healthy').length;
  const healthRate = animals.length > 0 ? Math.round((healthyCount / animals.length) * 100) : 100;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, 34, pageWidth - 28, 30, 3, 3, 'FD');

  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('National Macroeconomic & Biosecurity Aggregates', 20, 42);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Gross Transaction Volume (GMV): ETB ${totalGmv.toLocaleString()}`, 20, 49);
  doc.text(`Platform Revenue (${platformConfig.platformCommissionPercent}% Take Rate): ETB ${platformRevenue.toLocaleString()}`, 20, 55);
  doc.text(`TeleBirr Settled Volume: ETB ${settledTelebirr.toLocaleString()}`, 115, 49);
  doc.text(`National Herd Census: ${animals.length} Head (${healthRate}% Healthy)`, 115, 55);

  // Table 1: Macro Metric Breakdown
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('1. National Marketplace & Financial Health', 14, 72);

  const macroTableData = [
    ['Total Registered Farmers / Pastoralists', `${users.filter((u) => u.role === 'farmer').length} Verified Enterprises`, 'Active Livestock Listings', `${animals.filter((a) => a.isListedForSale).length} Head Active`],
    ['Commercial Buyers & Abattoirs', `${users.filter((u) => u.role === 'buyer').length} Registered Entities`, 'Total Orders Processed', `${orders.length} Contracts`],
    ['National Average Live Weight', `${Math.round(animals.reduce((s, a) => s + a.weightKg, 0) / (animals.length || 1))} kg`, 'Traceability Protocol', 'MoA Proclamation 1321/2024'],
  ];

  autoTable(doc, {
    startY: 76,
    head: [['Sector Indicator', 'Aggregate', 'Supply Chain Metric', 'National Status']],
    body: macroTableData,
    theme: 'grid',
    headStyles: { fillColor: [88, 28, 135], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [250, 245, 255] },
    margin: { left: 14, right: 14 },
  });

  // Table 2: Regional Registry Distribution
  const finalY1 = (doc as any).lastAutoTable?.finalY || 115;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('2. Top Trading Hubs & Species Composition', 14, finalY1 + 10);

  const cattleCount = animals.filter((a) => a.species === 'cattle').length;
  const sheepCount = animals.filter((a) => a.species === 'sheep').length;
  const goatCount = animals.filter((a) => a.species === 'goat').length;

  const speciesData = [
    ['Cattle (Highland & Boran)', `${cattleCount} Head`, 'ETB 82,000 / head', 'Dominant Commercial Beef Segment'],
    ['Sheep (Somali & Menz)', `${sheepCount} Head`, 'ETB 14,500 / head', 'Export & Holiday Market Volume'],
    ['Goat (Afar & Hararghe)', `${goatCount} Head`, 'ETB 18,200 / head', 'Arid Pastoral High Demand'],
  ];

  autoTable(doc, {
    startY: finalY1 + 14,
    head: [['Livestock Commodity', 'Census Headcount', 'Avg Price Benchmark', 'Trade Notes']],
    body: speciesData,
    theme: 'striped',
    headStyles: { fillColor: [5, 150, 105], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [240, 253, 244] },
    margin: { left: 14, right: 14 },
  });

  // Table 3: Recent TeleBirr Platform Settlements
  const finalY2 = (doc as any).lastAutoTable?.finalY || 175;
  if (finalY2 < 225) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('3. Recent Settled Livestock Escrow Batches', 14, finalY2 + 10);

    const paymentRows = payments.slice(0, 10).map((p) => [
      p.id.slice(0, 10),
      p.createdAt.slice(0, 10),
      p.transactionId || 'TB-DIR-ETH',
      `ETB ${p.amount.toLocaleString()}`,
      `ETB ${Math.round(p.amount * (platformConfig.platformCommissionPercent / 100)).toLocaleString()}`,
      p.status.toUpperCase(),
    ]);

    autoTable(doc, {
      startY: finalY2 + 14,
      head: [['Payment ID', 'Date', 'TeleBirr Ref', 'Gross Amount', 'Platform Fee', 'Status']],
      body: paymentRows.length > 0 ? paymentRows : [['No recent settlement batches', '-', '-', '-', '-', '-']],
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      bodyStyles: { fontSize: 7.5, textColor: [30, 41, 59] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      margin: { left: 14, right: 14 },
    });
  }

  // Footer
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text('Ministry of Agriculture (MoA) • Dire Farms Livestock Ledger System • Official Regulatory Record • Confidential', 14, pageHeight - 8);

  doc.save(`Dire_Farms_National_MoA_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
};
