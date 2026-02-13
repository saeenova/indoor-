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

type CleaningData = {
  id: number;
  date: string;
  operator: string;
  area: string;
};

type DeepCleaningData = {
  id: number;
  machineName: string;
  cleanedBy: string;
  date: string;
  sign: string;
};

const AREA_OPTIONS = [
  'Laminar Flow 1',
  'Laminar Flow 2',
  'Culture Room A',
  'Culture Room B',
  'Transfer Room',
  'Incubation Room A',
  'Incubation Room B'
];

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

const FormField = ({ label, type = 'text', placeholder, value, onChange }: { label: string; type?: string; placeholder?: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) => (
  <div className="space-y-2">
    <Label>{label}</Label>
    <Input type={type} placeholder={placeholder} value={value} onChange={onChange} />
  </div>
);

export function CleaningRecord() {
  const getTodayDate = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const todayDate = getTodayDate();
  const getNextId = (data: { id: number }[]) => data.length > 0 ? Math.max(...data.map(i => i.id)) + 1 : 1;

  const [cleaningData, setCleaningData] = useState<CleaningData[]>([]);

  const [deepCleaningData, setDeepCleaningData] = useState<DeepCleaningData[]>([]);

  const [isCleaningModalOpen, setIsCleaningModalOpen] = useState(false);
  const [isDeepCleaningModalOpen, setIsDeepCleaningModalOpen] = useState(false);
  const [isEditCleaningModalOpen, setIsEditCleaningModalOpen] = useState(false);
  const [isEditDeepCleaningModalOpen, setIsEditDeepCleaningModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('cleaning');
  const [editingCleaningId, setEditingCleaningId] = useState<number | null>(null);
  const [editingDeepCleaningId, setEditingDeepCleaningId] = useState<number | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ type: 'cleaning' | 'deepCleaning', id: number } | null>(null);
  

  const cleaningFilter = useSearchFilter({
    sourceData: cleaningData,
    field1Accessor: (item) => item.date,
    field2Accessor: (item) => item.area,
  });

  const deepCleaningFilter = useSearchFilter({
    sourceData: deepCleaningData,
    field1Accessor: (item) => item.date,
    field2Accessor: (item) => item.machineName,
  });
  
  const [cleaningForm, setCleaningForm] = useState({
    date: '',
    operator: '',
    area: ''
  });

  const [deepCleaningForm, setDeepCleaningForm] = useState({
    machineName: '',
    cleanedBy: '',
    date: '',
    sign: ''
  });

  const updateField = <T extends Record<string, any>>(form: T, setForm: (form: T) => void, field: keyof T) => 
    (e: React.ChangeEvent<HTMLInputElement>) => setForm({...form, [field]: e.target.value});

  const handleSaveCleaning = () => {
    if (editingCleaningId) {
      setCleaningData(cleaningData.map(item => 
        item.id === editingCleaningId 
          ? { ...item, ...cleaningForm }
          : item
      ));
    } else {
      setCleaningData([...cleaningData, { id: getNextId(cleaningData), ...cleaningForm } as CleaningData]);
    }
    setIsCleaningModalOpen(false);
    setIsEditCleaningModalOpen(false);
    resetCleaningForm();
  };

  const handleSaveDeepCleaning = () => {
    if (editingDeepCleaningId) {
      setDeepCleaningData(deepCleaningData.map(item => 
        item.id === editingDeepCleaningId 
          ? { ...item, ...deepCleaningForm }
          : item
      ));
    } else {
      setDeepCleaningData([...deepCleaningData, { id: getNextId(deepCleaningData), ...deepCleaningForm } as DeepCleaningData]);
    }
    setIsDeepCleaningModalOpen(false);
    setIsEditDeepCleaningModalOpen(false);
    resetDeepCleaningForm();
  };

  const availableOperators = useMemo(() => {
    if (!cleaningForm.date) return [];
    const recordsForDate = cleaningData.filter(item => item.date === cleaningForm.date);
    return Array.from(new Set(recordsForDate.map(item => item.operator)));
  }, [cleaningForm.date, cleaningData]);

  const availableAreas = useMemo(() => {
    if (!cleaningForm.date || !cleaningForm.operator) return [];
    const recordsForDateAndOperator = cleaningData.filter(item => 
      item.date === cleaningForm.date && item.operator === cleaningForm.operator
    );
    return Array.from(new Set(recordsForDateAndOperator.map(item => item.area)));
  }, [cleaningForm.date, cleaningForm.operator, cleaningData]);

  const availableMachines = useMemo(() => {
    if (!deepCleaningForm.date) return [];
    const recordsForDate = deepCleaningData.filter(item => item.date === deepCleaningForm.date);
    return Array.from(new Set(recordsForDate.map(item => item.machineName)));
  }, [deepCleaningForm.date, deepCleaningData]);

  const handleDelete = () => {
    if (!itemToDelete) return;
    if (itemToDelete.type === 'cleaning') {
      setCleaningData(cleaningData.filter(item => item.id !== itemToDelete.id));
    } else {
      setDeepCleaningData(deepCleaningData.filter(item => item.id !== itemToDelete.id));
    }
    setDeleteConfirmOpen(false);
    setItemToDelete(null);
    if (isEditCleaningModalOpen) {
      setIsEditCleaningModalOpen(false);
      resetCleaningForm();
    }
    if (isEditDeepCleaningModalOpen) {
      setIsEditDeepCleaningModalOpen(false);
      resetDeepCleaningForm();
    }
  };

  const resetCleaningForm = () => {
    setEditingCleaningId(null);
    setCleaningForm({
      date: '',
      operator: '',
      area: ''
    });
  };

  const resetDeepCleaningForm = () => {
    setEditingDeepCleaningId(null);
    setDeepCleaningForm({
      machineName: '',
      cleanedBy: '',
      date: '',
      sign: ''
    });
  };

  const currentFilter = activeTab === 'cleaning' ? cleaningFilter : deepCleaningFilter;

  return (
    <div className="p-6 space-y-6">
      <FilterBar 
        field1={{
          label: 'Date',
          value: currentFilter.selectedField1,
          onChange: currentFilter.handleField1Change,
          options: currentFilter.field1Options,
          placeholder: 'Select date'
        }}
        field2={{
          label: activeTab === 'cleaning' ? 'Area Cleaned' : 'Machine Name',
          value: currentFilter.selectedField2,
          onChange: currentFilter.handleField2Change,
          options: currentFilter.field2Options,
          placeholder: activeTab === 'cleaning' ? 'Select area' : 'Select machine'
        }}
        onSearch={currentFilter.handleSearch}
      />
      <Card>
        <CardHeader>
          <CardTitle>Cleaning Register</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="cleaning">Cleaning Record</TabsTrigger>
              <TabsTrigger value="deepCleaning">Deep Cleaning Record</TabsTrigger>
            </TabsList>

            <TabsContent value="cleaning">
              <div className="space-y-4">
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                  <BackToMainDataButton 
                    isVisible={cleaningFilter.isFiltered}
                    onClick={cleaningFilter.handleReset}
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      resetCleaningForm();
                      setIsEditCleaningModalOpen(true);
                    }}
                    className="flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </Button>
                  <Dialog open={isCleaningModalOpen} onOpenChange={(open: boolean) => {
                    setIsCleaningModalOpen(open);
                    if (!open) resetCleaningForm();
                  }}>
              <DialogTrigger asChild>
                      <GreenButton onClick={() => resetCleaningForm()}>
                  <Plus className="w-4 h-4 mr-2" />
                        Add Cleaning Record
                </GreenButton>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                        <DialogTitle>Add Cleaning Record</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <FormField label="Date" type="date" value={cleaningForm.date} onChange={updateField(cleaningForm, setCleaningForm, 'date')} />
                  <FormField label="Operator Name" placeholder="Enter name" value={cleaningForm.operator} onChange={updateField(cleaningForm, setCleaningForm, 'operator')} />
                  <div className="space-y-2">
                    <Label>Area Cleaned</Label>
                          <Select value={cleaningForm.area} onValueChange={(value: string) => setCleaningForm({...cleaningForm, area: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select area" />
                      </SelectTrigger>
                      <SelectContent>
                              {AREA_OPTIONS.map(area => (
                                <SelectItem key={area} value={area}>{area}</SelectItem>
                              ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                        <Button variant="outline" onClick={() => {
                          setIsCleaningModalOpen(false);
                          resetCleaningForm();
                        }}>Cancel</Button>
                        <GreenButton onClick={handleSaveCleaning}>Save Record</GreenButton>
                </div>
              </DialogContent>
            </Dialog>
          </div>

                <Dialog open={isEditCleaningModalOpen} onOpenChange={(open: boolean) => {
                  setIsEditCleaningModalOpen(open);
                  if (!open) {
                    resetCleaningForm();
                    setEditingCleaningId(null);
                  }
                }}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit Cleaning Record</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input 
                          type="date" 
                          value={cleaningForm.date}
                          onChange={(e) => {
                            setCleaningForm({...cleaningForm, date: e.target.value, operator: '', area: ''});
                            setEditingCleaningId(null);
                          }}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Operator Name</Label>
                        {cleaningForm.date ? (
                          <Select 
                            value={cleaningForm.operator} 
                            onValueChange={(value: string) => {
                              setCleaningForm({...cleaningForm, operator: value, area: ''});
                              setEditingCleaningId(null);
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select operator" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableOperators.map(operator => (
                                <SelectItem key={operator} value={operator}>{operator}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Input placeholder="Select date first" disabled />
                        )}
            </div>
                      <div className="space-y-2">
                        <Label>Area Cleaned</Label>
                        {cleaningForm.date && cleaningForm.operator ? (
                          <Select 
                            value={cleaningForm.area} 
                            onValueChange={(value: string) => {
                              const found = cleaningData.find(item => 
                                item.date === cleaningForm.date && 
                                item.operator === cleaningForm.operator && 
                                item.area === value
                              );
                              if (found) {
                                setCleaningForm({
                                  date: found.date,
                                  operator: found.operator,
                                  area: found.area
                                });
                                setEditingCleaningId(found.id);
                              } else {
                                setCleaningForm({...cleaningForm, area: value});
                              }
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select area" />
              </SelectTrigger>
              <SelectContent>
                              {(availableAreas.length > 0 ? availableAreas : AREA_OPTIONS).map(area => (
                                <SelectItem key={area} value={area}>{area}</SelectItem>
                              ))}
              </SelectContent>
            </Select>
                        ) : (
                          <Input placeholder="Select date and operator first" disabled />
                        )}
                      </div>
                    </div>
                    <div className="flex justify-between gap-3">
                      <Button 
                        variant="destructive" 
                        onClick={() => {
                          if (editingCleaningId) {
                            setItemToDelete({ type: 'cleaning', id: editingCleaningId });
                            setDeleteConfirmOpen(true);
                          }
                        }}
                        disabled={!editingCleaningId}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                      <div className="flex gap-3">
                        <Button variant="outline" onClick={() => {
                          setIsEditCleaningModalOpen(false);
                          resetCleaningForm();
                        }}>Cancel</Button>
                        <GreenButton onClick={handleSaveCleaning}>Save Changes</GreenButton>
          </div>
          </div>
                  </DialogContent>
                </Dialog>

          <div className="border rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-4 py-3 text-left text-xs text-gray-600">Date</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-600">Operator Name</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-600">Area Cleaned</th>
                </tr>
              </thead>
              <tbody>
                      {cleaningFilter.visibleData.map((item) => (
                  <tr key={item.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm">{item.date}</td>
                    <td className="px-4 py-3 text-sm">{item.operator}</td>
                    <td className="px-4 py-3 text-sm">
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                        {item.area}
                      </Badge>
                    </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="deepCleaning">
              <div className="space-y-4">
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                  <BackToMainDataButton 
                    isVisible={deepCleaningFilter.isFiltered}
                    onClick={deepCleaningFilter.handleReset}
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      resetDeepCleaningForm();
                      setIsEditDeepCleaningModalOpen(true);
                    }}
                    className="flex items-center gap-2"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </Button>
                  <Dialog open={isDeepCleaningModalOpen} onOpenChange={(open: boolean) => {
                    setIsDeepCleaningModalOpen(open);
                    if (!open) resetDeepCleaningForm();
                  }}>
                    <DialogTrigger asChild>
                      <GreenButton onClick={() => resetDeepCleaningForm()}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Deep Cleaning Record
                      </GreenButton>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Deep Cleaning Record</DialogTitle>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <FormField label="Name of Machine" placeholder="Enter machine name" value={deepCleaningForm.machineName} onChange={updateField(deepCleaningForm, setDeepCleaningForm, 'machineName')} />
                        <FormField label="Who Cleaned" placeholder="Enter name" value={deepCleaningForm.cleanedBy} onChange={updateField(deepCleaningForm, setDeepCleaningForm, 'cleanedBy')} />
                        <FormField label="Date" type="date" value={deepCleaningForm.date} onChange={updateField(deepCleaningForm, setDeepCleaningForm, 'date')} />
                        <FormField label="Sign" placeholder="Enter signature" value={deepCleaningForm.sign} onChange={updateField(deepCleaningForm, setDeepCleaningForm, 'sign')} />
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button variant="outline" onClick={() => {
                          setIsDeepCleaningModalOpen(false);
                          resetDeepCleaningForm();
                        }}>Cancel</Button>
                        <GreenButton onClick={handleSaveDeepCleaning}>Save Record</GreenButton>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                <Dialog open={isEditDeepCleaningModalOpen} onOpenChange={(open: boolean) => {
                  setIsEditDeepCleaningModalOpen(open);
                  if (!open) {
                    resetDeepCleaningForm();
                    setEditingDeepCleaningId(null);
                  }
                }}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Edit Deep Cleaning Record</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <Label>Date</Label>
                        <Input 
                          type="date" 
                          value={deepCleaningForm.date}
                          onChange={(e) => {
                            setDeepCleaningForm({...deepCleaningForm, date: e.target.value, machineName: ''});
                            setEditingDeepCleaningId(null);
                          }}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Name of Machine</Label>
                        {deepCleaningForm.date ? (
                          <Select 
                            value={deepCleaningForm.machineName} 
                            onValueChange={(value: string) => {
                              const found = deepCleaningData.find(item => 
                                item.date === deepCleaningForm.date && item.machineName === value
                              );
                              if (found) {
                                setDeepCleaningForm({
                                  machineName: found.machineName,
                                  cleanedBy: found.cleanedBy,
                                  date: found.date,
                                  sign: found.sign
                                });
                                setEditingDeepCleaningId(found.id);
                              } else {
                                setDeepCleaningForm({...deepCleaningForm, machineName: value});
                              }
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select machine" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableMachines.map(machine => (
                                <SelectItem key={machine} value={machine}>{machine}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Input placeholder="Select date first" disabled />
                        )}
                      </div>
                      <FormField label="Who Cleaned" placeholder="Enter name" value={deepCleaningForm.cleanedBy} onChange={updateField(deepCleaningForm, setDeepCleaningForm, 'cleanedBy')} />
                      <FormField label="Sign" placeholder="Enter signature" value={deepCleaningForm.sign} onChange={updateField(deepCleaningForm, setDeepCleaningForm, 'sign')} />
                    </div>
                    <div className="flex justify-between gap-3">
                      <Button 
                        variant="destructive" 
                        onClick={() => {
                          if (editingDeepCleaningId) {
                            setItemToDelete({ type: 'deepCleaning', id: editingDeepCleaningId });
                            setDeleteConfirmOpen(true);
                          }
                        }}
                        disabled={!editingDeepCleaningId}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                      <div className="flex gap-3">
                        <Button variant="outline" onClick={() => {
                          setIsEditDeepCleaningModalOpen(false);
                          resetDeepCleaningForm();
                        }}>Cancel</Button>
                        <GreenButton onClick={handleSaveDeepCleaning}>Save Changes</GreenButton>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs text-gray-600">Name of Machine</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600">Who Cleaned</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600">Date</th>
                        <th className="px-4 py-3 text-left text-xs text-gray-600">Sign</th>
                      </tr>
                    </thead>
                    <tbody>
                      {deepCleaningFilter.visibleData.map((item) => (
                        <tr key={item.id} className="border-b hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm">{item.machineName}</td>
                          <td className="px-4 py-3 text-sm">{item.cleanedBy}</td>
                          <td className="px-4 py-3 text-sm">{item.date}</td>
                          <td className="px-4 py-3 text-sm">{item.sign}</td>
                  </tr>
                ))}</tbody>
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
