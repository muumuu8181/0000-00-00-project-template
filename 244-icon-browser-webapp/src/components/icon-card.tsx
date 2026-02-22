"use client";

import * as React from "react";
import { IconData } from "@/lib/icons";
import { Button } from "./ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { cn } from "@/lib/utils";
import { Download, Copy, Code, FileCode } from "lucide-react";

interface IconCardProps {
  icon: IconData;
  size: number;
}

export function IconCard({ icon, size }: IconCardProps) {
  const [copied, setCopied] = React.useState<string | null>(null);
  const IconComponent = icon.component;
  const containerRef = React.useRef<HTMLDivElement>(null);

  const handleCopy = async (text: string, type: string) => {
    if (text) {
      await navigator.clipboard.writeText(text);
      setCopied(type);
      setTimeout(() => setCopied(null), 2000);
    }
  };

  const getSvgString = () => {
    return containerRef.current?.querySelector('svg')?.outerHTML || '';
  };

  const copySvg = async () => {
    const svg = getSvgString();
    if (svg) {
      await handleCopy(svg, "svg");
    }
  };

  const downloadSvg = () => {
    const svg = getSvgString();
    if (svg) {
      const blob = new Blob([svg], { type: "image/svg+xml" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${icon.name}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <Card className="flex flex-col items-center justify-between overflow-hidden h-full group">
      <div
        ref={containerRef}
        className="flex-1 flex items-center justify-center p-6 w-full bg-slate-50 dark:bg-slate-900/50 min-h-[120px]"
      >
        <IconComponent
           width={size}
           height={size}
           size={size} // Some libs use size, some ignore it but accept width/height via spread props usually
           className={cn("text-foreground transition-all duration-300")}
        />
      </div>

      <div className="w-full border-t bg-card p-3 space-y-3">
        <div className="flex items-center justify-between">
            <span className="text-sm font-medium truncate max-w-[140px] text-foreground" title={icon.originalName}>
                {icon.originalName}
            </span>
            <span className="text-[10px] uppercase text-muted-foreground border px-1.5 py-0.5 rounded bg-muted/50">
                {icon.library}
            </span>
        </div>

        <div className="grid grid-cols-4 gap-1">
            <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                title="Copy JSX"
                onClick={() => handleCopy(`<${icon.originalName} />`, "jsx")}
            >
                {copied === "jsx" ? <span className="text-[10px] font-bold">✓</span> : <Code className="h-4 w-4" />}
            </Button>
            <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                title="Copy SVG Code"
                onClick={copySvg}
            >
                {copied === "svg" ? <span className="text-[10px] font-bold">✓</span> : <FileCode className="h-4 w-4" />}
            </Button>
            <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                title="Copy Name"
                onClick={() => handleCopy(icon.originalName, "name")}
            >
                {copied === "name" ? <span className="text-[10px] font-bold">✓</span> : <Copy className="h-4 w-4" />}
            </Button>
             <Button
                variant="secondary"
                size="icon"
                className="h-8 w-8"
                title="Download SVG"
                onClick={downloadSvg}
            >
                <Download className="h-4 w-4" />
            </Button>
        </div>
      </div>
    </Card>
  );
}
