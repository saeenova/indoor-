import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { Plus, Edit2, Trash2, Download } from 'lucide-react';
import { FilterBar } from '../common/FilterBar';
import { BackToMainDataButton } from '../common/BackToMainDataButton';
import { useSearchFilter } from '../../hooks/useSearchFilter';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';

type AutoclaveCycle = {
  id: number;
  date: string;
  mediaCode: string;
  operator: string;
  typeOfMedia: string;
  autoclaveOn: string;
  mediaLoading: string;
  pressure: string;
  off: string;
  open: string;
  mediaTotal: string;
  remark: string;
};

type MediaBatch = {
  id: number;
  date: string;
  mediaCode: string;
  operator: string;
  quantity: string;
  bottles: number;
  contamination: string;
};

// Helper Components
const FormField = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-2">
    <Label>{label}</Label>
    {children}
  </div>
);

const GreenButton = ({ onClick, children, disabled }: { onClick?: () => void; children: React.ReactNode; disabled?: boolean }) => (
  <Button 
    variant={null as any}
    style={{ backgroundColor: '#4CAF50', color: 'white' }}
    className="hover:bg-[#66BB6A] font-medium shadow-sm"
    onClick={onClick}
    disabled={disabled}
  >
    {children}
  </Button>
);

const AutoclaveFormFields = ({ form, onChange }: { form: any; onChange: (updates: any) => void }) => {
  const fields = [
    { label: 'Operator Name', key: 'operator', placeholder: 'Enter name' },
    { label: 'Type of Media', key: 'typeOfMedia', placeholder: 'MS Medium' },
    { label: 'Autoclave ON Time', key: 'autoclaveOn', type: 'time' },
    { label: 'Media Loading Time', key: 'mediaLoading', type: 'time' },
    { label: 'Pressure Time', key: 'pressure', type: 'time' },
    { label: 'Off Time', key: 'off', type: 'time' },
    { label: 'Open Time', key: 'open', type: 'time' },
    { label: 'Media Total', key: 'mediaTotal', placeholder: '3:00' },
  ];

  return (
    <>
      {fields.map(({ label, key, type, placeholder }) => (
        <FormField key={key} label={label}>
          <Input 
            type={type}
            placeholder={placeholder}
            value={form[key]}
            onChange={(e) => onChange({ ...form, [key]: e.target.value })}
          />
        </FormField>
      ))}
      <div className="space-y-2 col-span-2">
        <Label>Remark</Label>
        <Textarea 
          placeholder="Add any remarks..." 
          value={form.remark}
          onChange={(e) => onChange({ ...form, remark: e.target.value })}
        />
      </div>
    </>
  );
};

const BatchFormFields = ({ form, onChange }: { form: any; onChange: (updates: any) => void }) => {
  const fields = [
    { label: 'Operator Name', key: 'operator', placeholder: 'Enter name' },
    { label: 'Quantity of Media', key: 'quantity', placeholder: '5L' },
    { label: 'Number of Bottles Prepared', key: 'bottles', type: 'number', placeholder: '120' },
  ];

  return (
    <>
      {fields.map(({ label, key, type, placeholder }) => (
        <FormField key={key} label={label}>
          <Input 
            type={type}
            placeholder={placeholder}
            value={form[key]}
            onChange={(e) => onChange({ ...form, [key]: e.target.value })}
          />
        </FormField>
      ))}
      <FormField label="Particulars of Contaminations if Any">
        <Textarea 
          placeholder="None or specify" 
          value={form.contamination}
          onChange={(e) => onChange({ ...form, contamination: e.target.value })}
        />
      </FormField>
    </>
  );
};

