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
  
  // Header Right
  headerRight: {
    width: '40%',
    alignItems: 'flex-end',
  },
  titleInvoice: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    color: '#6582c6',
    marginBottom: 10,
    letterSpacing: 1,
  },
  infoGrid: {
    width: '100%',
  },
  infoRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#e5e7eb',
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

  // Bill To Section (DELIVER TO)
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
    borderBottomWidth: 1,
    borderColor: '#000',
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
  colBarang: { width: '80%', textAlign: 'left', paddingLeft: 8 },
  colQty: { width: '20%', borderRightWidth: 0 },
  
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
  
  // Signatures
  signatureSection: {
    marginTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  signatureBox: {
    alignItems: 'center',
    width: 150,
  },
  signatureText: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 9,
  },
  signatureLine: {
    borderTopWidth: 1,
    borderColor: '#333333',
    width: '100%',
    marginTop: 50,
    paddingTop: 5,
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
}

interface DeliveryNoteDocumentProps {
  documentNo: string;
  date: string;
  clientIdCode?: string;
  clientName: string;
  clientAddress: string;
  items: Item[];
}

export const DeliveryNoteDocument: React.FC<DeliveryNoteDocumentProps> = ({
  documentNo,
  date,
  clientIdCode,
  clientName,
  clientAddress,
  items,
}) => {
  // Pad items to a minimum of 10 rows to maintain table structure
  const paddedItems = [...items];
  const emptyRowsNeeded = Math.max(0, 10 - items.length);
  for (let i = 0; i < emptyRowsNeeded; i++) {
    paddedItems.push({ item_name: '', quantity: 0 });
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
            <Text style={styles.titleInvoice}>SURAT JALAN</Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>DATE</Text>
                <Text style={[styles.infoValue, { borderBottomWidth: 1, borderColor: '#000' }]}>
                  {new Date(date).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>SURAT JALAN #</Text>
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

        {/* DELIVER TO */}
        <View style={styles.billToContainer}>
          <View style={styles.billToHeader}>
            <Text style={styles.billToHeaderText}>DELIVER TO</Text>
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
          </View>
          
          {/* TABLE BODY */}
          {paddedItems.map((item, i) => (
            <View key={i} style={[styles.tableRow, i % 2 !== 0 ? styles.tableRowBg : {}]}>
              <Text style={[styles.tableCell, styles.tableCellLeft, styles.colBarang]}>{item.item_name}</Text>
              <Text style={[styles.tableCell, styles.colQty, { textAlign: 'center' }]}>
                {item.quantity > 0 ? `${item.quantity} pcs` : ''}
              </Text>
            </View>
          ))}
        </View>

        {/* SIGNATURES */}
        <View style={styles.signatureSection}>
          <View style={styles.signatureBox}>
            <Text style={styles.signatureText}>Penerima,</Text>
            <View style={styles.signatureLine}>
              <Text style={{ textAlign: 'center', fontSize: 9 }}>(Nama & Terang)</Text>
            </View>
          </View>
          <View style={styles.signatureBox}>
            <Text style={styles.signatureText}>Pengirim,</Text>
            <View style={styles.signatureLine}>
              <Text style={{ textAlign: 'center', fontSize: 9 }}>(Admin / Gudang)</Text>
            </View>
          </View>
        </View>
        
        {/* FOOTER */}
        <View style={styles.footerText}>
          <Text>Harap periksa barang sebelum ditandatangani. Dokumen ini sah sebagai bukti serah terima barang.</Text>
          <Text style={{ marginTop: 2 }}>Jika ada pertanyaan, silakan hubungi Hans (081219454686)</Text>
          <Text style={[styles.signatureText, { marginTop: 4 }]}>Terima Kasih Atas Kepercayaan Anda!</Text>
        </View>

      </Page>
    </Document>
  );
};
