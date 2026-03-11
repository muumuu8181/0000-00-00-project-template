"use client";

import { useState, useEffect, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Share2 } from "lucide-react";

export function RegexTester() {
  const [pattern, setPattern] = useState("");
  const [flags, setFlags] = useState("gm");
  const [testString, setTestString] = useState("");
  const [copied, setCopied] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const p = params.get("pattern");
      const f = params.get("flags");
      const t = params.get("text");
      if (p !== null) setPattern(p);
      if (f !== null) setFlags(f);
      if (t !== null) setTestString(t);
    }
  }, []);

  useEffect(() => {
    if (!isClient) return;
    const params = new URLSearchParams();
    if (pattern) params.set("pattern", pattern);
    if (flags) params.set("flags", flags);
    if (testString) params.set("text", testString);
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, "", newUrl);
  }, [pattern, flags, testString, isClient]);

  const { matches, error, explanation } = useMemo(() => {
    try {
      if (!pattern) return { matches: [], error: null, explanation: null };
      const regex = new RegExp(pattern, flags);
      const matches = [];

      if (flags.includes("g")) {
         matches.push(...testString.matchAll(regex));
      } else {
         const m = testString.match(regex);
         if (m) matches.push(m);
      }

      const explanation = {
        flags: flags.split("").map(f => {
            switch(f) {
                case "g": return "Global search";
                case "i": return "Case-insensitive";
                case "m": return "Multi-line";
                case "s": return "Dot matches newline";
                case "u": return "Unicode";
                case "y": return "Sticky";
                case "d": return "Indices";
                default: return `Unknown flag '${f}'`;
            }
        })
      };

      return { matches, error: null, explanation };
    } catch (e) {
      return { matches: [], error: (e as Error).message, explanation: null };
    }
  }, [pattern, flags, testString]);

  const handleShare = () => {
     const url = window.location.href;
     navigator.clipboard.writeText(url);
     setCopied(true);
     setTimeout(() => setCopied(false), 2000);
  }

  const renderHighlights = () => {
    if (!pattern || error || matches.length === 0) return testString;

    let lastIndex = 0;
    const parts = [];

    // Sort matches by index
    const sortedMatches = [...matches].sort((a, b) => (a.index || 0) - (b.index || 0));

    sortedMatches.forEach((match, i) => {
        const index = match.index!;
        if (index > lastIndex) {
            parts.push(<span key={`text-${i}`}>{testString.slice(lastIndex, index)}</span>);
        }
        const matchText = match[0];
        parts.push(
            <mark key={`match-${i}`} className="bg-yellow-200 text-black rounded-sm px-0.5">
                {matchText || <span className="w-1 inline-block bg-yellow-400 align-middle h-4" title="Empty match"></span>}
            </mark>
        );
        lastIndex = index + matchText.length;
    });

    if (lastIndex < testString.length) {
        parts.push(<span key="text-end">{testString.slice(lastIndex)}</span>);
    }
    return parts;
  }

  // Prevent hydration mismatch for URL params
  if (!isClient) return <div className="p-4">Loading...</div>;

  return (
    <div className="space-y-6">
       <Card>
         <CardHeader>
           <div className="flex justify-between items-center">
             <CardTitle>Pattern & Text</CardTitle>
             <Button
                onClick={handleShare}
                className="bg-secondary text-secondary-foreground hover:bg-secondary/80"
             >
                <Share2 className="w-4 h-4 mr-2"/> {copied ? "Copied!" : "Share URL"}
             </Button>
           </div>
         </CardHeader>
         <CardContent className="space-y-4">
            <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2 items-start md:items-center">
                <div className="flex-grow flex items-center w-full">
                    <span className="text-gray-500 text-lg mr-2">/</span>
                    <Input
                        value={pattern}
                        onChange={(e) => setPattern(e.target.value)}
                        placeholder="regex..."
                        className="font-mono"
                        aria-label="Regex Pattern"
                    />
                    <span className="text-gray-500 text-lg ml-2">/</span>
                </div>
                <Input
                    value={flags}
                    onChange={(e) => setFlags(e.target.value)}
                    placeholder="flags"
                    className="w-full md:w-24 font-mono"
                    aria-label="Regex Flags"
                />
            </div>
            {error && <div className="text-red-500 text-sm font-medium">{error}</div>}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="flex flex-col h-full">
                    <label className="text-sm font-medium mb-1 block">Test String</label>
                    <Textarea
                        value={testString}
                        onChange={(e) => setTestString(e.target.value)}
                        className="font-mono flex-grow min-h-[16rem]"
                        placeholder="Enter text to test..."
                        aria-label="Test String"
                    />
                 </div>
                 <div className="flex flex-col h-full">
                     <label className="text-sm font-medium mb-1 block">Match Result</label>
                     <div
                        className="font-mono flex-grow min-h-[16rem] p-3 border rounded-md bg-muted overflow-auto whitespace-pre-wrap break-words"
                        aria-label="Match Result"
                        data-testid="match-result"
                     >
                        {renderHighlights()}
                     </div>
                 </div>
            </div>
         </CardContent>
       </Card>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <Card>
               <CardHeader><CardTitle>Explanation</CardTitle></CardHeader>
               <CardContent>
                   {explanation ? (
                       <ul className="list-disc list-inside text-sm">
                           {explanation.flags.length > 0 ? explanation.flags.map((f, i) => <li key={i}>{f}</li>) : <li>No flags set</li>}
                       </ul>
                   ) : <p className="text-muted-foreground text-sm">Enter a valid pattern to see explanation.</p>}
               </CardContent>
           </Card>

           <Card>
               <CardHeader>
                   <CardTitle>Match Info</CardTitle>
                   <CardDescription>{matches.length} matches found</CardDescription>
               </CardHeader>
               <CardContent>
                   {matches.length > 0 ? (
                       <div className="space-y-2 max-h-64 overflow-auto">
                           {Array.from(matches).map((m, i) => (
                               <div key={i} className="p-2 border rounded-md text-sm font-mono bg-card" data-testid="match-item">
                                   <div className="font-bold border-b pb-1 mb-1">Match {i + 1}: &quot;{m[0]}&quot;</div>
                                   <div className="text-xs text-muted-foreground mb-1">
                                       Index: {m.index}, Length: {m[0].length}, Groups: {m.length - 1}
                                   </div>
                                   {m.length > 1 && (
                                       <ul className="list-decimal list-inside bg-muted/50 p-1 rounded">
                                           {Array.from(m).slice(1).map((g, gi) => (
                                               <li key={gi} className="truncate">Group {gi + 1}: &quot;{g}&quot;</li>
                                           ))}
                                       </ul>
                                   )}
                               </div>
                           ))}
                       </div>
                   ) : <p className="text-muted-foreground text-sm">No matches found.</p>}
               </CardContent>
           </Card>
       </div>
    </div>
  );
}
