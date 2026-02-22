"use client";

import { useState } from "react";
import { ALL_ICONS } from "@/lib/icons";
import { IconGrid } from "@/components/icon-grid";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select } from "@/components/ui/select";
import { Github } from "lucide-react";

export default function Home() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [size, setSize] = useState(24);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="max-w-[1600px] mx-auto p-6 md:p-8 space-y-8">
       <header className="space-y-6">
         <div className="flex items-center justify-between">
            <div className="space-y-1">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Icon Browser</h1>
                <p className="text-muted-foreground text-lg">
                Search, preview, and download icons from Lucide, Heroicons, and Phosphor.
                </p>
            </div>
            <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="text-muted-foreground hover:text-foreground transition-colors"
            >
                <Github className="h-6 w-6" />
            </a>
         </div>

         <div className="sticky top-4 z-30 bg-card/80 backdrop-blur-md p-6 rounded-xl border shadow-sm space-y-4 md:space-y-0 md:flex md:items-end md:gap-6">
            <div className="flex-1 space-y-2 w-full">
               <label htmlFor="search" className="text-sm font-medium">Search</label>
               <Input
                  id="search"
                  placeholder="Search icons (e.g. 'home', 'arrow', 'user')..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-background"
               />
            </div>

            <div className="w-full md:w-56 space-y-2">
               <label htmlFor="category" className="text-sm font-medium">Library</label>
               <Select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  options={[
                     { label: "All Libraries", value: "all" },
                     { label: "Lucide", value: "lucide" },
                     { label: "Heroicons", value: "heroicons" },
                     { label: "Phosphor", value: "phosphor" },
                  ]}
                  className="bg-background"
               />
            </div>

            <div className="w-full md:w-56 space-y-2">
               <label htmlFor="size" className="text-sm font-medium flex justify-between">
                   <span>Size</span>
                   <span className="text-muted-foreground">{size}px</span>
               </label>
               <div className="pt-2 pb-1">
                  <Slider
                    value={size}
                    onValueChange={setSize}
                    min={12}
                    max={96}
                    step={4}
                  />
               </div>
            </div>
         </div>
       </header>

       <IconGrid
          icons={ALL_ICONS}
          search={search}
          category={category}
          size={size}
       />
      </div>
    </main>
  );
}
