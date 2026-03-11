import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { Download, Loader2 } from "lucide-react";

interface QRCodeDisplayProps {
  dataUrl: string | null;
  loading: boolean;
  onDownload: (format: "png" | "svg") => void;
  rawText: string;
}

export function QRCodeDisplay({ dataUrl, loading, onDownload, rawText }: QRCodeDisplayProps) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>QR Code Preview</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center min-h-[300px]">
        {loading ? (
          <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
        ) : dataUrl ? (
          <img src={dataUrl} alt="QR Code" className="border rounded-md shadow-sm max-w-full" />
        ) : (
          <div className="text-center text-gray-500">
            Enter content to generate a QR code
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between gap-2">
        <Button
          variant="outline"
          onClick={() => onDownload("png")}
          disabled={!dataUrl || loading}
          className="w-full"
        >
          <Download className="mr-2 h-4 w-4" /> PNG
        </Button>
        <Button
          variant="outline"
          onClick={() => onDownload("svg")}
          disabled={!dataUrl || loading}
           className="w-full"
        >
          <Download className="mr-2 h-4 w-4" /> SVG
        </Button>
      </CardFooter>
    </Card>
  );
}
