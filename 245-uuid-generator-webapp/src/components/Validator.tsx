'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { validateId, ValidationResult } from '@/lib/validator';
import { CheckCircle2, XCircle, Clock, AlertTriangle } from 'lucide-react';

export function Validator() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<ValidationResult | null>(null);

  const handleValidation = (val: string) => {
    setInput(val);
    if (!val.trim()) {
      setResult(null);
      return;
    }
    setResult(validateId(val));
  };

  return (
    <Card className="w-full h-full border-none shadow-none sm:border sm:shadow-sm">
      <CardHeader>
        <CardTitle>Validator & Inspector</CardTitle>
        <CardDescription>Validate IDs and inspect embedded timestamps.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="validate-input">ID to Validate</Label>
          <Input
            id="validate-input"
            placeholder="Paste UUID, ULID, or NanoID here..."
            value={input}
            onChange={(e) => handleValidation(e.target.value)}
          />
        </div>

        {result && (
          <div className={`p-6 rounded-md border ${result.isValid ? 'bg-green-50 border-green-200 text-green-900' : 'bg-red-50 border-red-200 text-red-900'}`}>
            <div className="flex items-center gap-2 mb-4">
              {result.isValid ? <CheckCircle2 className="h-6 w-6 text-green-600" /> : <XCircle className="h-6 w-6 text-red-600" />}
              <span className="text-lg font-bold">{result.isValid ? 'Valid Format' : 'Invalid Format'}</span>
            </div>

            {result.isValid && (
              <div className="space-y-2 text-base">
                <p><span className="font-semibold">Type:</span> {result.type}</p>
                {result.timestamp && (
                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-green-200">
                    <Clock className="h-5 w-5 text-green-600" />
                    <span><span className="font-semibold">Timestamp:</span> {result.timestamp}</span>
                  </div>
                )}
                {!result.timestamp && (result.type?.includes('v4') || result.type?.includes('NanoID')) && (
                    <div className="flex items-center gap-2 mt-4 pt-4 border-t border-green-200 text-green-700 text-sm">
                        <AlertTriangle className="h-4 w-4" />
                        <span>Random ID (No timestamp embedded)</span>
                    </div>
                )}
              </div>
            )}

            {!result.isValid && result.error && (
               <p className="text-base">{result.error}</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
