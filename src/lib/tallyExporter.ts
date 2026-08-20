import type { TransactionWithParty } from '@/types/database.types';

export function exportToTallyXML(transaction: TransactionWithParty, businessName: string): void {
  const date = new Date(transaction.transaction_date);
  const tallyDate = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const partyName = transaction.parties?.name || 'Cash';
  const isInterState = transaction.is_inter_state;

  const ledgerEntries = transaction.transaction_items.map(item => {
    const half = item.tax_amount / 2;
    const taxLedgers = isInterState
      ? `<ALLLEDGERENTRIES.LIST>
          <LEDGERNAME>IGST @${item.gst_rate}%</LEDGERNAME>
          <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
          <AMOUNT>-${item.tax_amount.toFixed(2)}</AMOUNT>
        </ALLLEDGERENTRIES.LIST>`
      : `<ALLLEDGERENTRIES.LIST>
          <LEDGERNAME>CGST @${item.gst_rate / 2}%</LEDGERNAME>
          <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
          <AMOUNT>-${half.toFixed(2)}</AMOUNT>
        </ALLLEDGERENTRIES.LIST>
        <ALLLEDGERENTRIES.LIST>
          <LEDGERNAME>SGST @${item.gst_rate / 2}%</LEDGERNAME>
          <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
          <AMOUNT>-${half.toFixed(2)}</AMOUNT>
        </ALLLEDGERENTRIES.LIST>`;

    return `<ALLINVENTORYENTRIES.LIST>
      <STOCKITEMNAME>${item.name}</STOCKITEMNAME>
      <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
      <RATE>${item.unit_price.toFixed(2)}/Nos</RATE>
      <AMOUNT>-${item.taxable_amount.toFixed(2)}</AMOUNT>
      <ACTUALQTY>${item.quantity} Nos</ACTUALQTY>
      <BILLEDQTY>${item.quantity} Nos</BILLEDQTY>
      <BATCHALLOCATIONS.LIST>
        <GODOWNNAME>Main Location</GODOWNNAME>
        <BATCHNAME>Primary Batch</BATCHNAME>
        <AMOUNT>-${item.taxable_amount.toFixed(2)}</AMOUNT>
        <ACTUALQTY>${item.quantity} Nos</ACTUALQTY>
        <BILLEDQTY>${item.quantity} Nos</BILLEDQTY>
      </BATCHALLOCATIONS.LIST>
      <ACCOUNTINGALLOCATIONS.LIST>
        <LEDGERNAME>Sales</LEDGERNAME>
        <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>
        <AMOUNT>-${item.taxable_amount.toFixed(2)}</AMOUNT>
      </ACCOUNTINGALLOCATIONS.LIST>
    </ALLINVENTORYENTRIES.LIST>
    ${taxLedgers}`;
  }).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Import Data</TALLYREQUEST>
  </HEADER>
  <BODY>
    <IMPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>Vouchers</REPORTNAME>
        <STATICVARIABLES>
          <SVCURRENTCOMPANY>${businessName}</SVCURRENTCOMPANY>
        </STATICVARIABLES>
      </REQUESTDESC>
      <REQUESTDATA>
        <TALLYMESSAGE xmlns:UDF="TallyUDF">
          <VOUCHER VCHTYPE="Sales" ACTION="Create">
            <DATE>${tallyDate}</DATE>
            <NARRATION>Invoice ${transaction.invoice_number} - ${partyName}</NARRATION>
            <VOUCHERTYPENAME>Sales</VOUCHERTYPENAME>
            <VOUCHERNUMBER>${transaction.invoice_number}</VOUCHERNUMBER>
            <PARTYLEDGERNAME>${partyName}</PARTYLEDGERNAME>
            <ALLLEDGERENTRIES.LIST>
              <LEDGERNAME>${partyName}</LEDGERNAME>
              <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>
              <AMOUNT>${transaction.total_amount.toFixed(2)}</AMOUNT>
            </ALLLEDGERENTRIES.LIST>
            ${ledgerEntries}
          </VOUCHER>
        </TALLYMESSAGE>
      </REQUESTDATA>
    </IMPORTDATA>
  </BODY>
</ENVELOPE>`;

  const blob = new Blob([xml], { type: 'text/xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${transaction.invoice_number}_tally.xml`;
  a.click();
  URL.revokeObjectURL(url);
}
