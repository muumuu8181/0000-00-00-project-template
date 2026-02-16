import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import * as fabric from 'fabric';
import { Tool } from './Toolbar';

interface WhiteboardProps {
  currentTool: Tool;
}

export interface WhiteboardHandle {
  exportImage: () => void;
}

const Whiteboard = forwardRef<WhiteboardHandle, WhiteboardProps>(({ currentTool }, ref) => {
  const canvasEl = useRef<HTMLCanvasElement>(null);
  const fabricCanvas = useRef<fabric.Canvas | null>(null);
  const socket = useRef<WebSocket | null>(null);
  const isRemoteUpdate = useRef(false);
  const currentToolRef = useRef(currentTool);

  // Update ref when prop changes
  useEffect(() => {
    currentToolRef.current = currentTool;
    const canvas = fabricCanvas.current;
    if (canvas) {
        canvas.isDrawingMode = currentTool === 'pencil';
        canvas.selection = currentTool === 'selection';
        canvas.defaultCursor = currentTool === 'selection' ? 'default' : 'crosshair';
        canvas.requestRenderAll();
    }
  }, [currentTool]);

  useImperativeHandle(ref, () => ({
    exportImage: () => {
      if (fabricCanvas.current) {
        const dataURL = fabricCanvas.current.toDataURL({
          format: 'png',
          quality: 1,
          multiplier: 2
        });
        const link = document.createElement('a');
        link.download = 'whiteboard.png';
        link.href = dataURL;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    }
  }));

  // Initialize Canvas
  useEffect(() => {
    if (!canvasEl.current) return;

    const canvas = new fabric.Canvas(canvasEl.current, {
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#ffffff',
      isDrawingMode: false,
    });

    fabricCanvas.current = canvas;

    // Resize handler
    const handleResize = () => {
      canvas.setDimensions({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };
    window.addEventListener('resize', handleResize);

    // WebSocket
    const ws = new WebSocket('ws://localhost:8080');
    socket.current = ws;

    ws.onopen = () => {
      console.log('Connected to WebSocket');
    };

    ws.onmessage = (event) => {
      const handleData = (text: string) => {
         try {
            const message = JSON.parse(text);
            if (message.type === 'canvas-update') {
                isRemoteUpdate.current = true;
                canvas.loadFromJSON(message.data).then(() => {
                    canvas.requestRenderAll();
                    isRemoteUpdate.current = false;
                });
            }
        } catch (e) {
            console.error('Failed to parse WS message', e);
        }
      };

      if (event.data instanceof Blob) {
         event.data.text().then(handleData);
      } else {
         handleData(event.data as string);
      }
    };

    // Event listeners for Sync
    const broadcastUpdate = () => {
        if (isRemoteUpdate.current) return;
        if (ws.readyState === WebSocket.OPEN) {
            const json = canvas.toJSON();
            ws.send(JSON.stringify({ type: 'canvas-update', data: json }));
        }
    };

    canvas.on('object:added', broadcastUpdate);
    canvas.on('object:modified', broadcastUpdate);
    canvas.on('object:removed', broadcastUpdate);

    // Infinite Canvas (Zoom)
    canvas.on('mouse:wheel', (opt) => {
      const delta = opt.e.deltaY;
      let zoom = canvas.getZoom();
      zoom *= 0.999 ** delta;
      if (zoom > 20) zoom = 20;
      if (zoom < 0.01) zoom = 0.01;
      canvas.zoomToPoint({ x: opt.e.offsetX, y: opt.e.offsetY }, zoom);
      opt.e.preventDefault();
      opt.e.stopPropagation();
    });

    // Panning (Alt + Drag or Middle Click)
    let isDragging = false;
    let lastPosX = 0;
    let lastPosY = 0;

    canvas.on('mouse:down', (opt) => {
      const evt = opt.e;
      // Alt key or Middle button (button 1) for panning
      if (evt.altKey || evt.button === 1) {
        isDragging = true;
        canvas.selection = false;
        lastPosX = evt.clientX;
        lastPosY = evt.clientY;
        canvas.defaultCursor = 'grabbing';
        return; // Don't process other tools if panning
      }

      // Tool Logic
      const tool = currentToolRef.current;
      if (tool === 'selection' || tool === 'pencil') return;

      // Shape creation
      if (opt.target) return; // Don't create on top of existing object

      // Use scenePoint if available (Fabric v6), fallback to getPointer
      const pointer = opt.scenePoint || canvas.getPointer(opt.e);

      let shape: fabric.Object | null = null;

      if (tool === 'rect') {
          shape = new fabric.Rect({
              left: pointer.x,
              top: pointer.y,
              width: 100,
              height: 100,
              fill: 'transparent',
              stroke: 'blue',
              strokeWidth: 2
          });
      } else if (tool === 'circle') {
          shape = new fabric.Circle({
              left: pointer.x,
              top: pointer.y,
              radius: 50,
              fill: 'transparent',
              stroke: 'red',
              strokeWidth: 2
          });
      } else if (tool === 'triangle') {
          shape = new fabric.Triangle({
              left: pointer.x,
              top: pointer.y,
              width: 100,
              height: 100,
              fill: 'transparent',
              stroke: 'green',
              strokeWidth: 2
          });
      } else if (tool === 'text') {
          shape = new fabric.IText('Type here', {
              left: pointer.x,
              top: pointer.y,
              fontFamily: 'Arial',
              fill: 'black',
              fontSize: 20
          });
      }

      if (shape) {
          canvas.add(shape);
          canvas.setActiveObject(shape);
          canvas.requestRenderAll();
      }
    });

    canvas.on('mouse:move', (opt) => {
      if (isDragging) {
        const e = opt.e;
        const vpt = canvas.viewportTransform;
        if (vpt) {
            vpt[4] += e.clientX - lastPosX;
            vpt[5] += e.clientY - lastPosY;
            canvas.requestRenderAll();
            lastPosX = e.clientX;
            lastPosY = e.clientY;
        }
      }
    });

    canvas.on('mouse:up', () => {
      if (isDragging) {
        canvas.setViewportTransform(canvas.viewportTransform || [1, 0, 0, 1, 0, 0]);
        isDragging = false;
        canvas.selection = true; // Restore selection
        canvas.defaultCursor = 'default';
        // Note: Resetting selection might conflict with tool logic, handled by tool effect
        if (currentToolRef.current !== 'selection') {
            canvas.selection = false;
            canvas.defaultCursor = 'crosshair';
        }
      }
    });

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.dispose();
      ws.close();
    };
  }, []);

  return (
    <div className="whiteboard-container">
      <canvas ref={canvasEl} />
      <div style={{ position: 'absolute', bottom: 10, left: 10, background: 'rgba(255,255,255,0.8)', padding: 5, borderRadius: 4, fontSize: 12 }}>
         Tips: Alt+Drag to Pan, Scroll to Zoom
      </div>
    </div>
  );
});

export default Whiteboard;
