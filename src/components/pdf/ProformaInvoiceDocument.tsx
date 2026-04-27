import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';

// Register standard fonts
Font.register({
  family: 'Helvetica',
  fonts: [
    { src: 'https://cdn.jsdelivr.net/npm/@canvas-fonts/helvetica@1.0.4/Helvetica.ttf' },
    { src: 'https://cdn.jsdelivr.net/npm/@canvas-fonts/helvetica@1.0.4/Helvetica-Bold.ttf', fontWeight: 'bold' }
  ]
});

const themeColor = '#3b5494'; // Muted dark blue like the example
const lightGrayBg = '#f3f4f6';

const styles = StyleSheet.create({
  page: {
    paddingTop: 40,
    paddingBottom: 40,
    paddingLeft: 40,
    paddingRight: 40,
    fontSize: 9,
    fontFamily: 'Helvetica',
    color: '#000000',
  },
  
  // Header Section
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  companyInfo: {
    width: '50%',
  },
  logoPlaceholder: {
    marginBottom: 5,
  },
  logoTextHis: {
    fontSize: 32,
    fontFamily: 'Helvetica-Bold',
    color: themeColor,
    letterSpacing: -1,
  },
  logoTextSub: {
    fontSize: 10,
    fontFamily: 'Helvetica-Bold',
  },
  companyDetails: {
    fontSize: 9,
    lineHeight: 1.4,
  },
  
  // Header Right (Invoice text & details)
  headerRight: {
    width: '40%',
    alignItems: 'flex-end',
  },
  titleInvoice: {
    fontSize: 24,
    fontFamily: 'Helvetica-Bold',
    color: '#6582c6', // lighter blue from example
    marginBottom: 10,
    letterSpacing: 1,
  },
  infoGrid: {
    width: '100%',
  },
  infoRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#e5e7eb', // subtle border horizontally if needed, example has a grid
  },
  infoLabel: {
    width: '40%',
    padding: 3,
    textAlign: 'right',
    fontFamily: 'Helvetica',
    fontSize: 8,
  },
  infoValue: {
    width: '60%',
    padding: 3,
    textAlign: 'center',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderTopWidth: 1,
    borderColor: '#000',
    backgroundColor: 'white',
    fontSize: 8,
  },
  infoValueBottom: {
    borderBottomWidth: 1,
  },

  // Bill To Section
  billToContainer: {
    marginTop: 10,
    marginBottom: 20,
    width: '100%',
  },
  billToHeader: {
    backgroundColor: themeColor,
    padding: 4,
    paddingLeft: 8,
    marginBottom: 5,
  },
  billToHeaderText: {
    color: '#ffffff',
    fontFamily: 'Helvetica-Bold',
    fontSize: 9,
  },
  billToDetails: {
    paddingLeft: 8,
    lineHeight: 1.4,
  },
  
  // Main Table
  table: {
    width: '100%',
    flexDirection: 'column',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: themeColor,
  },
  tableHeaderCell: {
    color: '#ffffff',
    fontFamily: 'Helvetica-Bold',
    fontSize: 9,
    paddingVertical: 5,
    paddingHorizontal: 4,
    borderRightWidth: 1,
    borderColor: '#ffffff',
    textAlign: 'center',
  },
  colBarang: { width: '55%', textAlign: 'left', paddingLeft: 8 },
  colQty: { width: '10%' },
  colHarga: { width: '15%' },
  colTotal: { width: '20%', borderRightWidth: 0 },
  
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0,
  },
  tableRowBg: {
    backgroundColor: '#f6f6f6',
  },
  tableCell: {
    fontSize: 9,
    paddingVertical: 5,
    paddingHorizontal: 4,
    borderRightWidth: 1,
    borderColor: '#000000',
  },
  tableCellLeft: {
    borderLeftWidth: 1,
  },
  
  // Bottom Sections
  bottomSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 0,
    borderTopWidth: 1,
    borderColor: '#000000',
  },
  
  // Other Comments (Left Bottom)
  commentsContainer: {
    width: '50%',
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#000',
  },
  commentsHeader: {
    backgroundColor: themeColor,
    padding: 4,
  },
  commentsHeaderText: {
    color: '#ffffff',
    fontFamily: 'Helvetica-Bold',
    fontSize: 9,
  },
  commentsBody: {
    padding: 6,
    height: 60,
  },
  
  // Totals (Right Bottom)
  totalsContainer: {
    width: '40%',
    marginTop: 5,
  },
  totalRow: {
    flexDirection: 'row',
    marginBottom: 4,
    alignItems: 'center',
  },
  totalLabel: {
    width: '45%',
    textAlign: 'left',
    fontSize: 9,
  },
  totalValueContainer: {
    width: '55%',
  },
  totalValueBox: {
    backgroundColor: '#f6f6f6', /* Light grey for empty box */
    borderWidth: 1,
    borderColor: '#d1d5db',
    height: 14,
  },
  totalValueBoxNone: {
    textAlign: 'right',
    fontSize: 9,
    paddingRight: 4,
  },
  grandTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dbeafe', // light blue background
    paddingVertical: 3,
    marginTop: 2,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#000',
  },
  grandTotalLabel: {
    width: '45%',
    fontFamily: 'Helvetica-Bold',
    textAlign: 'left',
    paddingLeft: 4,
  },
  grandTotalValue: {
    width: '55%',
    textAlign: 'right',
    fontFamily: 'Helvetica-Bold',
    paddingRight: 4,
  },
  
  // Payment Details
  paymentDetails: {
    width: '100%',
    alignItems: 'flex-end',
    marginTop: 15,
  },
  paymentText: {
    textAlign: 'center',
    width: '40%',
    lineHeight: 1.4,
  },
  paymentBold: {
    fontFamily: 'Helvetica-Bold',
  },
  
  // Footer text
  footerText: {
    position: 'absolute',
    bottom: 30,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 9,
  }
});

