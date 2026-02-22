'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { generateIds, GeneratorType } from '@/lib/generators';
import { Copy, RefreshCw, Check } from 'lucide-react';

export function Generator() {
  const [type, setType] = useState<GeneratorType>('uuid-v4');
  const [count, setCount] = useState<number>(1);
  const [uppercase, setUppercase] = useState<boolean>(false);
  const [braces, setBraces] = useState<boolean>(false);
  const [hyphens, setHyphens] = useState<boolean>(true);
  const [result, setResult] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = useCallback(() => {
    const ids = generateIds({
      type,
      count: Math.max(1, Math.min(1000, count)),
      uppercase,
      braces,
      hyphens,
    });
    setResult(ids.join('\n'));
  }, [type, count, uppercase, braces, hyphens]);

  useEffect(() => {
    handleGenerate();
  }, [handleGenerate]);

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className="w-full h-full border-none shadow-none sm:border sm:shadow-sm">
      <CardHeader>
        <CardTitle>Generator</CardTitle>
        <CardDescription>Generate bulk UUIDs, ULIDs, or NanoIDs.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select
                id="type"
                value={type}
                onChange={(e) => setType(e.target.value as GeneratorType)}
            >
              <option value="uuid-v4">UUID v4 (Random)</option>
              <option value="uuid-v1">UUID v1 (Time-based)</option>
              <option value="uuid-v7">UUID v7 (Time-ordered)</option>
              <option value="ulid">ULID</option>
              <option value="nanoid">NanoID</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="count">Count (1-1000)</Label>
            <Input
              id="count"
              type="number"
              min={1}
              max={1000}
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value) || 1)}
            />
          </div>
        </div>

        {type.startsWith('uuid') && (
          <div className="flex flex-wrap gap-6 p-4 border rounded-md bg-muted/50">
            <div className="flex items-center space-x-2">
              <Switch id="uppercase" checked={uppercase} onCheckedChange={setUppercase} />
              <Label htmlFor="uppercase" className="cursor-pointer">Uppercase</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch id="braces" checked={braces} onCheckedChange={setBraces} />
              <Label htmlFor="braces" className="cursor-pointer">Braces</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch id="hyphens" checked={hyphens} onCheckedChange={setHyphens} />
              <Label htmlFor="hyphens" className="cursor-pointer">Hyphens</Label>
            </div>
          </div>
        )}

        <div className="space-y-2 relative">
          <div className="flex justify-between items-center">
             <Label>Result</Label>
             <Button
                variant="ghost"
                size="sm"
                onClick={copyToClipboard}
                title="Copy to clipboard"
                className="h-8 px-2"
              >
                {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                {copied ? "Copied" : "Copy"}
              </Button>
          </div>
          <Textarea
            className="font-mono text-sm min-h-[300px] resize-y"
            readOnly
            value={result}
          />
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleGenerate} className="w-full">
          <RefreshCw className="mr-2 h-4 w-4" /> Generate New
        </Button>
      </CardFooter>
    </Card>
  );
}
