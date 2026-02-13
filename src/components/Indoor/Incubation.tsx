import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { Plus, Edit2, Trash2, Download } from 'lucide-react';
import { FilterBar } from '../common/FilterBar';
import { BackToMainDataButton } from '../common/BackToMainDataButton';
import { useSearchFilter } from '../../hooks/useSearchFilter';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';

type IncubationData = {
  id: number;
  subcultureDate: string;
  stage: string;
  batchNumber: string;
  mediaCode: string;
  operator: string;
  cropName: string;
  vessels: number;
  shoots: number;
  temp: string;
  humidity: string;
  photoperiod: string;
  lightIntensity: string;
};

type ContaminationData = {
  id: number;
  date: string;
  batchNumber: string;
  vesselCount: number;
  type: string;
  possibleSource: string;
  disposalMethod: string;
};

const STAGE_OPTIONS = ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4'];

const GreenButton = ({ onClick, children }: { onClick: () => void; children: React.ReactNode }) => (
  <Button 
    variant={null as any}
    style={{ backgroundColor: '#4CAF50', color: 'white' }}
    className="hover:bg-[#66BB6A] font-medium shadow-sm"
    onClick={onClick}
  >
    {children}
  </Button>
);

const StageSelect = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
  <Select value={value} onValueChange={onChange}>
    <SelectTrigger>
      <SelectValue placeholder="Select stage" />
    </SelectTrigger>
    <SelectContent>
      {STAGE_OPTIONS.map(stage => (
        <SelectItem key={stage} value={stage}>{stage}</SelectItem>
      ))}
    </SelectContent>
  </Select>
);

