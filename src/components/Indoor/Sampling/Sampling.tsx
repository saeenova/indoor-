import { useState } from 'react';
import { Button } from '../../ui/button';
import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Plus, Download, FileCheck, X, Upload, Edit2 } from 'lucide-react';
import { FilterBar } from '../../common/FilterBar';
import { BackToMainDataButton } from '../../common/BackToMainDataButton';
import { useSearchFilter } from '../../../hooks/useSearchFilter';
import { Badge } from '../../ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../ui/table';
import { Card } from '../../ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../ui/dialog';

const samplingData: any[] = [];

const STAGE_OPTIONS = ['Stage 6', 'Primary', 'Stage 8', 'Secondary'];
const STATUS_OPTIONS = ['Not Sent', 'Sent', 'Received', 'Rejected'];
const CERTIFICATE_OPTIONS = ['Yes', 'No', 'Pending'];

const STATS_DATA = [
  { label: 'Total Samples', value: '48', color: '' },
  { label: 'Pending Lab Results', value: '12', color: 'text-blue-600' },
  { label: 'Certified', value: '32', color: 'text-green-600' },
  { label: 'Rejected', value: '4', color: 'text-red-600' }
];

const GreenButton = ({ onClick, children, disabled }: { onClick: () => void; children: React.ReactNode; disabled?: boolean }) => (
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

const FormField = ({ label, type = 'text', placeholder, value, onChange }: { label: string; type?: string; placeholder?: string; value?: string; onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void }) => (
  <div>
    <Label>{label}</Label>
    <Input type={type} placeholder={placeholder} value={value} onChange={onChange} />
  </div>
);

const SelectField = ({ label, value, onValueChange, placeholder, options, disabled }: { label: string; value?: string; onValueChange?: (value: any) => void; placeholder: string; options: string[]; disabled?: boolean }) => (
  <div>
    <Label>{label}</Label>
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map(option => (
          <SelectItem key={option} value={option}>{option}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);

const StatsCard = ({ label, value, color }: { label: string; value: string; color: string }) => (
  <Card className="p-4 bg-white border border-gray-200 rounded-lg">
    <div className="text-xs text-gray-600 mb-0.5">{label}</div>
    <div className={`text-2xl font-bold ${color}`}>{value}</div>
  </Card>
);

function getStatusBadge(status: string) {
  const statusMap: { [key: string]: string } = {
    'Received': 'bg-green-100 text-green-700',
    'Sent': 'bg-blue-100 text-blue-700',
    'Rejected': 'bg-red-100 text-red-700',
    'Not Sent': 'bg-gray-100 text-gray-700',
  };
  return <Badge className={statusMap[status] || 'bg-gray-100 text-gray-700'}>{status}</Badge>;
}

function getCertificateBadge(certificate: string) {
  if (certificate === 'Yes') {
    return <Badge className="bg-green-100 text-green-700"><FileCheck className="w-3 h-3 mr-1" />Yes</Badge>;
  } else if (certificate === 'Pending') {
    return <Badge className="bg-amber-100 text-amber-700">Pending</Badge>;
  } else {
    return <Badge className="bg-gray-100 text-gray-700"><X className="w-3 h-3 mr-1" />No</Badge>;
  }
}

export function Sampling() {
  const samplingFilter = useSearchFilter({
    sourceData: samplingData,
    field1Accessor: (record) => record.cropName,
    field2Accessor: (record) => record.batchName
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [formData, setFormData] = useState({
    sampleDate: '',
    cropName: '',
    batchName: '',
    stage: '',
    sentDate: '',
    receivedDate: '',
    status: '',
    govtCertificate: '',
    certificateNo: '',
    reason: ''
  });

  const updateField = <T extends Record<string, any>>(form: T, setForm: (form: T) => void, field: keyof T) => 
    (e: React.ChangeEvent<HTMLInputElement>) => setForm({...form, [field]: e.target.value});

  const availableDates = Array.from(new Set(samplingData.map(record => record.sampleDate))).sort();

  const availableBatches = selectedDate 
    ? Array.from(new Set(samplingData.filter(record => record.sampleDate === selectedDate).map(record => record.batchName)))
    : [];

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    setSelectedBatch('');
    setFormData({
      sampleDate: '',
      cropName: '',
      batchName: '',
      stage: '',
      sentDate: '',
      receivedDate: '',
      status: '',
      govtCertificate: '',
      certificateNo: '',
      reason: ''
    });
    setEditingId(null);
  };

  const handleBatchSelect = (batch: string) => {
    setSelectedBatch(batch);
    const recordData = samplingData.find(record => record.sampleDate === selectedDate && record.batchName === batch);
    if (recordData) {
      setFormData({
        sampleDate: recordData.sampleDate,
        cropName: recordData.cropName,
        batchName: recordData.batchName,
        stage: recordData.stage,
        sentDate: recordData.sentDate,
        receivedDate: recordData.receivedDate,
        status: recordData.status,
        govtCertificate: recordData.govtCertificate,
        certificateNo: recordData.certificateNo,
        reason: recordData.reason
      });
      setEditingId(recordData.id);
    }
  };

  const resetForm = () => {
    setSelectedDate('');
    setSelectedBatch('');
    setEditingId(null);
    setFormData({
      sampleDate: '',
      cropName: '',
      batchName: '',
      stage: '',
      sentDate: '',
      receivedDate: '',
      status: '',
      govtCertificate: '',
      certificateNo: '',
      reason: ''
    });
  };

  const filteredData = samplingFilter.visibleData;
  
  return (
    <div className="p-6 space-y-6">
      <FilterBar 
        field1={{
          label: 'Crop Name',
          value: samplingFilter.selectedField1,
          onChange: samplingFilter.handleField1Change,
          options: samplingFilter.field1Options,
          placeholder: 'Select crop'
        }}
        field2={{
          label: 'Batch Name',
          value: samplingFilter.selectedField2,
          onChange: samplingFilter.handleField2Change,
          options: samplingFilter.field2Options,
          placeholder: 'Select batch'
        }}
        onSearch={samplingFilter.handleSearch}
      />

      <div className="grid grid-cols-4 gap-4 mb-6">
        {STATS_DATA.map((stat, index) => (
          <StatsCard key={index} label={stat.label} value={stat.value} color={stat.color} />
        ))}
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <h2>Sampling Register</h2>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <BackToMainDataButton 
              isVisible={samplingFilter.isFiltered}
              onClick={samplingFilter.handleReset}
            />
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setIsEditModalOpen(true)}
              className="flex items-center gap-2"
            >
              <Edit2 className="w-4 h-4" />
              Edit
            </Button>
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogTrigger asChild>
                <Button 
                  size="sm"
                  className="bg-[#4CAF50] hover:bg-[#66BB6A] text-white border-0"
                  style={{ backgroundColor: '#4CAF50', color: 'white' }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Sample
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add Sample Entry</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-3 gap-4 py-4">
                  <FormField label="Sample Date" type="date" />
                  <div>
                    <Label>Crop Name</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select crop" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="rose">Rose</SelectItem>
                        <SelectItem value="gerbera">Gerbera</SelectItem>
                        <SelectItem value="carnation">Carnation</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Batch Name</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select batch" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="b2024-1145">B-2024-1145</SelectItem>
                        <SelectItem value="b2024-1144">B-2024-1144</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Stage</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select stage" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="stage1">Stage 1-2</SelectItem>
                        <SelectItem value="stage3">Stage 3-4</SelectItem>
                        <SelectItem value="stage5">Stage 5-6</SelectItem>
                        <SelectItem value="stage7">Stage 7-8</SelectItem>
                        <SelectItem value="primary">Primary</SelectItem>
                        <SelectItem value="secondary">Secondary</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <FormField label="Sent Date" type="date" />
                  <FormField label="Received Date" type="date" />
                  <SelectField label="Status" placeholder="Select status" options={['Not Sent', 'Sent', 'Received', 'Rejected']} />
                  <SelectField label="Govt Certificate" placeholder="Select" options={CERTIFICATE_OPTIONS} />
                  <FormField label="Certificate No" placeholder="e.g., CERT-2024-R-445" />
                  <div className="col-span-3">
                    <FormField label="Reason (if rejected)" placeholder="Optional" />
                  </div>
                </div>
                <div className="flex justify-end gap-2 mt-4">
                  <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    className="bg-[#4CAF50] hover:bg-[#66BB6A]"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Save Sample
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Dialog open={isEditModalOpen} onOpenChange={(open: boolean) => {
          setIsEditModalOpen(open);
          if (!open) resetForm();
        }}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Edit Sampling Entry</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <SelectField label="Select Date" value={selectedDate} onValueChange={handleDateSelect} placeholder="Select date" options={availableDates} />
                <SelectField label="Select Batch Name" value={selectedBatch} onValueChange={handleBatchSelect} placeholder="Select batch" options={availableBatches} disabled={!selectedDate} />
              </div>
              
              {editingId && (
                <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                  <FormField label="Sample Date" type="date" value={formData.sampleDate} onChange={updateField(formData, setFormData, 'sampleDate')} />
                  <FormField label="Crop Name" value={formData.cropName} onChange={updateField(formData, setFormData, 'cropName')} />
                  <FormField label="Batch Name" value={formData.batchName} onChange={updateField(formData, setFormData, 'batchName')} />
                  <SelectField label="Stage" value={formData.stage} onValueChange={(value: any) => setFormData({...formData, stage: value})} placeholder="Select stage" options={STAGE_OPTIONS} />
                  <FormField label="Sent Date" type="date" value={formData.sentDate} onChange={updateField(formData, setFormData, 'sentDate')} />
                  <FormField label="Received Date" type="date" value={formData.receivedDate} onChange={updateField(formData, setFormData, 'receivedDate')} />
                  <SelectField label="Status" value={formData.status} onValueChange={(value: any) => setFormData({...formData, status: value})} placeholder="Select status" options={STATUS_OPTIONS} />
                  <SelectField label="Govt Certificate" value={formData.govtCertificate} onValueChange={(value: any) => setFormData({...formData, govtCertificate: value})} placeholder="Select" options={CERTIFICATE_OPTIONS} />
                  <FormField label="Certificate No" value={formData.certificateNo} onChange={updateField(formData, setFormData, 'certificateNo')} />
                  <div className="col-span-3">
                    <FormField label="Reason (if rejected)" value={formData.reason} onChange={updateField(formData, setFormData, 'reason')} />
                  </div>
                </div>
              )}
            </div>
            <div className="flex justify-between gap-3">
              <Button 
                variant="destructive"
                onClick={() => {
                  console.log('Deleting entry:', editingId);
                  setIsEditModalOpen(false);
                  resetForm();
                }}
                disabled={!editingId}
              >
                Delete Entry
              </Button>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => {
                  setIsEditModalOpen(false);
                  resetForm();
                }}>
                  Cancel
                </Button>
                <GreenButton 
                  onClick={() => {
                    console.log('Saving changes:', formData);
                    setIsEditModalOpen(false);
                    resetForm();
                  }}
                  disabled={!editingId}
                >
                  Save Changes
                </GreenButton>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead>Sample Date</TableHead>
                  <TableHead>Crop Name</TableHead>
                  <TableHead>Batch Name</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Sent Date</TableHead>
                  <TableHead>Received Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Govt Certificate</TableHead>
                  <TableHead>Certificate No</TableHead>
                  <TableHead>Reason (if rejected)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredData.map((sample) => (
                  <TableRow key={sample.id}>
                    <TableCell>{sample.sampleDate}</TableCell>
                    <TableCell>{sample.cropName}</TableCell>
                    <TableCell className="font-medium">{sample.batchName}</TableCell>
                    <TableCell>{sample.stage}</TableCell>
                    <TableCell>{sample.sentDate}</TableCell>
                    <TableCell>{sample.receivedDate}</TableCell>
                    <TableCell>{getStatusBadge(sample.status)}</TableCell>
                    <TableCell>{getCertificateBadge(sample.govtCertificate)}</TableCell>
                    <TableCell>
                      {sample.certificateNo !== '-' ? (
                        <span className="font-mono text-xs">{sample.certificateNo}</span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {sample.reason !== '-' ? (
                        <span className="text-sm text-red-600">{sample.reason}</span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
