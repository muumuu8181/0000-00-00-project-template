import MindMap from '@/components/MindMap';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center p-8 bg-gray-50">
      <div className="w-full max-w-7xl flex flex-col h-[90vh]">
        <header className="mb-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">Mind Map Creator</h1>
          <p className="text-sm text-gray-500">
            Add nodes, connect them, and export your ideas.
          </p>
        </header>

        <div className="flex-grow border-2 border-gray-200 rounded-xl overflow-hidden shadow-sm bg-white relative">
          <MindMap />
        </div>
      </div>
    </main>
  );
}
