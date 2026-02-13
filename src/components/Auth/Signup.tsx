import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { FlaskConical, UserPlus, ArrowLeft, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth, UserRole } from '../../contexts/AuthContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

interface SignupProps {
  onBack: () => void;
}

const FormField = ({ id, label, type, placeholder, value, onChange }: { id: string; label: string; type: string; placeholder: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) => (
  <div className="space-y-2">
    <Label htmlFor={id}>{label}</Label>
    <Input id={id} type={type} placeholder={placeholder} value={value} onChange={onChange} required className="h-11" />
  </div>
);

export function Signup({ onBack }: SignupProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<UserRole>('indoor-operator');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { signup } = useAuth();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    const signupSuccess = await signup(email, password, name, role);
    if (!signupSuccess) {
      setError('Email already exists. Please use a different email.');
    } else {
      setSuccess(true);
      setTimeout(() => onBack(), 2000);
    }
  };

  const roleOptions = [
    { value: 'owner' as UserRole, label: 'Owner' },
    { value: 'indoor-operator' as UserRole, label: 'Indoor Operator' },
    { value: 'outdoor-operator' as UserRole, label: 'Outdoor Operator' },
    { value: 'sales-analyst' as UserRole, label: 'Sales & Report Analyser' }
  ];

  const formFields = [
    { id: 'name', label: 'Full Name', type: 'text', placeholder: 'Enter your full name', value: name, onChange: (e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value) },
    { id: 'signup-email', label: 'Email', type: 'email', placeholder: 'name@example.com', value: email, onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value) },
    { id: 'signup-password', label: 'Password', type: 'password', placeholder: 'At least 6 characters', value: password, onChange: (e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value) },
    { id: 'confirm-password', label: 'Confirm Password', type: 'password', placeholder: 'Re-enter your password', value: confirmPassword, onChange: (e: React.ChangeEvent<HTMLInputElement>) => setConfirmPassword(e.target.value) }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-full mb-4">
            <FlaskConical className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Seema Biotech</h1>
         
        </div>

        {/* Signup Card */}
        <Card className="shadow-lg border-gray-200">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center">Create Account</CardTitle>
            <CardDescription className="text-center">
              Choose your role and fill in your details
            </CardDescription>
          </CardHeader>
          <CardContent>
            {success ? (
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Account Created Successfully!</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Your account has been created. Redirecting to login page...
                </p>
              </div>
            ) : (
            <form onSubmit={handleSignup} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              {/* Role Selection */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Select Your Role</Label>
                <Select value={role} onValueChange={(value: string) => setRole(value as UserRole)}>
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Choose your role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roleOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Personal Information */}
              <div className="space-y-4">
                {formFields.map(field => <FormField key={field.id} {...field} />)}
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 h-11"
                  onClick={onBack}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Login
                </Button>
                <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 h-11">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Create Account
                </Button>
              </div>
            </form>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-sm text-gray-500 mt-6">
          © 2024 Seema Biotech. All rights reserved.
        </p>
      </div>
    </div>
  );
}

