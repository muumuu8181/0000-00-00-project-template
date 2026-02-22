import * as React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { QRData } from "@/types";

interface QRFormProps {
  data: QRData;
  onChange: (data: QRData) => void;
}

export function QRForm({ data, onChange }: QRFormProps) {
  const handleTypeChange = (value: string) => {
    // Reset data when type changes
    const newData: QRData = { type: value as any };
    if (value === "wifi") {
      newData.wifi = { ssid: "", encryption: "WPA", hidden: false };
    } else if (value === "vcard") {
      newData.vcard = { firstName: "", lastName: "" };
    } else if (value === "text") {
      newData.text = "";
    } else if (value === "url") {
      newData.url = "";
    }
    onChange(newData);
  };

  const updateField = (field: string, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const updateNestedField = (parent: "wifi" | "vcard", field: string, value: any) => {
    if (parent === "wifi" && data.wifi) {
      onChange({
        ...data,
        wifi: { ...data.wifi, [field]: value },
      });
    } else if (parent === "vcard" && data.vcard) {
      onChange({
        ...data,
        vcard: { ...data.vcard, [field]: value },
      });
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Content</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="text" value={data.type} onValueChange={handleTypeChange}>
          <TabsList className="grid w-full grid-cols-4 mb-4">
            <TabsTrigger value="text">Text</TabsTrigger>
            <TabsTrigger value="url">URL</TabsTrigger>
            <TabsTrigger value="vcard">vCard</TabsTrigger>
            <TabsTrigger value="wifi">WiFi</TabsTrigger>
          </TabsList>

          <TabsContent value="text" className="space-y-2">
            <Label htmlFor="text">Text Content</Label>
            <Textarea
              id="text"
              placeholder="Enter text here"
              value={data.text || ""}
              onChange={(e) => updateField("text", e.target.value)}
            />
          </TabsContent>

          <TabsContent value="url" className="space-y-2">
            <Label htmlFor="url">URL</Label>
            <Input
              id="url"
              type="url"
              placeholder="https://example.com"
              value={data.url || ""}
              onChange={(e) => updateField("url", e.target.value)}
            />
          </TabsContent>

          <TabsContent value="vcard" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={data.vcard?.firstName || ""}
                  onChange={(e) => updateNestedField("vcard", "firstName", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={data.vcard?.lastName || ""}
                  onChange={(e) => updateNestedField("vcard", "lastName", e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={data.vcard?.email || ""}
                onChange={(e) => updateNestedField("vcard", "email", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                type="tel"
                value={data.vcard?.phone || ""}
                onChange={(e) => updateNestedField("vcard", "phone", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="org">Organization</Label>
                <Input
                  id="org"
                  value={data.vcard?.org || ""}
                  onChange={(e) => updateNestedField("vcard", "org", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={data.vcard?.title || ""}
                  onChange={(e) => updateNestedField("vcard", "title", e.target.value)}
                />
              </div>
            </div>
             <div className="space-y-2">
              <Label htmlFor="vcard-url">Website</Label>
              <Input
                id="vcard-url"
                type="url"
                value={data.vcard?.url || ""}
                onChange={(e) => updateNestedField("vcard", "url", e.target.value)}
              />
            </div>
          </TabsContent>

          <TabsContent value="wifi" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ssid">Network Name (SSID)</Label>
              <Input
                id="ssid"
                value={data.wifi?.ssid || ""}
                onChange={(e) => updateNestedField("wifi", "ssid", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={data.wifi?.password || ""}
                onChange={(e) => updateNestedField("wifi", "password", e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="encryption">Encryption</Label>
                <Select
                  id="encryption"
                  value={data.wifi?.encryption || "WPA"}
                  onChange={(e) => updateNestedField("wifi", "encryption", e.target.value)}
                >
                  <option value="WPA">WPA/WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">None</option>
                </Select>
              </div>
              <div className="flex items-end pb-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="hidden"
                    className="h-4 w-4 rounded border-gray-300 text-slate-900 focus:ring-slate-950"
                    checked={data.wifi?.hidden || false}
                    onChange={(e) => updateNestedField("wifi", "hidden", e.target.checked)}
                  />
                  <Label htmlFor="hidden">Hidden Network</Label>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
