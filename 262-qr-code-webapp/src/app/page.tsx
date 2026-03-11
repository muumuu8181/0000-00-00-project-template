"use client";

import { useState, useEffect } from "react";
import { QRCodeDisplay } from "@/components/qr/QRCodeDisplay";
import { QRForm } from "@/components/qr/QRForm";
import { QRSettingsForm } from "@/components/qr/QRSettings";
import { BatchGenerator } from "@/components/qr/BatchGenerator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { generateQRCode, generateQRCodeSVG, getRawTextFromData } from "@/lib/qr";
import { QRData, QRSettings } from "@/types";

export default function Home() {
  const [data, setData] = useState<QRData>({
    type: "text",
    text: "Hello World",
  });

  const [settings, setSettings] = useState<QRSettings>({
    size: 300,
    margin: 4,
    bgColor: "#ffffff",
    fgColor: "#000000",
    errorLevel: "M",
  });

  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const generate = async () => {
      setLoading(true);
      try {
        const rawText = getRawTextFromData(data);

        if (rawText) {
          const url = await generateQRCode(rawText, settings);
          setQrUrl(url);
        } else {
            setQrUrl(null);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    const timeout = setTimeout(generate, 300); // Debounce
    return () => clearTimeout(timeout);
  }, [data, settings]);

  const handleDownload = async (format: "png" | "svg") => {
    if (!qrUrl && format === "png") return;

    let downloadUrl = qrUrl;
    const rawText = getRawTextFromData(data);

    if (!rawText) return;

    if (format === "svg") {
      const svgString = await generateQRCodeSVG(rawText, settings);
      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      downloadUrl = URL.createObjectURL(blob);
    }

    if (downloadUrl) {
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `qrcode.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      if (format === "svg") {
        URL.revokeObjectURL(downloadUrl);
      }
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold text-slate-900">QR Code Generator</h1>

        <Tabs defaultValue="single">
          <TabsList className="mb-4">
            <TabsTrigger value="single">Single Generator</TabsTrigger>
            <TabsTrigger value="batch">Batch Generator</TabsTrigger>
          </TabsList>

          <TabsContent value="single">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              <div className="md:col-span-4 space-y-8">
                <QRForm data={data} onChange={setData} />
                <QRSettingsForm settings={settings} onChange={setSettings} />
              </div>
              <div className="md:col-span-8">
                 <div className="sticky top-8">
                    <QRCodeDisplay
                        dataUrl={qrUrl}
                        loading={loading}
                        onDownload={handleDownload}
                        rawText={JSON.stringify(data)}
                    />
                 </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="batch">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                 <div className="md:col-span-4 space-y-8">
                     <QRSettingsForm settings={settings} onChange={setSettings} />
                 </div>
                 <div className="md:col-span-8">
                    <BatchGenerator settings={settings} />
                 </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