export function MediaPreparation() {
  const formatTodayDate = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  };

  const todayDate = useMemo(() => formatTodayDate(), []);

  // State for data arrays
  const [autoclaveCycles, setAutoclaveCycles] = useState<AutoclaveCycle[]>([]);

  const [mediaBatches, setMediaBatches] = useState<MediaBatch[]>([]);

  const [isAutoclaveModalOpen, setIsAutoclaveModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [isEditAutoclaveModalOpen, setIsEditAutoclaveModalOpen] = useState(false);
  const [isEditBatchModalOpen, setIsEditBatchModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('autoclave');
  const [editingAutoclaveId, setEditingAutoclaveId] = useState<number | null>(null);
  const [editingBatchId, setEditingBatchId] = useState<number | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'autoclave' | 'batch', id: number } | null>(null);

  // Search filter for Autoclave Cycles (Type of Media → Media Code)
  const autoclaveFilter = useSearchFilter({
    sourceData: autoclaveCycles,
    field1Accessor: (item) => item.typeOfMedia,
    field2Accessor: (item) => item.mediaCode,
  });

  // Search filter for Media Batches (Type of Media → Media Code)  
  const batchFilter = useSearchFilter({
    sourceData: mediaBatches,
    field1Accessor: (item) => item.operator, // Using operator as first field for batches
    field2Accessor: (item) => item.mediaCode,
  });

  // Autoclave form state
  const [autoclaveForm, setAutoclaveForm] = useState({
    date: '',
    mediaCode: '',
    operator: '',
    typeOfMedia: '',
    autoclaveOn: '',
    mediaLoading: '',
    pressure: '',
    off: '',
    open: '',
    mediaTotal: '',
    remark: ''
  });

  // Batch form state
  const [batchForm, setBatchForm] = useState({
    date: '',
    mediaCode: '',
    operator: '',
    quantity: '',
    bottles: '',
    contamination: ''
  });

  const availableMediaCodes = useMemo(() => {
    if (!autoclaveForm.date) return [];
    return Array.from(new Set(autoclaveCycles.filter(c => c.date === autoclaveForm.date).map(c => c.mediaCode)));
  }, [autoclaveForm.date, autoclaveCycles]);

  const availableMediaCodesForBatch = useMemo(() => {
    if (!batchForm.date) return [];
    return Array.from(new Set(mediaBatches.filter(b => b.date === batchForm.date).map(b => b.mediaCode)));
  }, [batchForm.date, mediaBatches]);

  const selectedMediaData = useMemo(() => {
    if (!autoclaveForm.date || !autoclaveForm.mediaCode) return null;
    return autoclaveCycles.find(c => c.date === autoclaveForm.date && c.mediaCode === autoclaveForm.mediaCode);
  }, [autoclaveForm.date, autoclaveForm.mediaCode, autoclaveCycles]);

  const resetForm = (type: 'autoclave' | 'batch') => {
    const today = formatTodayDate();
    if (type === 'autoclave') {
      setEditingAutoclaveId(null);
      setAutoclaveForm({
        date: today,
        mediaCode: '',
        operator: '',
        typeOfMedia: '',
        autoclaveOn: '',
        mediaLoading: '',
        pressure: '',
        off: '',
        open: '',
        mediaTotal: '',
        remark: ''
      });
    } else {
      setEditingBatchId(null);
      setBatchForm({
        date: today,
        mediaCode: '',
        operator: '',
        quantity: '',
        bottles: '',
        contamination: ''
      });
    }
  };

  const handleMediaCodeSelect = (mediaCode: string) => {
    setAutoclaveForm({...autoclaveForm, mediaCode});
  };

  const handleSearchAutoclave = () => {
    if (isEditAutoclaveModalOpen && autoclaveForm.date && autoclaveForm.mediaCode) {
      const mediaData = autoclaveCycles.find(c => c.date === autoclaveForm.date && c.mediaCode === autoclaveForm.mediaCode);
      if (mediaData) {
        setAutoclaveForm({
          date: mediaData.date,
          mediaCode: mediaData.mediaCode,
          typeOfMedia: mediaData.typeOfMedia,
          operator: mediaData.operator,
          autoclaveOn: mediaData.autoclaveOn,
          mediaLoading: mediaData.mediaLoading,
          pressure: mediaData.pressure,
          off: mediaData.off,
          open: mediaData.open,
          mediaTotal: mediaData.mediaTotal,
          remark: mediaData.remark
        });
        setEditingAutoclaveId(mediaData.id);
      }
    }
  };

  const handleBatchMediaCodeSelect = (mediaCode: string) => {
    setBatchForm({...batchForm, mediaCode});
  };

  const handleSearchBatch = () => {
    if (isEditBatchModalOpen && batchForm.date && batchForm.mediaCode) {
      const batchData = mediaBatches.find(b => b.date === batchForm.date && b.mediaCode === batchForm.mediaCode);
      if (batchData) {
        setBatchForm({
          date: batchData.date,
          mediaCode: batchData.mediaCode,
          operator: batchData.operator,
          quantity: batchData.quantity,
          bottles: String(batchData.bottles),
          contamination: batchData.contamination
        });
        setEditingBatchId(batchData.id);
      }
    }
  };

  const handleDateChange = (date: string) => {
    setAutoclaveForm({...autoclaveForm, date, mediaCode: ''});
    if (isEditAutoclaveModalOpen) setEditingAutoclaveId(null);
  };

  const handleBatchDateChange = (date: string) => {
    setBatchForm({...batchForm, date, mediaCode: ''});
    if (isEditBatchModalOpen) setEditingBatchId(null);
  };

  const handleSaveAutoclave = () => {
    if (editingAutoclaveId) {
      setAutoclaveCycles(autoclaveCycles.map(c => c.id === editingAutoclaveId ? { ...c, ...autoclaveForm } : c));
    } else {
      const newId = autoclaveCycles.length > 0 ? Math.max(...autoclaveCycles.map(c => c.id)) + 1 : 1;
      setAutoclaveCycles([...autoclaveCycles, { id: newId, ...autoclaveForm } as AutoclaveCycle]);
    }
    setIsAutoclaveModalOpen(false);
    setIsEditAutoclaveModalOpen(false);
    resetForm('autoclave');
  };

  const handleSaveBatch = () => {
    if (editingBatchId) {
      setMediaBatches(mediaBatches.map(b => b.id === editingBatchId ? { ...b, ...batchForm, bottles: parseInt(batchForm.bottles) || 0 } : b));
    } else {
      const newId = mediaBatches.length > 0 ? Math.max(...mediaBatches.map(b => b.id)) + 1 : 1;
      setMediaBatches([...mediaBatches, { id: newId, ...batchForm, bottles: parseInt(batchForm.bottles) || 0 } as MediaBatch]);
    }
    setIsBatchModalOpen(false);
    setIsEditBatchModalOpen(false);
    resetForm('batch');
  };

  const handleEditBatch = () => {
    if (activeTab === 'autoclave') {
      resetForm('autoclave');
      setIsEditAutoclaveModalOpen(true);
    } else {
      resetForm('batch');
      setIsEditBatchModalOpen(true);
    }
  };

  const handleDelete = () => {
    if (!itemToDelete) return;
    if (itemToDelete.type === 'autoclave') {
      setAutoclaveCycles(autoclaveCycles.filter(c => c.id !== itemToDelete.id));
      if (isEditAutoclaveModalOpen) {
        setIsEditAutoclaveModalOpen(false);
        resetForm('autoclave');
      }
    } else {
      setMediaBatches(mediaBatches.filter(b => b.id !== itemToDelete.id));
      if (isEditBatchModalOpen) {
        setIsEditBatchModalOpen(false);
        resetForm('batch');
      }
    }
    setDeleteConfirmOpen(false);
    setItemToDelete(null);
  };

  const currentFilter = activeTab === 'autoclave' ? autoclaveFilter : batchFilter;

  return (
    <div className="p-6 space-y-6">
      <FilterBar 
        field1={{
          label: activeTab === 'autoclave' ? 'Type of Media' : 'Operator',
          value: currentFilter.selectedField1,
          onChange: currentFilter.handleField1Change,
          options: currentFilter.field1Options,
          placeholder: activeTab === 'autoclave' ? 'Select media type' : 'Select operator'
        }}
        field2={{
          label: 'Media Code',
          value: currentFilter.selectedField2,
          onChange: currentFilter.handleField2Change,
          options: currentFilter.field2Options,
          placeholder: 'Select media code'
        }}
        onSearch={currentFilter.handleSearch}
      />
      <Card>
        <CardHeader>
          <CardTitle>Media Preparation</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="autoclave">Autoclave Cycle Register</TabsTrigger>
              <TabsTrigger value="batch">Media Batch Register</TabsTrigger>
            </TabsList>

            <TabsContent value="autoclave">
              <div className="space-y-4">
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                  <BackToMainDataButton 
                    isVisible={autoclaveFilter.isFiltered}
                    onClick={autoclaveFilter.handleReset}
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setEditingAutoclaveId(null);
                      setAutoclaveForm({
                        date: '',
                        mediaCode: '',
                        operator: '',
                        typeOfMedia: '',
                        autoclaveOn: '',
                        mediaLoading: '',
                        pressure: '',
                        off: '',
                        open: '',
                        mediaTotal: '',
                        remark: ''
                      });
                      setIsEditAutoclaveModalOpen(true);
                    }}
                    className="flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </Button>
                  <Dialog open={isAutoclaveModalOpen} onOpenChange={(open: boolean) => {
                    setIsAutoclaveModalOpen(open);
                    if (!open) resetForm('autoclave');
                  }}>
                    <DialogTrigger asChild>
                      <GreenButton onClick={() => resetForm('autoclave')}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add New Cycle
                      </GreenButton>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Add Autoclave Cycle</DialogTitle>
                      </DialogHeader>
                      <div className="grid grid-cols-2 gap-4 py-4">
                        <FormField label="Date">
                          <Input 
                            type="date" 
                            value={autoclaveForm.date}
                            onChange={(e) => handleDateChange(e.target.value)}
                          />
                        </FormField>
                        <FormField label="Media Code">
                          <Input 
                            placeholder="MS-001" 
                            value={autoclaveForm.mediaCode}
                            onChange={(e) => setAutoclaveForm({...autoclaveForm, mediaCode: e.target.value})}
                          />
                        </FormField>
                        <AutoclaveFormFields form={autoclaveForm} onChange={setAutoclaveForm} />
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button variant="outline" onClick={() => {
                          setIsAutoclaveModalOpen(false);
                          resetForm('autoclave');
                        }}>Cancel</Button>
                        <GreenButton onClick={handleSaveAutoclave}>
                          Save Cycle
                        </GreenButton>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                {/* Edit Dialog */}
                <Dialog open={isEditAutoclaveModalOpen} onOpenChange={(open: boolean) => {
                  setIsEditAutoclaveModalOpen(open);
                  if (!open) {
                    resetForm('autoclave');
                    setEditingAutoclaveId(null);
                  }
                }}>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Edit Autoclave Cycle</DialogTitle>
                    </DialogHeader>
                    <div className="grid grid-cols-2 gap-4 py-4">
                      <FormField label="Date">
                        <Input 
                          type="date" 
                          value={autoclaveForm.date}
                          onChange={(e) => handleDateChange(e.target.value)}
                        />
                      </FormField>
                      <FormField label="Media Code">
                        {autoclaveForm.date ? (
                          <Select value={autoclaveForm.mediaCode} onValueChange={handleMediaCodeSelect}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select media code" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableMediaCodes.map(code => (
                                <SelectItem key={code} value={code}>{code}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Input placeholder="Select date first" disabled />
                        )}
                      </FormField>
                      {editingAutoclaveId && <AutoclaveFormFields form={autoclaveForm} onChange={setAutoclaveForm} />}
                    </div>
                    <div className="flex justify-end gap-3">
                      <Button variant="outline" onClick={() => {
                        setIsEditAutoclaveModalOpen(false);
                        resetForm('autoclave');
                      }}>Cancel</Button>
                      {!editingAutoclaveId ? (
                        <GreenButton onClick={handleSearchAutoclave} disabled={!autoclaveForm.date || !autoclaveForm.mediaCode}>
                          Search
                        </GreenButton>
                      ) : (
                        <>
                          <Button 
                            variant="destructive" 
                            onClick={() => {
                              if (editingAutoclaveId) {
                                setItemToDelete({ type: 'autoclave', id: editingAutoclaveId });
                                setDeleteConfirmOpen(true);
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </Button>
                          <GreenButton onClick={handleSaveAutoclave}>
                            Save Changes
                          </GreenButton>
                        </>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>

                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        {['Date', 'Media Code', 'Operator Name', 'Type of Media', 'Autoclave ON Time', 'Media Loading Time', 'Pressure Time', 'Off Time', 'Open Time', 'Media Total', 'Remark'].map(header => (
                          <th key={header} className="px-4 py-3 text-left text-xs text-gray-600">{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {autoclaveFilter.visibleData.map((cycle) => (
                        <tr key={cycle.id} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm">{cycle.date}</td>
                          <td className="px-4 py-3 text-sm">
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                              {cycle.mediaCode}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">{cycle.operator}</td>
                          <td className="px-4 py-3 text-sm">{cycle.typeOfMedia}</td>
                          <td className="px-4 py-3 text-sm">{cycle.autoclaveOn}</td>
                          <td className="px-4 py-3 text-sm">{cycle.mediaLoading}</td>
                          <td className="px-4 py-3 text-sm">{cycle.pressure}</td>
                          <td className="px-4 py-3 text-sm">{cycle.off}</td>
                          <td className="px-4 py-3 text-sm">{cycle.open}</td>
                          <td className="px-4 py-3 text-sm">{cycle.mediaTotal}</td>
                          <td className="px-4 py-3 text-sm text-gray-600">{cycle.remark}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="batch">
              <div className="space-y-4">
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                  <BackToMainDataButton 
                    isVisible={batchFilter.isFiltered}
                    onClick={batchFilter.handleReset}
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setEditingBatchId(null);
                      setBatchForm({
                        date: '',
                        mediaCode: '',
                        operator: '',
                        quantity: '',
                        bottles: '',
                        contamination: ''
                      });
                      setIsEditBatchModalOpen(true);
                    }}
                    className="flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </Button>
                  <Dialog open={isBatchModalOpen} onOpenChange={(open: boolean) => {
                    setIsBatchModalOpen(open);
                    if (!open) resetForm('batch');
                  }}>
                    <DialogTrigger asChild>
                      <GreenButton onClick={() => resetForm('batch')}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add New Batch
                      </GreenButton>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Media Batch</DialogTitle>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <FormField label="Date">
                          <Input 
                            type="date" 
                            value={batchForm.date}
                            onChange={(e) => setBatchForm({...batchForm, date: e.target.value})}
                          />
                        </FormField>
                        <FormField label="Media Code">
                          <Input 
                            placeholder="MS-001" 
                            value={batchForm.mediaCode}
                            onChange={(e) => setBatchForm({...batchForm, mediaCode: e.target.value})}
                          />
                        </FormField>
                        <BatchFormFields form={batchForm} onChange={setBatchForm} />
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button variant="outline" onClick={() => {
                          setIsBatchModalOpen(false);
                          resetForm('batch');
                        }}>Cancel</Button>
                        <GreenButton onClick={handleSaveBatch}>
                          Save Batch
                        </GreenButton>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                {/* Edit Batch Dialog */}
                <Dialog open={isEditBatchModalOpen} onOpenChange={(open: boolean) => {
                  setIsEditBatchModalOpen(open);
                  if (!open) {
                    resetForm('batch');
                    setEditingBatchId(null);
                  }
                }}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit Media Batch</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <FormField label="Date">
                        <Input 
                          type="date" 
                          value={batchForm.date}
                          onChange={(e) => handleBatchDateChange(e.target.value)}
                        />
                      </FormField>
                      <FormField label="Media Code">
                        {batchForm.date ? (
                          <Select value={batchForm.mediaCode} onValueChange={handleBatchMediaCodeSelect}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select media code" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableMediaCodesForBatch.length > 0 ? (
                                availableMediaCodesForBatch.map(code => (
                                  <SelectItem key={code} value={code}>{code}</SelectItem>
                                ))
                              ) : (
                                <SelectItem value="no-records" disabled>No records for this date</SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Input placeholder="Select a date first" value="" disabled />
                        )}
                      </FormField>
                      {editingBatchId && <BatchFormFields form={batchForm} onChange={setBatchForm} />}
                    </div>
                    <div className="flex justify-end gap-3">
                      <Button variant="outline" onClick={() => {
                        setIsEditBatchModalOpen(false);
                        resetForm('batch');
                      }}>Cancel</Button>
                      {!editingBatchId ? (
                        <GreenButton onClick={handleSearchBatch} disabled={!batchForm.date || !batchForm.mediaCode}>
                          Search
                        </GreenButton>
                      ) : (
                        <>
                          <Button 
                            variant="destructive" 
                            onClick={() => {
                              if (editingBatchId) {
                                setItemToDelete({ type: 'batch', id: editingBatchId });
                                setDeleteConfirmOpen(true);
                              }
                            }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </Button>
                          <GreenButton onClick={handleSaveBatch}>
                            Save Changes
                          </GreenButton>
                        </>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>

                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        {['Date', 'Media Code', 'Operator Name', 'Quantity of Media', 'Number of Bottles Prepared', 'Particulars of Contaminations if Any'].map(header => (
                          <th key={header} className="px-4 py-3 text-left text-xs text-gray-600">{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {batchFilter.visibleData.map((batch) => (
                        <tr key={batch.id} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm">{batch.date}</td>
                          <td className="px-4 py-3 text-sm">
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                              {batch.mediaCode}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">{batch.operator}</td>
                          <td className="px-4 py-3 text-sm">{batch.quantity}</td>
                          <td className="px-4 py-3 text-sm">{batch.bottles}</td>
                          <td className="px-4 py-3 text-sm">
                            {batch.contamination === 'None' ? (
                              <Badge className="bg-green-100 text-green-700 border-green-200">None</Badge>
                            ) : (
                              <Badge className="bg-red-100 text-red-700 border-red-200">{batch.contamination}</Badge>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this record.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
