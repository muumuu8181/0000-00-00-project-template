import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/Card";
import { Textarea } from "@/components/ui/Textarea";
import { Label } from "@/components/ui/Label";
import { generateQRCode } from "@/lib/qr";
import { QRSettings } from "@/types";
import JSZip from "jszip";
import { saveAs } from "file-saver";

interface BatchGeneratorProps {
  settings: QRSettings;
}

export function BatchGenerator({ settings }: BatchGeneratorProps) {
  const [csvContent, setCsvContent] = React.useState("");
  const [generating, setGenerating] = React.useState(false);

  const handleGenerate = async () => {
    if (!csvContent.trim()) return;

    setGenerating(true);
    try {
      const lines = csvContent.split("\n").filter(line => line.trim() !== "");
      const zip = new JSZip();

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        // Simple CSV parsing: assume one column or first column is data, second is filename (optional)
        const parts = line.split(",");
        const data = parts[0].trim();
        const filename = parts[1] ? parts[1].trim() : `qrcode-${i + 1}`;

        if (data) {
          const dataUrl = await generateQRCode(data, settings);
          // Remove data:image/png;base64, prefix
          const base64Data = dataUrl.replace(/^data:image\/png;base64,/, "");
          zip.file(`${filename}.png`, base64Data, { base64: true });
        }
      }

      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, "qrcodes.zip");
    } catch (err) {
      console.error(err);
      alert("Failed to generate batch QR codes");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Batch Generation</CardTitle>
        <CardDescription>Enter CSV data (one per line). Format: data, filename (optional)</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="csv">CSV Data</Label>
          <Textarea
            id="csv"
            placeholder="https://example.com, example-site&#10;Hello World, hello"
            value={csvContent}
            onChange={(e) => setCsvContent(e.target.value)}
            className="min-h-[200px]"
          />
        </div>
        <Button onClick={handleGenerate} disabled={generating || !csvContent.trim()}>
          {generating ? "Generating..." : "Generate & Download ZIP"}
        </Button>
      </CardContent>
    </Card>
  );
}
