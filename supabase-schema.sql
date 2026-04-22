-- Run this in your Supabase SQL Editor

-- Table for Documents (Invoices and Delivery Notes)
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_no VARCHAR(50) UNIQUE NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('INVOICE', 'SURAT_JALAN', 'PENAWARAN')),
  client_name VARCHAR(255) NOT NULL,
  client_address TEXT NOT NULL,
  document_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table for Document Items
CREATE TABLE document_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  item_name VARCHAR(255) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(15, 2) NOT NULL DEFAULT 0
);

-- Set Enable Row Level Security (RLS) and policies allowing anon access since this is an internal tool 
-- or we can disable RLS for this specific demo purpose if it's purely internal and no auth is implemented yet.
-- To make the API work quickly without writing an auth layer, we allow all operations.
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access on documents" ON documents FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access on document_items" ON document_items FOR ALL USING (true) WITH CHECK (true);

-- ==========================================
-- JALANKAN UNTUK MEMBUAT TABEL KLIEN (Update Baru)
-- ==========================================
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  client_id_code VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(255) UNIQUE NOT NULL,
  address TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access on clients" ON clients FOR ALL USING (true) WITH CHECK (true);

-- Dan jalankan juga update limitasi ini jika sebelumnya belum dijalankan:
ALTER TABLE documents DROP CONSTRAINT IF EXISTS documents_type_check;
ALTER TABLE documents ADD CONSTRAINT documents_type_check CHECK (type IN ('INVOICE', 'SURAT_JALAN', 'PENAWARAN'));


