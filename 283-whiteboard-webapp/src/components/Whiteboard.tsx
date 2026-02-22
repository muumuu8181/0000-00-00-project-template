"use client";

import dynamic from "next/dynamic";

const WhiteboardCanvas = dynamic(() => import("./WhiteboardCanvas"), {
  ssr: false,
  loading: () => <div className="w-full h-screen bg-white flex items-center justify-center">Loading Whiteboard...</div>
});

export default function Whiteboard() {
  return <WhiteboardCanvas />;
}
