"use client";

import { useEffect, useState, useMemo } from "react";
import { supabase } from "@/lib/supabaseClient";
import { FileDown, FileText, LayoutDashboard, Trash2, Loader2, SearchX, Search, Eye, X, ArrowDownAZ, ArrowUpAZ, ArrowUpDown } from "lucide-react";
import { pdf } from '@react-pdf/renderer';
import { InvoiceDocument } from "@/components/pdf/InvoiceDocument";
import { DeliveryNoteDocument } from "@/components/pdf/DeliveryNoteDocument";
import { QuotationDocument } from "@/components/pdf/QuotationDocument";
import { ProformaInvoiceDocument } from "@/components/pdf/ProformaInvoiceDocument";

interface DocumentRecord {
  id: string;
  document_no: string;
  type: string;
  client_name: string;
  document_date: string;
  created_at: string;
}

type SortKey = 'document_no' | 'type' | 'client_name' | 'document_date';
type SortDirection = 'asc' | 'desc';

export default function Home() {
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Action states
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [viewingDocId, setViewingDocId] = useState<string | null>(null);
  const [viewingBlobUrl, setViewingBlobUrl] = useState<string | null>(null);
  
  // Search & Sort states
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState<{key: SortKey, direction: SortDirection}>({
    key: 'document_date', 
    direction: 'desc'
  });

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const { data, error } = await supabase
        .from("documents")
        // Get all including PENAWARAN
        .select("id, document_no, type, client_name, document_date, created_at")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setDocuments(data || []);
    } catch (err) {
      console.error("Error fetching documents:", err);
    } finally {
      setLoading(false);
    }
  };

  const getDocTypeComponent = (type: string, props: any) => {
    switch (type) {
      case 'INVOICE': return <InvoiceDocument {...props} />;
      case 'PENAWARAN': return <QuotationDocument {...props} />;
      case 'PROFORMA_INVOICE': return <ProformaInvoiceDocument {...props} />;
      default: return <DeliveryNoteDocument {...props} />;
    }
  };

  const generateDocBlobUrl = async (docId: string, type: string) => {
    const { data: fullDoc, error: docError } = await supabase
      .from("documents")
      .select("*, document_items(*)")
      .eq("id", docId)
      .single();
      
    if (docError) throw docError;

    const props = {
      documentNo: fullDoc.document_no,
      date: fullDoc.document_date,
      clientName: fullDoc.client_name,
      clientAddress: fullDoc.client_address,
      items: fullDoc.document_items,
    };

    const docElement = getDocTypeComponent(type, props);
    const blob = await pdf(docElement).toBlob();
    return URL.createObjectURL(blob);
  };

  const handleDownload = async (doc: DocumentRecord) => {
    try {
      setDownloadingId(doc.id);
      const url = await generateDocBlobUrl(doc.id, doc.type);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `${doc.type}_${doc.document_no}.pdf`;
      link.click();
      
      // Cleanup slightly delayed to ensure click registers
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      console.error("Error downloading document:", err);
      alert("Gagal mengunduh dokumen. Pastikan data lengkap.");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleView = async (doc: DocumentRecord) => {
    try {
      setViewingDocId(doc.id);
      const url = await generateDocBlobUrl(doc.id, doc.type);
      setViewingBlobUrl(url);
    } catch (err) {
      console.error("Error generating view document:", err);
      alert("Gagal memuat pratinjau dokumen.");
      setViewingDocId(null);
    }
  };

  const closeView = () => {
    if (viewingBlobUrl) {
      URL.revokeObjectURL(viewingBlobUrl);
    }
    setViewingBlobUrl(null);
    setViewingDocId(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus dokumen ini secara permanen?")) return;
    try {
      const { error } = await supabase.from('documents').delete().eq('id', id);
      if (error) throw error;
      setDocuments(docs => docs.filter(d => d.id !== id));
    } catch (err) {
      console.error("Error deleting document:", err);
      alert("Gagal menghapus dokumen.");
    }
  };

  const handleSort = (key: SortKey) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  // Filter & Sort Logic
  const processedDocuments = useMemo(() => {
    let filtered = documents;
    
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(doc => 
        doc.document_no.toLowerCase().includes(q) || 
        doc.client_name.toLowerCase().includes(q) ||
        doc.type.toLowerCase().includes(q)
      );
    }

    return filtered.sort((a, b) => {
      const { key, direction } = sortConfig;
      let valA = a[key];
      let valB = b[key];
      
      // Special sort handling depending on type
      if (key === 'document_date') {
        const dateA = new Date(valA).getTime();
        const dateB = new Date(valB).getTime();
        return direction === 'asc' ? dateA - dateB : dateB - dateA;
      }
      
      if (valA < valB) return direction === 'asc' ? -1 : 1;
      if (valA > valB) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [documents, searchQuery, sortConfig]);

  // UI Components helpers
  const SortIcon = ({ columnKey }: { columnKey: SortKey }) => {
    if (sortConfig.key !== columnKey) return <ArrowUpDown className="w-3 h-3 ml-1.5 opacity-40 group-hover:opacity-100 transition-opacity" />;
    return sortConfig.direction === 'asc' 
      ? <ArrowUpAZ className="w-3.5 h-3.5 ml-1.5 text-indigo-500" />
      : <ArrowDownAZ className="w-3.5 h-3.5 ml-1.5 text-indigo-500" />;
  };

  return (
    <div className="max-w-6xl mx-auto pb-16">
      
      {/* Header Area */}
      <div className="mb-8 pt-4 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center border border-slate-200">
            <LayoutDashboard className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900" style={{ fontFamily: 'var(--font-outfit)' }}>
              Riwayat Dokumen
            </h1>
            <p className="text-slate-500 mt-1">Daftar semua Dokumen yang telah diterbitkan.</p>
          </div>
        </div>
        
        {/* Search Bar */}
        <div className="relative w-full md:w-72">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            placeholder="Cari No. Dokumen / Klien..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 w-full px-4 py-2.5 bg-white border border-slate-200/80 rounded-xl focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all shadow-sm text-sm font-medium"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Table Card */}
      <div className="glass-panel rounded-3xl overflow-hidden transition-all shadow-xl shadow-indigo-500/5 relative">
        <div className="overflow-x-auto min-h-[400px]">
          <table className="min-w-full divide-y divide-slate-200/60">
            <thead className="bg-slate-50/80 backdrop-blur-sm select-none">
              <tr>
                <th 
                  className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer group"
                  onClick={() => handleSort('document_no')}
                >
                  <div className="flex items-center">No. Dokumen <SortIcon columnKey="document_no" /></div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer group"
                  onClick={() => handleSort('type')}
                >
                  <div className="flex items-center">Tipe Dokumen <SortIcon columnKey="type" /></div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer group"
                  onClick={() => handleSort('client_name')}
                >
                  <div className="flex items-center">Klien <SortIcon columnKey="client_name" /></div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider cursor-pointer group"
                  onClick={() => handleSort('document_date')}
                >
                  <div className="flex items-center">Tgl Terbit <SortIcon columnKey="document_date" /></div>
                </th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody className="bg-white/40 divide-y divide-slate-100/60">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="flex justify-center flex-col items-center gap-4 animate-pulse">
                      <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                      <span className="text-slate-500 font-medium text-sm">Sinkronisasi data...</span>
                    </div>
                  </td>
                </tr>
              ) : processedDocuments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-24 text-center">
                    <div className="flex flex-col justify-center items-center gap-4">
                      <div className="w-20 h-20 bg-white shadow-sm border border-slate-100 rounded-full flex items-center justify-center">
                        <SearchX className="w-8 h-8 text-slate-300" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-700 mt-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                          {searchQuery ? "Tidak ditemukan" : "Data Kosong"}
                        </h3>
                        <p className="text-slate-500 text-sm mt-1">
                          {searchQuery ? `Tidak ada dokumen yang cocok dengan "${searchQuery}"` : "Belum ada dokumen yang dibuat sejauh ini."}
                        </p>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                processedDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-white/80 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${doc.type === 'INVOICE' ? 'bg-indigo-50 text-indigo-600' : doc.type === 'PENAWARAN' ? 'bg-amber-50 text-amber-600' : doc.type === 'PROFORMA_INVOICE' ? 'bg-cyan-50 text-cyan-600' : 'bg-emerald-50 text-emerald-600'}`}>
                          <FileText className="w-4 h-4" />
                        </div>
                        <span className="text-sm font-bold text-slate-800 tracking-tight" style={{ fontFamily: 'var(--font-inter)' }}>{doc.document_no}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 inline-flex text-[11px] font-bold rounded-lg border ${
                        doc.type === 'INVOICE' 
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-200/60' 
                          : doc.type === 'PENAWARAN'
                          ? 'bg-amber-50 text-amber-700 border-amber-200/60'
                          : doc.type === 'PROFORMA_INVOICE'
                          ? 'bg-cyan-50 text-cyan-700 border-cyan-200/60'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
                      }`}>
                        {doc.type === 'INVOICE' ? 'INVOICE' : doc.type === 'PENAWARAN' ? 'PENAWARAN' : doc.type === 'PROFORMA_INVOICE' ? 'PROFORMA' : 'SURAT JALAN'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-normal max-w-[200px]">
                      <div className="text-sm font-semibold text-slate-700 truncate" title={doc.client_name}>{doc.client_name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 font-medium">
                      {new Date(doc.document_date).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-1.5 transition-opacity">
                        
                        {/* VIEW BUTTON */}
                        <button 
                          onClick={() => handleView(doc)}
                          disabled={viewingDocId === doc.id}
                          className="bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 p-1.5 sm:px-3 sm:py-1.5 rounded-lg inline-flex items-center gap-1.5 transition-all shadow-sm"
                          title="Lihat Dokumen"
                        >
                          {viewingDocId === doc.id && !viewingBlobUrl ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                          <span className="text-xs font-bold hidden sm:inline">View</span>
                        </button>

                        {/* DOWNLOAD BUTTON */}
                        <button 
                          onClick={() => handleDownload(doc)}
                          disabled={downloadingId === doc.id}
                          className="bg-white border border-indigo-100 text-indigo-600 hover:text-white hover:bg-indigo-600 hover:border-indigo-600 p-1.5 sm:px-3 sm:py-1.5 rounded-lg inline-flex items-center gap-1.5 transition-all shadow-sm"
                          title="Unduh"
                        >
                          {downloadingId === doc.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <FileDown className="w-4 h-4" />
                          )}
                          <span className="text-xs font-bold hidden sm:inline">Unduh</span>
                        </button>
                        
                        {/* DELETE BUTTON */}
                        <button 
                          onClick={() => handleDelete(doc.id)}
                          className="bg-white border border-slate-200 text-rose-500 hover:text-white hover:bg-rose-500 hover:border-rose-500 p-1.5 rounded-lg transition-all shadow-sm ml-1"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Preview Document */}
      {viewingBlobUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-5xl h-[95vh] bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col border border-slate-200">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2" style={{ fontFamily: 'var(--font-outfit)' }}>
                <Eye className="w-5 h-5 text-indigo-500" /> Preview Dokumen
              </h2>
              <button 
                onClick={closeView}
                className="p-2 bg-white rounded-full hover:bg-slate-100 text-slate-500 transition-colors border border-slate-200 shadow-sm"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 bg-slate-200/50 w-full overflow-hidden">
              <iframe 
                src={viewingBlobUrl} 
                className="w-full h-full border-0" 
                title="Preview"
              ></iframe>
            </div>
            <div className="p-4 bg-white border-t border-slate-100 flex justify-end">
              <button
                onClick={closeView}
                className="px-6 py-2.5 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors"
              >
                Tutup Preview
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
