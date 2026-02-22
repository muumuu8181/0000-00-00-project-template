import { Generator } from "@/components/Generator";
import { Validator } from "@/components/Validator";
import { Header } from "@/components/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 container mx-auto p-4 md:p-8">
        <div className="mx-auto max-w-4xl">
            <Tabs defaultValue="generate" className="w-full space-y-6">
                <div className="flex justify-center">
                    <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
                        <TabsTrigger value="generate">Generate</TabsTrigger>
                        <TabsTrigger value="validate">Validate & Inspect</TabsTrigger>
                    </TabsList>
                </div>
                <TabsContent value="generate" className="outline-none">
                    <Generator />
                </TabsContent>
                <TabsContent value="validate" className="outline-none">
                    <Validator />
                </TabsContent>
            </Tabs>
        </div>
      </main>
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
         <p>Local UUID Generator. No data leaves your browser.</p>
      </footer>
    </div>
  );
}
