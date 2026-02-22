"use client";

import { useState, useEffect } from "react";
import { CATEGORIES, UNITS, UnitCategory, convert, getFormula } from "@/lib/converter";
import { addToHistory } from "@/lib/history";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Select } from "./ui/select";
import { Button } from "./ui/button";

interface ConverterFormProps {
  onConversion: () => void;
}

export function ConverterForm({ onConversion }: ConverterFormProps) {
  const [category, setCategory] = useState<UnitCategory>("Length");
  const [fromUnit, setFromUnit] = useState<string>(UNITS.Length[0]);
  const [toUnit, setToUnit] = useState<string>(UNITS.Length[1]);
  const [inputValue, setInputValue] = useState<string>("1");
  const [outputValue, setOutputValue] = useState<number>(0);
  const [formula, setFormula] = useState<string>("");

  useEffect(() => {
    // Reset units when category changes to valid ones for that category
    setFromUnit(UNITS[category][0]);
    setToUnit(UNITS[category][1] || UNITS[category][0]);
  }, [category]);

  useEffect(() => {
    const val = parseFloat(inputValue);
    if (!isNaN(val)) {
      const result = convert(val, fromUnit, toUnit);
      setOutputValue(result);
      setFormula(getFormula(fromUnit, toUnit));
    } else {
        setOutputValue(0);
        setFormula("");
    }
  }, [inputValue, fromUnit, toUnit, category]);

  const handleSave = () => {
     const val = parseFloat(inputValue);
     if (isNaN(val)) return;

     addToHistory({
         category,
         fromValue: val,
         fromUnit,
         toValue: outputValue,
         toUnit
     });
     onConversion();
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
           <CardTitle className="mb-4">Converter</CardTitle>
           <div className="flex gap-2 flex-wrap justify-center">
              {CATEGORIES.map((cat) => (
                  <Button
                    key={cat}
                    variant={category === cat ? "default" : "outline"}
                    onClick={() => setCategory(cat)}
                    className="flex-1 min-w-[80px]"
                  >
                    {cat}
                  </Button>
              ))}
           </div>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <label className="text-sm font-medium">From</label>
                    <div className="flex gap-2">
                        <Input
                            type="number"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                        />
                        <Select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className="w-[120px]">
                            {UNITS[category].map(u => (
                                <option key={u} value={u}>{u}</option>
                            ))}
                        </Select>
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium">To</label>
                    <div className="flex gap-2">
                        <Input
                            readOnly
                            value={outputValue}
                            className="bg-slate-50"
                        />
                        <Select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className="w-[120px]">
                            {UNITS[category].map(u => (
                                <option key={u} value={u}>{u}</option>
                            ))}
                        </Select>
                    </div>
                </div>
            </div>

            {formula && (
                <div className="text-sm text-slate-500 text-center bg-slate-50 p-2 rounded border border-slate-100">
                    Formula: {formula}
                </div>
            )}

            <Button onClick={handleSave} className="w-full">
                Save to History
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}
