"use client";

import { useState, useMemo, useEffect } from "react";
import { IconData } from "@/lib/icons";
import { IconCard } from "./icon-card";
import { Button } from "./ui/button";

interface IconGridProps {
  icons: IconData[];
  search: string;
  category: string;
  size: number;
}

export function IconGrid({ icons, search, category, size }: IconGridProps) {
  const [limit, setLimit] = useState(60);

  // Reset limit when filters change
  useEffect(() => {
    setLimit(60);
  }, [search, category]);

  const filteredIcons = useMemo(() => {
    return icons.filter((icon) => {
       const matchesSearch = icon.name.toLowerCase().includes(search.toLowerCase());
       const matchesCategory = category === "all" || icon.library === category;
       return matchesSearch && matchesCategory;
    });
  }, [icons, search, category]);

  const visibleIcons = filteredIcons.slice(0, limit);

  return (
    <div className="space-y-8">
       <div className="text-sm text-muted-foreground">
          Found {filteredIcons.length} icons
       </div>

       <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {visibleIcons.map((icon) => (
             <IconCard key={icon.id} icon={icon} size={size} />
          ))}
       </div>

       {visibleIcons.length < filteredIcons.length && (
          <div className="flex justify-center pt-4">
             <Button onClick={() => setLimit(l => l + 60)} variant="outline" size="lg">
                Load More
             </Button>
          </div>
       )}

       {filteredIcons.length === 0 && (
         <div className="text-center py-20 text-muted-foreground">
           No icons found matching &quot;{search}&quot; in {category === 'all' ? 'all libraries' : category}.
         </div>
       )}
    </div>
  );
}
