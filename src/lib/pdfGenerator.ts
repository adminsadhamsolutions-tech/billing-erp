import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { TransactionWithParty, Profile } from '@/types/database.types';

const INR = (amount: number) => `Rs. ${amount.toFixed(2)}`;

export async function generateInvoicePDF(
  transaction: TransactionWithParty,
  profile: Profile
): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  
  // Header
  doc.setFillColor(11, 19, 43);
  doc.rect(0, 0, pageW, 35, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text(profile.business_name || 'Vespera POS', 14, 15);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('TAX INVOICE', pageW - 14, 12, { align: 'right' });
  doc.text(`GSTIN: ${profile.gstin || 'N/A'}`, pageW - 14, 18, { align: 'right' });
  doc.text(profile.phone || '', pageW - 14, 24, { align: 'right' });
  doc.text(profile.address || '', 14, 24);
  
  // Invoice details box
  doc.setTextColor(0, 0, 0);
  doc.setFillColor(244, 246, 249);
  doc.rect(0, 35, pageW, 18, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`Invoice No: ${transaction.invoice_number}`, 14, 43);
  doc.text(`Date: ${new Date(transaction.transaction_date).toLocaleDateString('en-IN')}`, 14, 49);
  const statusColors: Record<string, [number, number, number]> = {
    PAID: [5, 150, 105], OPEN: [29, 98, 240], OVERDUE: [220, 38, 38], DRAFT: [156, 163, 175]
  };
  const [r, g, b] = statusColors[transaction.status] || [0,0,0];
  doc.setTextColor(r, g, b);
  doc.text(`Status: ${transaction.status}`, pageW - 14, 43, { align: 'right' });
  doc.setTextColor(0, 0, 0);
  doc.text(`Payment: ${transaction.payment_mode}`, pageW - 14, 49, { align: 'right' });
  
  // Buyer/Seller info
  let y = 60;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('BILL FROM', 14, y);
  doc.text('BILL TO', pageW / 2 + 5, y);
  doc.setFont('helvetica', 'normal');
  doc.text(profile.business_name || '', 14, y + 5);
  doc.text(profile.address || '', 14, y + 10, { maxWidth: 85 });
  doc.text(`GSTIN: ${profile.gstin || 'N/A'}`, 14, y + 20);
  
  const party = transaction.parties;
  if (party) {
    doc.text(party.name, pageW / 2 + 5, y + 5);
    doc.text(party.address || '', pageW / 2 + 5, y + 10, { maxWidth: 85 });
    doc.text(`GSTIN: ${party.gstin || 'Unregistered'}`, pageW / 2 + 5, y + 20);
    if (party.phone) doc.text(`Ph: ${party.phone}`, pageW / 2 + 5, y + 25);
  }
  
  y += 35;
  doc.setDrawColor(220, 220, 220);
  doc.line(14, y, pageW - 14, y);
  y += 5;
  
  // Items table
  const items = transaction.transaction_items || [];
  const isInterState = transaction.is_inter_state;
  
  const taxHeaders = isInterState 
    ? ['#', 'Item / HSN', 'Qty', 'Rate', 'Disc%', 'Taxable', 'IGST', 'Total']
    : ['#', 'Item / HSN', 'Qty', 'Rate', 'Disc%', 'Taxable', 'CGST', 'SGST', 'Total'];
  
  const taxRows = items.map((item, i) => {
    const half = item.tax_amount / 2;
    if (isInterState) {
      return [i + 1, `${item.name}\n${item.hsn_sac || ''}`, item.quantity, INR(item.unit_price), `${item.discount_percent}%`, INR(item.taxable_amount), INR(item.tax_amount), INR(item.total_amount)];
    }
    return [i + 1, `${item.name}\n${item.hsn_sac || ''}`, item.quantity, INR(item.unit_price), `${item.discount_percent}%`, INR(item.taxable_amount), INR(half), INR(half), INR(item.total_amount)];
  });
  
  autoTable(doc, {
    startY: y,
    head: [taxHeaders],
    body: taxRows,
    theme: 'striped',
    headStyles: { fillColor: [11, 19, 43], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8 },
    margin: { left: 14, right: 14 },
  });
  
  const finalY = (doc as any).lastAutoTable.finalY + 5;
  
  // Totals
  const totalsData = [
    ['Subtotal', INR(transaction.subtotal)],
    ['Discount', `-${INR(transaction.discount_amount)}`],
    isInterState ? ['IGST', INR(transaction.tax_amount)] : ['CGST + SGST', INR(transaction.tax_amount)],
    ['Round Off', INR(transaction.round_off)],
    ['TOTAL', INR(transaction.total_amount)],
  ];
  
  autoTable(doc, {
    startY: finalY,
    body: totalsData,
    theme: 'plain',
    columnStyles: { 0: { halign: 'right' }, 1: { halign: 'right', fontStyle: 'bold' } },
    margin: { left: pageW / 2, right: 14 },
    bodyStyles: { fontSize: 9 },
    didParseCell: (data) => {
      if (data.row.index === totalsData.length - 1) {
        data.cell.styles.fillColor = [11, 19, 43];
        data.cell.styles.textColor = [255, 255, 255];
        data.cell.styles.fontStyle = 'bold';
        data.cell.styles.fontSize = 11;
      }
    }
  });
  
  const totalsFinalY = (doc as any).lastAutoTable.finalY + 8;
  
  // Bank details
  if (profile.bank_name || profile.account_number) {
    doc.setFillColor(244, 246, 249);
    doc.rect(14, totalsFinalY, 90, 25, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(0, 0, 0);
    doc.text('BANK DETAILS', 18, totalsFinalY + 6);
    doc.setFont('helvetica', 'normal');
    doc.text(`Bank: ${profile.bank_name || ''}`, 18, totalsFinalY + 11);
    doc.text(`A/C No: ${profile.account_number || ''}`, 18, totalsFinalY + 16);
    doc.text(`IFSC: ${profile.ifsc_code || ''}`, 18, totalsFinalY + 21);
  }
  
  if (profile.upi_id) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(`UPI: ${profile.upi_id}`, 18, totalsFinalY + 28);
  }
  
  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 15;
  doc.setDrawColor(220, 220, 220);
  doc.line(14, footerY - 5, pageW - 14, footerY - 5);
  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  doc.text('This is a computer-generated invoice. No signature required.', pageW / 2, footerY, { align: 'center' });
  doc.text('Terms: Payment due within 30 days. Goods once sold will not be taken back.', pageW / 2, footerY + 4, { align: 'center' });
  doc.text(`Generated by Vespera POS | ${profile.upi_id || ''}`, pageW / 2, footerY + 8, { align: 'center' });
  
  doc.save(`${transaction.invoice_number}.pdf`);
}
