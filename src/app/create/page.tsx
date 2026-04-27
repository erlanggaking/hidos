"use client";

import { useDocumentStore } from "@/lib/store";
import { Plus, Trash2, CheckCircle2, ChevronRight, FileOutput, Edit3, Download, Eye, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { useState, useEffect } from "react";
import { pdf } from '@react-pdf/renderer';
import { InvoiceDocument } from "@/components/pdf/InvoiceDocument";
import { DeliveryNoteDocument } from "@/components/pdf/DeliveryNoteDocument";
import { QuotationDocument } from "@/components/pdf/QuotationDocument";
import { ProformaInvoiceDocument } from "@/components/pdf/ProformaInvoiceDocument";
import { useRouter } from "next/navigation";

type DocType = 'INVOICE' | 'SURAT_JALAN' | 'PENAWARAN' | 'PROFORMA_INVOICE';

interface Client {
  id: string;
  client_id_code: string;
  name: string;
  address: string;
}

export default function CreateDocument() {
  const router = useRouter();
  const { 
    clientName, 
    clientAddress, 
    clientIdCode,
    documentDate, 
    items, 
    setClientName, 
    setClientAddress, 
    setClientIdCode,
    setDocumentDate, 
    addItem, 
    updateItem, 
    removeItem, 
    resetForm 
  } = useDocumentStore();

  const [isGenerating, setIsGenerating] = useState<false | DocType>(false);
  const [successMsg, setSuccessMsg] = useState("");
  
  // Clients Logic
  const [clientsDb, setClientsDb] = useState<Client[]>([]);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const { data, error } = await supabase.from('clients').select('*').order('name', { ascending: true });
      if (!error && data) {
        setClientsDb(data);
      }
    } catch (e) {
      console.error("Error fetching clients", e);
    }
  };

  const handleClientNameChange = (nameInput: string) => {
    setClientName(nameInput);
    // Auto-fill logic
    const existingClient = clientsDb.find(c => c.name.toLowerCase() === nameInput.toLowerCase());
    if (existingClient) {
      setClientAddress(existingClient.address);
      setClientIdCode(existingClient.client_id_code);
    } else {
      setClientIdCode(''); // Indicates this is a new client
    }
  };
  
  // Preview State
  const [previewMode, setPreviewMode] = useState<boolean>(false);
  const [previewType, setPreviewType] = useState<DocType | null>(null);
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);
  const [previewDocNo, setPreviewDocNo] = useState<string>("");
  const [previewClientId, setPreviewClientId] = useState<string>("");

  const handlePreview = async (type: DocType) => {
    if (!clientName || !clientAddress || !documentDate) {
      alert("Mohon lengkapi Data Klien (Nama, Alamat, Tanggal) terlebih dahulu.");
      return;
    }
    
    // Validasi item
    const hasEmptyItem = items.some(item => !item.item_name || item.quantity === 0 || item.quantity === '');
    if (hasEmptyItem) {
      alert("Mohon periksa kembali detail barang. Nama tidak boleh kosong dan kuantitas harus di atas 0.");
      return;
    }

    setIsGenerating(type);
    setSuccessMsg("");

    try {
      // 1. SEQUENTIAL NUMBERING LOGIC
      const prefix = type === 'INVOICE' ? 'INV' : type === 'PENAWARAN' ? 'PNW' : type === 'PROFORMA_INVOICE' ? 'PI' : 'SJ';
      const datePart = documentDate.replace(/-/g, ''); // YYYYMMDD
      const monthPrefix = datePart.substring(0, 6); // YYYYMM
      
      const { data: lastDocs, error: seqError } = await supabase
        .from('documents')
        .select('document_no')
        .eq('type', type)
        .ilike('document_no', `${prefix}-${monthPrefix}%`)
        .order('document_no', { ascending: false })
        .limit(1);
        
      let sequenceNumber = 1;
      if (lastDocs && lastDocs.length > 0) {
        const lastDocNo = lastDocs[0].document_no;
        const lastParts = lastDocNo.split('-');
        if (lastParts.length >= 3) {
          const countStr = lastParts[2];
          const countParsed = parseInt(countStr, 10);
          if (!isNaN(countParsed)) {
            sequenceNumber = countParsed + 1;
          }
        }
      }
      const sequenceString = sequenceNumber.toString().padStart(4, '0');
      const documentNo = `${prefix}-${datePart}-${sequenceString}`;
      
      setPreviewDocNo(documentNo);
      setPreviewType(type);

      // 2. CLIENT ID LOGIC
      let finalClientIdCode = clientIdCode;
      if (!finalClientIdCode) {
        // Speculative new ID code
        const newCode = `CUST-${(clientsDb.length + 1).toString().padStart(4, '0')}`;
        finalClientIdCode = newCode;
      }
      setPreviewClientId(finalClientIdCode);

      // 3. GENERATE PDF BLOB
      const itemsToRender = items.map(item => ({
        item_name: item.item_name,
        quantity: Number(item.quantity) || 1,
        unit_price: type === 'SURAT_JALAN' ? 0 : (Number(item.unit_price) || 0)
      }));

      const props = {
        documentNo,
        date: documentDate,
        clientIdCode: finalClientIdCode,
        clientName,
        clientAddress,
        items: itemsToRender,
      };

      const docElement = type === 'INVOICE' 
        ? <InvoiceDocument {...props} /> 
        : type === 'PENAWARAN'
        ? <QuotationDocument {...props} />
        : type === 'PROFORMA_INVOICE'
        ? <ProformaInvoiceDocument {...props} />
        : <DeliveryNoteDocument {...props} />;
        
      const blob = await pdf(docElement).toBlob();
      const url = URL.createObjectURL(blob);
      setPreviewBlobUrl(url);
      setPreviewMode(true);

    } catch (error) {
      console.error("Error generating preview:", error);
      alert("Terjadi kesalahan saat memproses *preview* dokumen.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEditAgain = () => {
    setPreviewMode(false);
    if (previewBlobUrl) {
      URL.revokeObjectURL(previewBlobUrl);
      setPreviewBlobUrl(null);
    }
  };

  const handleSaveAndDownload = async () => {
    if (!previewType || !previewDocNo) return;
    
    setIsGenerating(previewType);
    
    try {
      // 1. SAVE CLIENT IF NEW
      if (!clientIdCode) {
        const { error: clientInsertErr } = await supabase
          .from('clients')
          .insert({
            client_id_code: previewClientId,
            name: clientName,
            address: clientAddress
          });
        
        if (clientInsertErr && clientInsertErr.code !== '23505') { // ignore duplicate unique error just in case race condition
           console.error("Notice: Could not insert client", clientInsertErr);
        }
      }

      // 2. SAVE DOCUMENT TO SUPABASE
      const { data: insertedDoc, error: docError } = await supabase
        .from('documents')
        .insert({
          document_no: previewDocNo,
          type: previewType,
          client_name: clientName,
          client_address: clientAddress,
          document_date: documentDate
        })
        .select()
        .single();
      
      if (docError) {
        if (docError.code === '23505') {
            alert("Nomor Surat sudah ada di database (Seseorang mungkin baru saja membuat dokumen). Silakan Kembali Edit dan klik Preview lagi.");
            setIsGenerating(false);
            return;
        }
        throw docError;
      }

      // 3. SAVE ITEMS
      const itemsToInsert = items.map(item => ({
        document_id: insertedDoc.id,
        item_name: item.item_name,
        quantity: Number(item.quantity) || 1,
        unit_price: previewType === 'SURAT_JALAN' ? 0 : (Number(item.unit_price) || 0)
      }));

      const { error: itemsError } = await supabase
        .from('document_items')
        .insert(itemsToInsert);

      if (itemsError) throw itemsError;

      // 4. TRIGGER DOWNLOAD
      if (previewBlobUrl) {
        const link = document.createElement('a');
        link.href = previewBlobUrl;
        link.download = `${previewType}_${previewDocNo}.pdf`;
        link.click();
      }
      
      const docDescription = previewType === 'INVOICE' ? 'Invoice' : 
                            previewType === 'PENAWARAN' ? 'Penawaran' : 
                            previewType === 'PROFORMA_INVOICE' ? 'Proforma Invoice' : 'Surat Jalan';
      
      setSuccessMsg(`${docDescription} berhasil dibuat dan disimpan!`);
      setPreviewMode(false);
      resetForm();

      setTimeout(() => {
        router.push("/");
      }, 2000);

    } catch (error) {
      console.error("Error saving document:", error);
      alert("Terjadi kesalahan saat menyimpan dokumen ke database.");
    } finally {
      setIsGenerating(false);
    }
  };

  const totalInvoice = items.reduce((acc, item) => {
    const qty = typeof item.quantity === 'number' ? item.quantity : 0;
    const price = typeof item.unit_price === 'number' ? item.unit_price : 0;
    return acc + (qty * price);
  }, 0);

  const [showSuggestions, setShowSuggestions] = useState(false);
  const filteredClients = clientsDb.filter(c => c.name.toLowerCase().includes(clientName.toLowerCase()) && c.name.toLowerCase() !== clientName.toLowerCase() );

  // === PREVIEW UI ===
  if (previewMode && previewBlobUrl) {
    return (
      <div className="max-w-5xl mx-auto pb-16 h-[85vh] flex flex-col">
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900" style={{ fontFamily: 'var(--font-outfit)' }}>
              Preview {previewType === 'INVOICE' ? 'Invoice' : previewType === 'PENAWARAN' ? 'Penawaran' : previewType === 'PROFORMA_INVOICE' ? 'Proforma Invoice' : 'Surat Jalan'}
            </h1>
            <p className="text-slate-500 mt-1">Nomor Urut Dokumen: <strong className="text-indigo-600">{previewDocNo}</strong></p>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={handleEditAgain}
              className="px-5 py-2.5 bg-white border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition-all flex items-center gap-2 shadow-sm"
              disabled={!!isGenerating}
            >
              <Edit3 className="w-4 h-4" />
              Kembali Edit
            </button>
            <button
              onClick={handleSaveAndDownload}
              className="px-6 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-all flex items-center gap-2 shadow-md shadow-indigo-500/20"
              disabled={!!isGenerating}
            >
              {isGenerating ? (
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
              ) : (
                <Download className="w-4 h-4" />
              )}
              {isGenerating ? 'Menyimpan...' : 'Simpan & Unduh'}
            </button>
          </div>
        </div>
        
        <div className="flex-1 w-full glass-panel rounded-2xl overflow-hidden shadow-2xl shadow-slate-300/30 border border-slate-200">
          <iframe 
            src={previewBlobUrl} 
            className="w-full h-full border-0" 
            title="PDF Preview"
          ></iframe>
        </div>
      </div>
    );
  }

  // === FORM UI ===
  return (
    <div className="max-w-4xl mx-auto pb-16">
      <div className="mb-8 pt-4">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900" style={{ fontFamily: 'var(--font-outfit)' }}>
          Buat Dokumen Baru
        </h1>
        <p className="text-slate-600 mt-2.5 text-lg">
          Lengkapi formulir di bawah ini untuk menghasilkan PDF Dokumen secara otomatis.
        </p>
      </div>

      {successMsg && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-3 shadow-sm animate-fade-in">
          <div className="bg-emerald-100 p-1.5 rounded-full">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="font-semibold">{successMsg}</p>
        </div>
      )}

      <div className="space-y-8">
        
        {/* Client Details Section */}
        <div className="glass-panel rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5">
          <div className="px-6 py-5 border-b border-slate-200/50 bg-white/40 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">1</div>
            <h2 className="text-lg font-bold text-slate-800" style={{ fontFamily: 'var(--font-outfit)' }}>Detail Klien</h2>
          </div>
          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-7 bg-white/60 relative">
            <div className="space-y-5">
              <div className="relative">
                <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">
                  Nama Perusahaan / Klien <span className="text-red-500">*</span>
                  {clientIdCode && <span className="ml-2 text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">TERDAFTAR</span>}
                </label>
                <input 
                  type="text" 
                  value={clientName}
                  onChange={(e) => {
                    handleClientNameChange(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all shadow-sm group relative z-20"
                  placeholder="Ketik untuk memilih atau menambah klien baru..."
                  autoComplete="off"
                />
                
                {/* Custom Autocomplete Dropdown */}
                {showSuggestions && filteredClients.length > 0 && (
                  <ul className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-60 overflow-y-auto hidden-scrollbar divide-y divide-slate-100">
                    {filteredClients.map(c => (
                      <li 
                        key={c.id} 
                        className="px-4 py-3 hover:bg-indigo-50 cursor-pointer transition-colors"
                        onClick={() => {
                          handleClientNameChange(c.name);
                          setShowSuggestions(false);
                        }}
                      >
                        <div className="font-semibold text-slate-800">{c.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate">{c.address}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">Tanggal Dokumen <span className="text-red-500">*</span></label>
                <input 
                  type="date" 
                  value={documentDate}
                  onChange={(e) => setDocumentDate(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all shadow-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5 ml-1">Alamat Penagihan / Pengiriman <span className="text-red-500">*</span></label>
              <textarea 
                value={clientAddress}
                onChange={(e) => setClientAddress(e.target.value)}
                rows={5}
                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all shadow-sm resize-none"
                placeholder="Alamat jalan, gedung, RT/RW, kota, kodepos..."
              />
            </div>
          </div>
        </div>

        {/* Items Section */}
        <div className="glass-panel rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/5">
          <div className="flex px-6 py-5 border-b border-slate-200/50 bg-white/40 justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 font-bold text-sm">2</div>
              <h2 className="text-lg font-bold text-slate-800" style={{ fontFamily: 'var(--font-outfit)' }}>Rincian Barang</h2>
            </div>
            <button 
              onClick={addItem}
              className="text-sm flex items-center justify-center gap-1.5 bg-white border border-slate-200 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-indigo-600 rounded-lg transition-all font-semibold shadow-sm"
            >
              <Plus className="w-4 h-4" /> Tambah Baris
            </button>
          </div>
          
          <div className="p-4 sm:p-6 sm:pb-2 overflow-x-auto bg-white/60">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="text-xs uppercase tracking-wider text-slate-500 font-bold">
                  <th className="py-3 px-3 w-1/2">Nama/Deskripsi Barang</th>
                  <th className="py-3 px-3 w-28 text-center">Kuantitas</th>
                  <th className="py-3 px-3 w-48 text-right">Harga Satuan (Rp)</th>
                  <th className="py-3 px-3 w-12 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, index) => (
                  <tr key={item.id} className="group">
                    <td className="p-2">
                      <input 
                        type="text" 
                        value={item.item_name}
                        onChange={(e) => updateItem(item.id, 'item_name', e.target.value)}
                        placeholder="Ketikkan nama barang..."
                        className="w-full px-4 py-2.5 bg-white/80 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-shadow"
                      />
                    </td>
                    <td className="p-2">
                      <input 
                        type="number" 
                        min="1"
                        value={item.quantity}
                        onChange={(e) => {
                          const val = e.target.value === '' ? '' : parseInt(e.target.value);
                          updateItem(item.id, 'quantity', val);
                        }}
                        className="w-full px-4 py-2.5 bg-white/80 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-center outline-none transition-shadow"
                        placeholder="1"
                      />
                    </td>
                    <td className="p-2">
                      <input 
                        type="number" 
                        min="0"
                        value={item.unit_price}
                        onChange={(e) => {
                          const val = e.target.value === '' ? '' : parseInt(e.target.value);
                          updateItem(item.id, 'unit_price', val);
                        }}
                        className="w-full px-4 py-2.5 bg-white/80 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 text-right outline-none transition-shadow font-mono"
                        placeholder="0"
                      />
                    </td>
                    <td className="p-2 text-center">
                      <button 
                        onClick={() => removeItem(item.id)}
                        disabled={items.length === 1}
                        className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg transition-all disabled:opacity-30 disabled:hover:text-slate-300 disabled:hover:bg-transparent"
                        title="Hapus baris"
                      >
                        <Trash2 className="w-5 h-5 mx-auto" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {/* Total Summary */}
            <div className="mt-4 p-5 bg-gradient-to-r from-slate-50 to-indigo-50/30 rounded-2xl border border-indigo-100/50 flex justify-end items-center">
              <div className="text-right">
                <span className="text-sm font-semibold text-slate-500 mr-4 tracking-wide">ESTIMASI TOTAL INVOICE:</span>
                <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-700 to-purple-600" style={{ fontFamily: 'var(--font-outfit)' }}>
                  Rp {totalInvoice.toLocaleString('id-ID')}
                </span>
                <p className="text-[11px] text-slate-400 mt-1 font-medium italic">*Total harga ini hanya muncul pada Invoice / Penawaran (Tidak pada Surat Jalan)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-6">
          <button
            onClick={() => handlePreview('PENAWARAN')}
            disabled={!!isGenerating}
            className="flex-1 group relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 p-[1px] shadow-lg shadow-amber-500/20 transition-all hover:shadow-amber-500/40 hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            <div className="relative flex h-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-4">
              {isGenerating === 'PENAWARAN' ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <Eye className="w-5 h-5 text-white/90" />
              )}
              <span className="text-white font-bold tracking-wide">Penawaran</span>
            </div>
          </button>
          
          <button
            onClick={() => handlePreview('SURAT_JALAN')}
            disabled={!!isGenerating}
            className="flex-1 group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 p-[1px] shadow-lg shadow-emerald-500/20 transition-all hover:shadow-emerald-500/40 hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            <div className="relative flex h-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 py-4">
              {isGenerating === 'SURAT_JALAN' ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <Eye className="w-5 h-5 text-white/90" />
              )}
              <span className="text-white font-bold tracking-wide">Surat Jalan</span>
            </div>
          </button>

          <button
            onClick={() => handlePreview('PROFORMA_INVOICE')}
            disabled={!!isGenerating}
            className="flex-1 group relative overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 p-[1px] shadow-lg shadow-cyan-500/20 transition-all hover:shadow-cyan-500/40 hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            <div className="relative flex h-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-600 px-4 py-4">
              {isGenerating === 'PROFORMA_INVOICE' ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <Eye className="w-5 h-5 text-white/90" />
              )}
              <span className="text-white font-bold tracking-wide text-xs">Proforma Invoice</span>
            </div>
          </button>

          <button
            onClick={() => handlePreview('INVOICE')}
            disabled={!!isGenerating}
            className="flex-1 group relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 p-[1px] shadow-lg shadow-indigo-500/20 transition-all hover:shadow-indigo-500/40 hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
            <div className="relative flex h-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-700 px-4 py-4">
              {isGenerating === 'INVOICE' ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <Eye className="w-5 h-5 text-white/90" />
              )}
              <span className="text-white font-bold tracking-wide">Invoice</span>
            </div>
          </button>
          
        </div>
        <p className="text-center text-slate-400 text-sm italic mt-2">Sistem menggunakan penomoran berurut otomatis yang di-reset per bulan.</p>

      </div>
    </div>
  );
}