const DateBatchSelector = ({ dateValue, batchValue, onDateChange, onBatchChange, dates, batches, disabled }: { dateValue: string; batchValue: string; onDateChange: (value: string) => void; onBatchChange: (value: string) => void; dates: string[]; batches: string[]; disabled: boolean }) => (
  <div className="grid grid-cols-2 gap-4">
    <div>
      <Label>Select Date</Label>
      <Select value={dateValue} onValueChange={onDateChange}>
        <SelectTrigger>
          <SelectValue placeholder="Select date" />
        </SelectTrigger>
        <SelectContent>
          {dates.map(date => (
            <SelectItem key={date} value={date}>{date}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
    <div>
      <Label>Select Batch Number</Label>
      <Select value={batchValue} onValueChange={onBatchChange} disabled={disabled}>
        <SelectTrigger>
          <SelectValue placeholder="Select batch" />
        </SelectTrigger>
        <SelectContent>
          {batches.map(batch => (
            <SelectItem key={batch} value={batch}>{batch}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  </div>
);
export function Incubation() {
  const getTodayDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayDate = getTodayDate();
  const getNextId = (data: { id: number }[]) => data.length > 0 ? Math.max(...data.map(i => i.id)) + 1 : 1;

  const [incubationData, setIncubationData] = useState<IncubationData[]>([]);

  const [contaminationData, setContaminationData] = useState<ContaminationData[]>([]);

  const [isIncubationModalOpen, setIsIncubationModalOpen] = useState(false);
  const [isContaminationModalOpen, setIsContaminationModalOpen] = useState(false);
  const [isEditIncubationModalOpen, setIsEditIncubationModalOpen] = useState(false);
  const [isEditContaminationModalOpen, setIsEditContaminationModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('incubation');
  const [editingIncubationId, setEditingIncubationId] = useState<number | null>(null);
  const [editingContaminationId, setEditingContaminationId] = useState<number | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [selectedIncubationDate, setSelectedIncubationDate] = useState('');
  const [selectedIncubationBatch, setSelectedIncubationBatch] = useState('');
  const [selectedContaminationDate, setSelectedContaminationDate] = useState('');
  const [selectedContaminationBatch, setSelectedContaminationBatch] = useState('');

  const incubationFilter = useSearchFilter({
    sourceData: incubationData,
    field1Accessor: (item) => item.cropName,
    field2Accessor: (item) => item.batchNumber,
  });

  const contaminationFilter = useSearchFilter({
    sourceData: contaminationData,
    field1Accessor: (item) => item.type,
    field2Accessor: (item) => item.batchNumber,
  });
  
  const [incubationForm, setIncubationForm] = useState({
    subcultureDate: '',
    stage: '',
    batchNumber: '',
    mediaCode: '',
    operator: '',
    cropName: '',
    vessels: '',
    shoots: '',
    temp: '',
    humidity: '',
    photoperiod: '',
    lightIntensity: ''
  });

  const [contaminationForm, setContaminationForm] = useState({
    date: '',
    batchNumber: '',
    vesselCount: '',
    type: '',
    possibleSource: '',
    disposalMethod: ''
  });

  const updateField = <T extends Record<string, any>>(form: T, setForm: (form: T) => void, field: keyof T) => 
    (e: React.ChangeEvent<HTMLInputElement>) => setForm({...form, [field]: e.target.value});

  const handleSaveIncubation = () => {
    if (editingIncubationId) {
      setIncubationData(incubationData.map(item => 
        item.id === editingIncubationId 
          ? { ...item, ...incubationForm, vessels: parseInt(incubationForm.vessels) || 0, shoots: parseInt(incubationForm.shoots) || 0 }
          : item
      ));
    } else {
      setIncubationData([...incubationData, { 
        id: getNextId(incubationData), 
        ...incubationForm, 
        vessels: parseInt(incubationForm.vessels) || 0, 
        shoots: parseInt(incubationForm.shoots) || 0 
      } as IncubationData]);
    }
    setIsIncubationModalOpen(false);
    setIsEditIncubationModalOpen(false);
    resetIncubationForm();
  };

  const handleSaveContamination = () => {
    if (editingContaminationId) {
      setContaminationData(contaminationData.map(item => 
        item.id === editingContaminationId 
          ? { ...item, ...contaminationForm, vesselCount: parseInt(contaminationForm.vesselCount) || 0 }
          : item
      ));
    } else {
      setContaminationData([...contaminationData, { 
        id: getNextId(contaminationData), 
        ...contaminationForm, 
        vesselCount: parseInt(contaminationForm.vesselCount) || 0 
      } as ContaminationData]);
    }
    setIsContaminationModalOpen(false);
    setIsEditContaminationModalOpen(false);
    resetContaminationForm();
  };

  const availableIncubationDates = useMemo(() => {
    return Array.from(new Set(incubationData.map(record => record.subcultureDate))).sort();
  }, [incubationData]);

  const availableIncubationBatches = useMemo(() => {
    if (!selectedIncubationDate) return [];
    return Array.from(new Set(incubationData.filter(record => record.subcultureDate === selectedIncubationDate).map(record => record.batchNumber)));
  }, [selectedIncubationDate, incubationData]);

  const availableContaminationDates = useMemo(() => {
    return Array.from(new Set(contaminationData.map(record => record.date))).sort();
  }, [contaminationData]);

  const availableContaminationBatches = useMemo(() => {
    if (!selectedContaminationDate) return [];
    return Array.from(new Set(contaminationData.filter(record => record.date === selectedContaminationDate).map(record => record.batchNumber)));
  }, [selectedContaminationDate, contaminationData]);

  const handleIncubationDateSelect = (date: string) => {
    setSelectedIncubationDate(date);
    setSelectedIncubationBatch('');
    setIncubationForm({
      subcultureDate: '',
      stage: '',
      batchNumber: '',
      mediaCode: '',
      operator: '',
      cropName: '',
      vessels: '',
      shoots: '',
      temp: '',
      humidity: '',
      photoperiod: '',
      lightIntensity: ''
    });
    setEditingIncubationId(null);
  };

  const handleIncubationBatchSelect = (batch: string) => {
    setSelectedIncubationBatch(batch);
    const recordData = incubationData.find(record => record.subcultureDate === selectedIncubationDate && record.batchNumber === batch);
    if (recordData) {
      setIncubationForm({
        subcultureDate: recordData.subcultureDate,
        stage: recordData.stage,
        batchNumber: recordData.batchNumber,
        mediaCode: recordData.mediaCode,
        operator: recordData.operator,
        cropName: recordData.cropName,
        vessels: String(recordData.vessels),
        shoots: String(recordData.shoots),
        temp: recordData.temp,
        humidity: recordData.humidity,
        photoperiod: recordData.photoperiod,
        lightIntensity: recordData.lightIntensity
      });
      setEditingIncubationId(recordData.id);
    }
  };

  const handleSaveIncubationChanges = () => {
    if (editingIncubationId) {
      setIncubationData(incubationData.map(item => 
        item.id === editingIncubationId 
          ? { ...item, ...incubationForm, vessels: parseInt(incubationForm.vessels) || 0, shoots: parseInt(incubationForm.shoots) || 0 }
          : item
      ));
    }
    setIsEditIncubationModalOpen(false);
    resetIncubationForm();
  };

  const handleDeleteIncubationEntry = () => {
    if (editingIncubationId) {
      setIncubationData(incubationData.filter(item => item.id !== editingIncubationId));
    }
    setIsEditIncubationModalOpen(false);
    setDeleteConfirmOpen(false);
    resetIncubationForm();
  };

  const handleContaminationDateSelect = (date: string) => {
    setSelectedContaminationDate(date);
    setSelectedContaminationBatch('');
    setContaminationForm({
      date: '',
      batchNumber: '',
      vesselCount: '',
      type: '',
      possibleSource: '',
      disposalMethod: ''
    });
    setEditingContaminationId(null);
  };

  const handleContaminationBatchSelect = (batch: string) => {
    setSelectedContaminationBatch(batch);
    const recordData = contaminationData.find(record => record.date === selectedContaminationDate && record.batchNumber === batch);
    if (recordData) {
      setContaminationForm({
        date: recordData.date,
        batchNumber: recordData.batchNumber,
        vesselCount: String(recordData.vesselCount),
        type: recordData.type,
        possibleSource: recordData.possibleSource,
        disposalMethod: recordData.disposalMethod
      });
      setEditingContaminationId(recordData.id);
    }
  };

  const handleSaveContaminationChanges = () => {
    if (editingContaminationId) {
      setContaminationData(contaminationData.map(item => 
        item.id === editingContaminationId 
          ? { ...item, ...contaminationForm, vesselCount: parseInt(contaminationForm.vesselCount) || 0 }
          : item
      ));
    }
    setIsEditContaminationModalOpen(false);
    resetContaminationForm();
  };

  const handleDeleteContaminationEntry = () => {
    if (editingContaminationId) {
      setContaminationData(contaminationData.filter(item => item.id !== editingContaminationId));
    }
    setIsEditContaminationModalOpen(false);
    setDeleteConfirmOpen(false);
    resetContaminationForm();
  };

  const handleDelete = () => {
    if (editingIncubationId) {
      handleDeleteIncubationEntry();
    } else if (editingContaminationId) {
      handleDeleteContaminationEntry();
    }
  };

  const resetIncubationForm = () => {
    setSelectedIncubationDate('');
    setSelectedIncubationBatch('');
    setEditingIncubationId(null);
    setIncubationForm({
      subcultureDate: '',
      stage: '',
      batchNumber: '',
      mediaCode: '',
      operator: '',
      cropName: '',
      vessels: '',
      shoots: '',
      temp: '',
      humidity: '',
      photoperiod: '',
      lightIntensity: ''
    });
  };

  const resetContaminationForm = () => {
    setSelectedContaminationDate('');
    setSelectedContaminationBatch('');
    setEditingContaminationId(null);
    setContaminationForm({
      date: '',
      batchNumber: '',
      vesselCount: '',
      type: '',
      possibleSource: '',
      disposalMethod: ''
    });
  };

  const currentFilter = activeTab === 'incubation' ? incubationFilter : contaminationFilter;
  return (
    <div className="p-6 space-y-6">
      <FilterBar 
        field1={{
          label: activeTab === 'incubation' ? 'Crop Name' : 'Type',
          value: currentFilter.selectedField1,
          onChange: currentFilter.handleField1Change,
          options: currentFilter.field1Options,
          placeholder: activeTab === 'incubation' ? 'Select crop' : 'Select type'
        }}
        field2={{
          label: activeTab === 'incubation' ? 'Batch Name' : 'Batch Number',
          value: currentFilter.selectedField2,
          onChange: currentFilter.handleField2Change,
          options: currentFilter.field2Options,
          placeholder: activeTab === 'incubation' ? 'Select batch' : 'Select batch'
        }}
        onSearch={currentFilter.handleSearch}
      />
      <Card>
        <CardHeader>
          <CardTitle>Incubation Module</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="incubation">Incubation Register</TabsTrigger>
              <TabsTrigger value="contamination">Mortality Record</TabsTrigger>
            </TabsList>

            <TabsContent value="incubation">
              <div className="space-y-4">
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                  <BackToMainDataButton 
                    isVisible={incubationFilter.isFiltered}
                    onClick={incubationFilter.handleReset}
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      resetIncubationForm();
                      setIsEditIncubationModalOpen(true);
                    }}
                    className="flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </Button>
                  <Dialog open={isIncubationModalOpen} onOpenChange={(open: boolean) => {
                    setIsIncubationModalOpen(open);
                    if (!open) resetIncubationForm();
                  }}>
                    <DialogTrigger asChild>
                      <GreenButton onClick={() => resetIncubationForm()}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Incubation Record
                      </GreenButton>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Add Incubation Record</DialogTitle>
                      </DialogHeader>
                      <div className="grid grid-cols-2 gap-4 py-4">
                        <div className="space-y-2">
                          <Label>Subculture Date</Label>
                          <Input 
                            type="date" 
                            value={incubationForm.subcultureDate}
                            onChange={updateField(incubationForm, setIncubationForm, 'subcultureDate')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Stage</Label>
                          <StageSelect value={incubationForm.stage} onChange={(value: string) => setIncubationForm({...incubationForm, stage: value})} />
                        </div>
                        <div className="space-y-2">
                          <Label>Batch Number</Label>
                          <Input 
                            placeholder="BTH-2024-001" 
                            value={incubationForm.batchNumber}
                            onChange={updateField(incubationForm, setIncubationForm, 'batchNumber')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Media Code</Label>
                          <Input 
                            placeholder="MS-001" 
                            value={incubationForm.mediaCode}
                            onChange={updateField(incubationForm, setIncubationForm, 'mediaCode')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Operator Name</Label>
                          <Input 
                            placeholder="Enter name" 
                            value={incubationForm.operator}
                            onChange={updateField(incubationForm, setIncubationForm, 'operator')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Crop Name</Label>
                          <Input 
                            placeholder="Banana" 
                            value={incubationForm.cropName}
                            onChange={updateField(incubationForm, setIncubationForm, 'cropName')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>No. of Vessels</Label>
                          <Input 
                            type="number" 
                            placeholder="120" 
                            value={incubationForm.vessels}
                            onChange={updateField(incubationForm, setIncubationForm, 'vessels')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>No. of Shoots</Label>
                          <Input 
                            type="number" 
                            placeholder="2400" 
                            value={incubationForm.shoots}
                            onChange={updateField(incubationForm, setIncubationForm, 'shoots')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Temp</Label>
                          <Input 
                            placeholder="25°C" 
                            value={incubationForm.temp}
                            onChange={updateField(incubationForm, setIncubationForm, 'temp')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Humidity</Label>
                          <Input 
                            placeholder="65%" 
                            value={incubationForm.humidity}
                            onChange={updateField(incubationForm, setIncubationForm, 'humidity')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Photo Period</Label>
                          <Input 
                            placeholder="16/8" 
                            value={incubationForm.photoperiod}
                            onChange={updateField(incubationForm, setIncubationForm, 'photoperiod')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Light Intensity</Label>
                          <Input 
                            placeholder="3000 lux" 
                            value={incubationForm.lightIntensity}
                            onChange={updateField(incubationForm, setIncubationForm, 'lightIntensity')}
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button variant="outline" onClick={() => {
                          setIsIncubationModalOpen(false);
                          resetIncubationForm();
                        }}>Cancel</Button>
                        <GreenButton onClick={handleSaveIncubation}>Save Record</GreenButton>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                <Dialog open={isEditIncubationModalOpen} onOpenChange={setIsEditIncubationModalOpen}>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Edit Incubation Record</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <DateBatchSelector 
                        dateValue={selectedIncubationDate}
                        batchValue={selectedIncubationBatch}
                        onDateChange={handleIncubationDateSelect}
                        onBatchChange={handleIncubationBatchSelect}
                        dates={availableIncubationDates}
                        batches={availableIncubationBatches}
                        disabled={!selectedIncubationDate}
                      />
                      
                      {editingIncubationId && (
                        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                          <div>
                            <Label>Subculture Date</Label>
                            <Input type="date" value={incubationForm.subcultureDate} onChange={updateField(incubationForm, setIncubationForm, 'subcultureDate')} />
                          </div>
                          <div>
                            <Label>Stage</Label>
                            <StageSelect value={incubationForm.stage} onChange={(value: string) => setIncubationForm({...incubationForm, stage: value})} />
                          </div>
                          <div>
                            <Label>Batch Number</Label>
                            <Input value={incubationForm.batchNumber} onChange={updateField(incubationForm, setIncubationForm, 'batchNumber')} />
                          </div>
                          <div>
                            <Label>Media Code</Label>
                            <Input value={incubationForm.mediaCode} onChange={updateField(incubationForm, setIncubationForm, 'mediaCode')} />
                          </div>
                          <div>
                            <Label>Operator Name</Label>
                            <Input value={incubationForm.operator} onChange={updateField(incubationForm, setIncubationForm, 'operator')} />
                          </div>
                          <div>
                            <Label>Crop Name</Label>
                            <Input value={incubationForm.cropName} onChange={updateField(incubationForm, setIncubationForm, 'cropName')} />
                          </div>
                          <div>
                            <Label>No. of Vessels</Label>
                            <Input type="number" value={incubationForm.vessels} onChange={updateField(incubationForm, setIncubationForm, 'vessels')} />
                          </div>
                          <div>
                            <Label>No. of Shoots</Label>
                            <Input type="number" value={incubationForm.shoots} onChange={updateField(incubationForm, setIncubationForm, 'shoots')} />
                          </div>
                          <div>
                            <Label>Temp</Label>
                            <Input value={incubationForm.temp} onChange={updateField(incubationForm, setIncubationForm, 'temp')} />
                          </div>
                          <div>
                            <Label>Humidity</Label>
                            <Input value={incubationForm.humidity} onChange={updateField(incubationForm, setIncubationForm, 'humidity')} />
                          </div>
                          <div>
                            <Label>Photo Period</Label>
                            <Input value={incubationForm.photoperiod} onChange={updateField(incubationForm, setIncubationForm, 'photoperiod')} />
                          </div>
                          <div>
                            <Label>Light Intensity</Label>
                            <Input value={incubationForm.lightIntensity} onChange={updateField(incubationForm, setIncubationForm, 'lightIntensity')} />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end gap-2 mt-4">
                      <Button variant="outline" onClick={() => { setIsEditIncubationModalOpen(false); resetIncubationForm(); }}>
                        Cancel
                      </Button>
                      {editingIncubationId && (
                        <>
                          <Button 
                            variant="destructive"
                            onClick={() => setDeleteConfirmOpen(true)}
                          >
                            Delete Entry
                          </Button>
                          <GreenButton onClick={handleSaveIncubationChanges}>Save Changes</GreenButton>
                        </>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>

                <div className="border rounded-lg overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs text-gray-600 whitespace-nowrap">Subculture Date</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600 whitespace-nowrap">Stage</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600 whitespace-nowrap">Batch Number</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600 whitespace-nowrap">Media Code</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600 whitespace-nowrap">Operator Name</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600 whitespace-nowrap">Crop Name</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600 whitespace-nowrap">No. of Vessels</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600 whitespace-nowrap">No. of Shoots</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600 whitespace-nowrap">Temp</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600 whitespace-nowrap">Humidity</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600 whitespace-nowrap">Photo Period</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600 whitespace-nowrap">Light Intensity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {incubationFilter.visibleData.map((item) => (
                        <tr key={item.id} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm whitespace-nowrap">{item.subcultureDate}</td>
                          <td className="px-4 py-3 text-sm whitespace-nowrap">
                            <Badge variant="outline">{item.stage}</Badge>
                          </td>
                          <td className="px-4 py-3 text-sm whitespace-nowrap">
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              {item.batchNumber}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm whitespace-nowrap">
                            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                              {item.mediaCode}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm whitespace-nowrap">{item.operator}</td>
                          <td className="px-4 py-3 text-sm whitespace-nowrap">{item.cropName}</td>
                          <td className="px-4 py-3 text-sm whitespace-nowrap">{item.vessels}</td>
                          <td className="px-4 py-3 text-sm whitespace-nowrap">{item.shoots}</td>
                          <td className="px-4 py-3 text-sm whitespace-nowrap">{item.temp}</td>
                          <td className="px-4 py-3 text-sm whitespace-nowrap">{item.humidity}</td>
                          <td className="px-4 py-3 text-sm whitespace-nowrap">{item.photoperiod}</td>
                          <td className="px-4 py-3 text-sm whitespace-nowrap">{item.lightIntensity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="contamination">
              <div className="space-y-4">
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                  <BackToMainDataButton 
                    isVisible={contaminationFilter.isFiltered}
                    onClick={contaminationFilter.handleReset}
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      resetContaminationForm();
                      setIsEditContaminationModalOpen(true);
                    }}
                    className="flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </Button>
                  <Dialog open={isContaminationModalOpen} onOpenChange={(open: boolean) => {
                    setIsContaminationModalOpen(open);
                    if (!open) resetContaminationForm();
                  }}>
                    <DialogTrigger asChild>
                      <GreenButton onClick={() => resetContaminationForm()}>
                        <Plus className="w-4 h-4 mr-2" />
                        Record Mortality
                      </GreenButton>
                    </DialogTrigger>
                    <DialogContent className="max-w-xl">
                      <DialogHeader>
                        <DialogTitle>Record Mortality</DialogTitle>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                          <Label>Date</Label>
                          <Input 
                            type="date" 
                            value={contaminationForm.date}
                            onChange={updateField(contaminationForm, setContaminationForm, 'date')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Batch Number</Label>
                          <Input 
                            placeholder="BTH-2024-001" 
                            value={contaminationForm.batchNumber}
                            onChange={updateField(contaminationForm, setContaminationForm, 'batchNumber')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Vessel Count</Label>
                          <Input 
                            type="number" 
                            placeholder="2" 
                            value={contaminationForm.vesselCount}
                            onChange={updateField(contaminationForm, setContaminationForm, 'vesselCount')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Type of Mortality</Label>
                          <Input 
                            placeholder="Bacterial / Fungal" 
                            value={contaminationForm.type}
                            onChange={updateField(contaminationForm, setContaminationForm, 'type')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Possible Source</Label>
                          <Input 
                            placeholder="Media preparation, handling, etc." 
                            value={contaminationForm.possibleSource}
                            onChange={updateField(contaminationForm, setContaminationForm, 'possibleSource')}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Disposal Method</Label>
                          <Input 
                            placeholder="Autoclaved and discarded" 
                            value={contaminationForm.disposalMethod}
                            onChange={updateField(contaminationForm, setContaminationForm, 'disposalMethod')}
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button variant="outline" onClick={() => {
                          setIsContaminationModalOpen(false);
                          resetContaminationForm();
                        }}>Cancel</Button>
                        <GreenButton onClick={handleSaveContamination}>Save Record</GreenButton>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                <Dialog open={isEditContaminationModalOpen} onOpenChange={setIsEditContaminationModalOpen}>
                  <DialogContent className="max-w-xl">
                    <DialogHeader>
                      <DialogTitle>Edit Mortality Record</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <DateBatchSelector 
                        dateValue={selectedContaminationDate}
                        batchValue={selectedContaminationBatch}
                        onDateChange={handleContaminationDateSelect}
                        onBatchChange={handleContaminationBatchSelect}
                        dates={availableContaminationDates}
                        batches={availableContaminationBatches}
                        disabled={!selectedContaminationDate}
                      />
                      
                      {editingContaminationId && (
                        <div className="grid gap-4 pt-4 border-t">
                          <div>
                            <Label>Date</Label>
                            <Input type="date" value={contaminationForm.date} onChange={updateField(contaminationForm, setContaminationForm, 'date')} />
                          </div>
                          <div>
                            <Label>Batch Number</Label>
                            <Input value={contaminationForm.batchNumber} onChange={updateField(contaminationForm, setContaminationForm, 'batchNumber')} />
                          </div>
                          <div>
                            <Label>Vessel Count</Label>
                            <Input type="number" value={contaminationForm.vesselCount} onChange={updateField(contaminationForm, setContaminationForm, 'vesselCount')} />
                          </div>
                          <div>
                            <Label>Type of Mortality</Label>
                            <Input value={contaminationForm.type} onChange={updateField(contaminationForm, setContaminationForm, 'type')} />
                          </div>
                          <div>
                            <Label>Possible Source</Label>
                            <Input value={contaminationForm.possibleSource} onChange={updateField(contaminationForm, setContaminationForm, 'possibleSource')} />
                          </div>
                          <div>
                            <Label>Disposal Method</Label>
                            <Input value={contaminationForm.disposalMethod} onChange={updateField(contaminationForm, setContaminationForm, 'disposalMethod')} />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end gap-2 mt-4">
                      <Button variant="outline" onClick={() => { setIsEditContaminationModalOpen(false); resetContaminationForm(); }}>
                        Cancel
                      </Button>
                      {editingContaminationId && (
                        <>
                          <Button 
                            variant="destructive"
                            onClick={() => setDeleteConfirmOpen(true)}
                          >
                            Delete Entry
                          </Button>
                          <GreenButton onClick={handleSaveContaminationChanges}>Save Changes</GreenButton>
                        </>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>

                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs text-gray-600">Date</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600">Batch Number</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600">Vessel Count</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600">Type of Mortality</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600">Possible Source</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600">Disposal Method</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contaminationFilter.visibleData.map((item) => (
                        <tr key={item.id} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm">{item.date}</td>
                          <td className="px-4 py-3 text-sm">
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              {item.batchNumber}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <Badge className="bg-red-100 text-red-700">{item.vesselCount}</Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            <Badge className={item.type === 'Bacterial' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'}>
                              {item.type}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">{item.possibleSource}</td>
                          <td className="px-4 py-3 text-sm">{item.disposalMethod}</td>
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
