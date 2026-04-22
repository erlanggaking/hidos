import { create } from 'zustand';

export interface DocumentItem {
  id: string;
  item_name: string;
  quantity: number | '';
  unit_price: number | '';
}

export interface DocumentState {
  clientName: string;
  clientAddress: string;
  clientIdCode: string;
  documentDate: string;
  items: DocumentItem[];
  setClientName: (name: string) => void;
  setClientAddress: (address: string) => void;
  setClientIdCode: (code: string) => void;
  setDocumentDate: (date: string) => void;
  addItem: () => void;
  updateItem: (id: string, field: keyof DocumentItem, value: string | number) => void;
  removeItem: (id: string) => void;
  resetForm: () => void;
}

// Ensure the local timezone offset is factored in for "today"
const getTodayDateString = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().split('T')[0];
};

export const useDocumentStore = create<DocumentState>((set) => ({
  clientName: '',
  clientAddress: '',
  clientIdCode: '',
  documentDate: getTodayDateString(),
  items: [{ id: crypto.randomUUID(), item_name: '', quantity: 1, unit_price: '' }],
  
  setClientName: (name) => set({ clientName: name }),
  setClientAddress: (address) => set({ clientAddress: address }),
  setClientIdCode: (code) => set({ clientIdCode: code }),
  setDocumentDate: (date) => set({ documentDate: date }),
  
  addItem: () => set((state) => ({
    items: [...state.items, { id: crypto.randomUUID(), item_name: '', quantity: 1, unit_price: '' }]
  })),
  
  updateItem: (id, field, value) => set((state) => ({
    items: state.items.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    )
  })),
  
  removeItem: (id) => set((state) => ({
    items: state.items.filter(item => item.id !== id)
  })),

  resetForm: () => set({
    clientName: '',
    clientAddress: '',
    clientIdCode: '',
    documentDate: getTodayDateString(),
    items: [{ id: crypto.randomUUID(), item_name: '', quantity: 1, unit_price: '' }]
  })
}));