interface Item {
  item_name: string;
  quantity: number;
  unit_price: number;
}

interface ProformaInvoiceDocumentProps {
  documentNo: string;
  date: string;
  clientIdCode?: string;
  clientName: string;
  clientAddress: string;
  items: Item[];
}

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
  }).format(amount);
};

export const ProformaInvoiceDocument: React.FC<ProformaInvoiceDocumentProps> = ({
  documentNo,
  date,
  clientIdCode,
  clientName,
  clientAddress,
  items,
}) => {
  const subtotal = items.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0);
  
  // Pad items to a minimum of 10 rows to maintain table structure like the example
  const paddedItems = [...items];
  const emptyRowsNeeded = Math.max(0, 10 - items.length);
  for (let i = 0; i < emptyRowsNeeded; i++) {
    paddedItems.push({ item_name: '', quantity: 0, unit_price: 0 });
  }

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        
        {/* HEADER */}
        <View style={styles.headerContainer}>
          <View style={styles.companyInfo}>
            <View style={styles.logoPlaceholder}>
              {/* Dummy Logo imitating "HIS" styling */}
              <Text style={styles.logoTextHis}><Text style={{ color: '#1d326a' }}>H</Text><Text style={{ color: '#ff6600' }}>IS</Text></Text>
              <Text style={styles.logoTextSub}>HINODE INDO SUPPLY</Text>
            </View>
            <View style={styles.companyDetails}>
              <Text>Jl.kamboja 2 no.69 A</Text>
              <Text>Jakarta Barat</Text>
              <Text>Phone: 081219454686</Text>
              <Text style={{ marginTop: 10 }}>Website: hidos.com</Text>
            </View>
          </View>
          
          <View style={styles.headerRight}>
            <Text style={[styles.titleInvoice, { fontSize: 18 }]}>PROFORMA INVOICE</Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>DATE</Text>
                <Text style={[styles.infoValue, { borderBottomWidth: 1, borderColor: '#000' }]}>
                  {new Date(date).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>PROFORMA #</Text>
                <Text style={[styles.infoValue, { borderBottomWidth: 1, borderColor: '#000' }]}>{documentNo}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>CUSTOMER ID</Text>
                <Text style={[styles.infoValue, styles.infoValueBottom, { backgroundColor: '#dbeafe', borderColor: '#000' }]}>
                  {clientIdCode || (clientName.length >= 3 ? `${clientName.substring(0,3).toUpperCase()}-01` : '')}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* BILL TO */}
        <View style={styles.billToContainer}>
          <View style={styles.billToHeader}>
            <Text style={styles.billToHeaderText}>BILL TO</Text>
          </View>
          <View style={styles.billToDetails}>
            <Text>{clientName}</Text>
            <Text style={{ marginTop: 6, color: '#333333' }}>{clientAddress}</Text>
          </View>
        </View>

        {/* TABLE HEADER */}
        <View style={styles.table}>
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderCell, styles.colBarang]}>Barang</Text>
            <Text style={[styles.tableHeaderCell, styles.colQty]}>Qty</Text>
            <Text style={[styles.tableHeaderCell, styles.colHarga]}>Harga</Text>
            <Text style={[styles.tableHeaderCell, styles.colTotal]}>Total</Text>
          </View>
          
          {/* TABLE BODY */}
          {paddedItems.map((item, i) => (
            <View key={i} style={[styles.tableRow, i % 2 !== 0 ? styles.tableRowBg : {}]}>
              <Text style={[styles.tableCell, styles.tableCellLeft, styles.colBarang]}>{item.item_name}</Text>
              <Text style={[styles.tableCell, styles.colQty, { textAlign: 'center' }]}>
                {item.quantity > 0 ? `${item.quantity} pcs` : ''}
              </Text>
              <Text style={[styles.tableCell, styles.colHarga, { textAlign: 'right' }]}>
                {item.unit_price > 0 ? formatCurrency(item.unit_price) : ''}
              </Text>
              {/* the Total column in example shows "Rp" aligned left and value right, we will combine or just right align */}
              <View style={[styles.tableCell, styles.colTotal, { flexDirection: 'row', justifyContent: 'space-between' }]}>
                <Text>{item.quantity > 0 && item.unit_price > 0 ? 'Rp' : ''}</Text>
                <Text>{item.quantity > 0 && item.unit_price > 0 ? formatCurrency(item.quantity * item.unit_price) : ''}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* BOTTOM SECTION */}
        <View style={styles.bottomSection}>
          
          {/* OTHER COMMENTS */}
          <View style={styles.commentsContainer}>
            <View style={styles.commentsHeader}>
              <Text style={styles.commentsHeaderText}>OTHER COMMENTS</Text>
            </View>
            <View style={styles.commentsBody}>
              <Text>- Harga diatas adalah Net</Text>
              <Text>- Proforma Invoice ini adalah penagihan sementara</Text>
            </View>
          </View>
          
          {/* TOTALS */}
          <View style={styles.totalsContainer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <View style={styles.totalValueContainer}>
                <Text style={styles.totalValueBoxNone}>Rp {formatCurrency(subtotal)}</Text>
              </View>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Taxable</Text>
              <View style={styles.totalValueContainer}>
                <Text style={styles.totalValueBoxNone}>-</Text>
              </View>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tax rate</Text>
              <View style={styles.totalValueContainer}>
                <View style={styles.totalValueBox}></View>
              </View>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tax due</Text>
              <View style={styles.totalValueContainer}>
                <Text style={styles.totalValueBoxNone}>-</Text>
              </View>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Other</Text>
              <View style={styles.totalValueContainer}>
                <View style={styles.totalValueBox}></View>
              </View>
            </View>
            
            <View style={styles.grandTotalRow}>
              <Text style={styles.grandTotalLabel}>TOTAL</Text>
              <Text style={styles.grandTotalValue}>Rp {formatCurrency(subtotal)}</Text>
            </View>
          </View>
          
        </View>

        {/* PAYMENT INSTRUCTIONS */}
        <View style={styles.paymentDetails}>
          <View style={styles.paymentText}>
            <Text style={{ marginBottom: 4 }}>Make all checks payable to</Text>
            <Text style={styles.paymentBold}>Syafvrina Maulida</Text>
            <Text style={styles.paymentBold}>BCA 7015225572</Text>
          </View>
        </View>
        
        {/* FOOTER */}
        <View style={styles.footerText}>
          <Text>If you have any questions about this proforma invoice, please contact</Text>
          <Text style={{ marginTop: 2 }}>Hans (081219454686)</Text>
          <Text style={[styles.paymentBold, { marginTop: 4 }]}>Thank You For Your Business!</Text>
        </View>

      </Page>
    </Document>
  );
};
