
import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { Plus, Edit2, Download } from 'lucide-react';
import { FilterBar } from '../common/FilterBar';
import { BackToMainDataButton } from '../common/BackToMainDataButton';
import { useSearchFilter } from '../../hooks/useSearchFilter';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';

type SubcultureData = {
  id: number;
  transferDate: string;
  stageNumber: string;
  batchCode: string;
  mediaCode: string;
  cropName: string;
  vessels: number;
  shoots: number;
  operator: string;
  contamination: string;
  remark: string;
};

const INITIAL_FORM_STATE = {
  transferDate: '',
  stageNumber: '',
  batchCode: '',
  mediaCode: '',
  cropName: '',
  vessels: '',
  shoots: '',
  operator: '',
  contamination: '',
  remark: ''
};

const STAGES = ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4'];
const TABLE_HEADERS = ['Transfer Date', 'Stage Number', 'Batch Name', 'Media Code', 'Crop Name', 'No. of Vessels', 'No. of Shoots', 'Operator Name', 'Mortality', 'Remark'];

export function Subculturing() {
  const todayDate = useMemo(() => new Date().toISOString().split('T')[0], []);

  const [subcultureData, setSubcultureData] = useState<SubcultureData[]>([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');
  const [subcultureForm, setSubcultureForm] = useState(INITIAL_FORM_STATE);

  const subcultureFilter = useSearchFilter({
    sourceData: subcultureData,
    field1Accessor: (item) => item.cropName,
    field2Accessor: (item) => item.batchCode,
  });

  const resetForm = () => {
    setSelectedDate('');
    setSelectedBatch('');
    setEditingId(null);
    setSubcultureForm(INITIAL_FORM_STATE);
  };

  const handleSave = () => {
    const numericData = {
      vessels: parseInt(subcultureForm.vessels) || 0,
      shoots: parseInt(subcultureForm.shoots) || 0
    };

    if (editingId) {
      setSubcultureData(prev => prev.map(item => 
        item.id === editingId ? { ...item, ...subcultureForm, ...numericData } : item
      ));
    } else {
      const newId = subcultureData.length > 0 ? Math.max(...subcultureData.map(i => i.id)) + 1 : 1;
      setSubcultureData(prev => [...prev, { id: newId, ...subcultureForm, ...numericData } as SubcultureData]);
    }
    
    setIsModalOpen(false);
    setIsEditModalOpen(false);
    resetForm();
  };

  const availableBatches = useMemo(() => {
    if (!selectedDate) return [];
    return Array.from(new Set(subcultureData.filter(r => r.transferDate === selectedDate).map(r => r.batchCode)));
  }, [selectedDate, subcultureData]);

  const handleSearch = () => {
    const record = subcultureData.find(r => r.transferDate === selectedDate && r.batchCode === selectedBatch);
    if (record) {
      setSubcultureForm({
        ...record,
        vessels: String(record.vessels),
        shoots: String(record.shoots),
      });
      setEditingId(record.id);
    }
  };

  const handleDeleteEntry = () => {
    if (editingId) {
      setSubcultureData(prev => prev.filter(item => item.id !== editingId));
    }
    setIsEditModalOpen(false);
    setDeleteConfirmOpen(false);
    resetForm();
  };

  const updateFormField = (field: keyof typeof INITIAL_FORM_STATE, value: string) => {
    setSubcultureForm(f => ({...f, [field]: value}));
  };

  const closeModal = (modalSetter: (value: boolean) => void) => {
    modalSetter(false);
    resetForm();
  };

  const GreenButton = ({ children, ...props }: any) => (
    <Button variant={null as any} style={{ backgroundColor: '#4CAF50', color: 'white' }} className="hover:bg-[#66BB6A]" {...props}>
      {children}
    </Button>
  );

  const FormField = ({ label, children, colSpan }: any) => (
    <div className={`space-y-2 ${colSpan ? 'col-span-2' : ''}`}>
      <Label>{label}</Label>
      {children}
    </div>
  );

  const FormFields = () => (
    <>
      <FormField label="Transfer Date">
        <Input type="date" value={subcultureForm.transferDate} onChange={(e) => updateFormField('transferDate', e.target.value)} />
      </FormField>
      <FormField label="Stage Number">
        <Select value={subcultureForm.stageNumber} onValueChange={(v: any) => updateFormField('stageNumber', v)}>
          <SelectTrigger><SelectValue placeholder="Select stage" /></SelectTrigger>
          <SelectContent>
            {STAGES.map(stage => <SelectItem key={stage} value={stage}>{stage}</SelectItem>)}
          </SelectContent>
        </Select>
      </FormField>
      <FormField label="Batch Name">
        <Input placeholder="BTH-2024-001" value={subcultureForm.batchCode} onChange={(e) => updateFormField('batchCode', e.target.value)} />
      </FormField>
      <FormField label="Media Code">
        <Input placeholder="MS-001" value={subcultureForm.mediaCode} onChange={(e) => updateFormField('mediaCode', e.target.value)} />
      </FormField>
      <FormField label="Crop Name">
        <Input placeholder="Banana" value={subcultureForm.cropName} onChange={(e) => updateFormField('cropName', e.target.value)} />
      </FormField>
      <FormField label="Number of Vessels">
        <Input type="number" placeholder="120" value={subcultureForm.vessels} onChange={(e) => updateFormField('vessels', e.target.value)} />
      </FormField>
      <FormField label="No. of Shoots">
        <Input type="number" placeholder="2400" value={subcultureForm.shoots} onChange={(e) => updateFormField('shoots', e.target.value)} />
      </FormField>
      <FormField label="Operator Name">
        <Input placeholder="Enter name" value={subcultureForm.operator} onChange={(e) => updateFormField('operator', e.target.value)} />
      </FormField>
      <FormField label="Mortality">
        <Input placeholder="None or specify" value={subcultureForm.contamination} onChange={(e) => updateFormField('contamination', e.target.value)} />
      </FormField>
      <FormField label="Remark" colSpan>
        <Textarea placeholder="Add any remarks..." value={subcultureForm.remark} onChange={(e) => updateFormField('remark', e.target.value)} />
      </FormField>
    </>
  );

  return (
    <div className="p-6 space-y-6">
      <FilterBar 
        field1={{ label: 'Crop Name', value: subcultureFilter.selectedField1, onChange: subcultureFilter.handleField1Change, options: subcultureFilter.field1Options, placeholder: 'Select crop' }}
        field2={{ label: 'Batch Name', value: subcultureFilter.selectedField2, onChange: subcultureFilter.handleField2Change, options: subcultureFilter.field2Options, placeholder: 'Select batch name' }}
        onSearch={subcultureFilter.handleSearch}
      />
      
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Subculturing Register</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm"><Download className="w-4 h-4 mr-2" />Export</Button>
              <BackToMainDataButton isVisible={subcultureFilter.isFiltered} onClick={subcultureFilter.handleReset} />
              <Button variant="outline" onClick={() => { resetForm(); setIsEditModalOpen(true); }} className="flex items-center gap-2">
                <Edit2 className="w-4 h-4" />Edit
              </Button>
              <Dialog open={isModalOpen} onOpenChange={(open: boolean | ((prevState: boolean) => boolean)) => { setIsModalOpen(open); if (!open) resetForm(); }}>
                <DialogTrigger asChild>
                  <GreenButton className="font-medium shadow-sm">
                    <Plus className="w-4 h-4 mr-2" />Add Transfer
                  </GreenButton>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader><DialogTitle>Add Subculture Transfer</DialogTitle></DialogHeader>
                  <div className="grid grid-cols-2 gap-4 py-4"><FormFields /></div>
                  <div className="flex justify-end gap-3">
                    <Button variant="outline" onClick={() => closeModal(setIsModalOpen)}>Cancel</Button>
                    <GreenButton onClick={handleSave}>Save Transfer</GreenButton>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader><DialogTitle>Edit Subculture Transfer</DialogTitle></DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Select Date</Label>
                    <Input type="date" value={selectedDate} onChange={(e) => { setSelectedDate(e.target.value); setSelectedBatch(''); setEditingId(null); }} />
                  </div>
                  <div>
                    <Label>Select Batch Name</Label>
                    <Select value={selectedBatch} onValueChange={setSelectedBatch} disabled={!selectedDate}>
                      <SelectTrigger><SelectValue placeholder="Select batch" /></SelectTrigger>
                      <SelectContent>
                        {availableBatches.map(batch => <SelectItem key={batch} value={batch}>{batch}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {editingId && <div className="grid grid-cols-2 gap-4 pt-4 border-t"><FormFields /></div>}
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => closeModal(setIsEditModalOpen)}>Cancel</Button>
                {!editingId ? (
                  <GreenButton disabled={!selectedDate || !selectedBatch} onClick={handleSearch}>Search</GreenButton>
                ) : (
                  <>
                    <Button variant="destructive" onClick={() => setDeleteConfirmOpen(true)}>Delete Entry</Button>
                    <GreenButton onClick={handleSave}>Save Changes</GreenButton>
                  </>
                )}
              </div>
            </DialogContent>
          </Dialog>

          <div className="border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  {TABLE_HEADERS.map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs text-gray-600 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {subcultureFilter.visibleData.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm">{item.transferDate}</td>
                    <td className="px-4 py-3 text-sm"><Badge variant="outline">{item.stageNumber}</Badge></td>
                    <td className="px-4 py-3 text-sm"><Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">{item.batchCode}</Badge></td>
                    <td className="px-4 py-3 text-sm"><Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">{item.mediaCode}</Badge></td>
                    <td className="px-4 py-3 text-sm">{item.cropName}</td>
                    <td className="px-4 py-3 text-sm">{item.vessels}</td>
                    <td className="px-4 py-3 text-sm">{item.shoots}</td>
                    <td className="px-4 py-3 text-sm">{item.operator}</td>
                    <td className="px-4 py-3 text-sm">
                      <Badge className={item.contamination === 'None' ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"}>
                        {item.contamination}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 truncate max-w-[150px]">{item.remark}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Entry</AlertDialogTitle>
            <AlertDialogDescription>Are you sure you want to delete this entry? This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteEntry} className="bg-red-600 hover:bg-red-700">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

