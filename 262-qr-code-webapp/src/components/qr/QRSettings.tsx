import * as React from "react";
import { Label } from "@/components/ui/Label";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { QRSettings } from "@/types";
import { QRCodeErrorCorrectionLevel } from "qrcode";

interface QRSettingsFormProps {
  settings: QRSettings;
  onChange: (settings: QRSettings) => void;
}

export function QRSettingsForm({ settings, onChange }: QRSettingsFormProps) {
  const handleChange = (key: keyof QRSettings, value: any) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance & Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bg-color">Background Color</Label>
              <div className="flex gap-2">
                 <Input
                  id="bg-color"
                  type="color"
                  value={settings.bgColor}
                  onChange={(e) => handleChange("bgColor", e.target.value)}
                  className="w-12 p-1 h-9"
                />
                <Input
                  type="text"
                  value={settings.bgColor}
                  onChange={(e) => handleChange("bgColor", e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fg-color">Foreground Color</Label>
              <div className="flex gap-2">
                 <Input
                  id="fg-color"
                  type="color"
                  value={settings.fgColor}
                  onChange={(e) => handleChange("fgColor", e.target.value)}
                  className="w-12 p-1 h-9"
                />
                <Input
                  type="text"
                  value={settings.fgColor}
                  onChange={(e) => handleChange("fgColor", e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="size">Size (px)</Label>
              <Input
                id="size"
                type="number"
                min={100}
                max={2000}
                value={settings.size}
                onChange={(e) => handleChange("size", parseInt(e.target.value) || 300)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="margin">Margin</Label>
              <Input
                id="margin"
                type="number"
                min={0}
                max={10}
                value={settings.margin}
                onChange={(e) => handleChange("margin", parseInt(e.target.value) || 4)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="error-level">Error Correction Level</Label>
            <Select
              id="error-level"
              value={settings.errorLevel}
              onChange={(e) => handleChange("errorLevel", e.target.value as QRCodeErrorCorrectionLevel)}
            >
              <option value="L">Low (7%)</option>
              <option value="M">Medium (15%)</option>
              <option value="Q">Quartile (25%)</option>
              <option value="H">High (30%)</option>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
