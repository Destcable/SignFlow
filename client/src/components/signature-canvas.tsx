import { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

interface SignatureCanvasProps {
  onSignatureUpdate: (dataUrl: string | null) => void;
}

export default function SignatureCanvas({ onSignatureUpdate }: SignatureCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(2);
  const [lastPoint, setLastPoint] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = 600;
    canvas.height = 200;

    // Set initial context properties
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;

    // Clear canvas to white background
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
  }, [brushColor, brushSize]);

  const getCanvasPoint = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ('touches' in e) {
      const touch = e.touches[0] || e.changedTouches[0];
      return {
        x: (touch.clientX - rect.left) * scaleX,
        y: (touch.clientY - rect.top) * scaleY,
      };
    } else {
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY,
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDrawing(true);
    const point = getCanvasPoint(e);
    setLastPoint(point);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!isDrawing || !lastPoint) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const currentPoint = getCanvasPoint(e);

    ctx.beginPath();
    ctx.moveTo(lastPoint.x, lastPoint.y);
    ctx.lineTo(currentPoint.x, currentPoint.y);
    ctx.stroke();

    setLastPoint(currentPoint);

    // Update parent with canvas data
    const dataUrl = canvas.toDataURL('image/png');
    onSignatureUpdate(dataUrl);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    setLastPoint(null);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    onSignatureUpdate(null);
  };

  return (
    <div className="space-y-4">
      {/* Canvas Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Цвет:</label>
            <div className="flex space-x-2">
              <button
                className={`w-6 h-6 bg-black rounded border-2 ${brushColor === '#000000' ? 'border-gray-800' : 'border-transparent hover:border-gray-400'}`}
                onClick={() => setBrushColor('#000000')}
                data-testid="color-black"
              />
              <button
                className={`w-6 h-6 bg-blue-600 rounded border-2 ${brushColor === '#2563eb' ? 'border-blue-800' : 'border-transparent hover:border-gray-400'}`}
                onClick={() => setBrushColor('#2563eb')}
                data-testid="color-blue"
              />
              <button
                className={`w-6 h-6 bg-red-600 rounded border-2 ${brushColor === '#dc2626' ? 'border-red-800' : 'border-transparent hover:border-gray-400'}`}
                onClick={() => setBrushColor('#dc2626')}
                data-testid="color-red"
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Толщина:</label>
            <Slider
              value={[brushSize]}
              onValueChange={(value) => setBrushSize(value[0])}
              max={10}
              min={1}
              step={1}
              className="w-20"
              data-testid="slider-brush-size"
            />
            <span className="text-sm text-gray-600 w-8">{brushSize}px</span>
          </div>
        </div>
        
        <Button 
          variant="outline" 
          onClick={clearCanvas}
          data-testid="button-clear-canvas"
        >
          <i className="fas fa-eraser mr-2"></i>
          Очистить
        </Button>
      </div>

      {/* Drawing Canvas */}
      <div className="border-2 border-gray-300 rounded-lg">
        <canvas
          ref={canvasRef}
          className="w-full cursor-crosshair bg-white rounded-lg"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          data-testid="canvas-signature"
        />
      </div>
      
      {/* Canvas Instructions */}
      <p className="text-sm text-gray-500 text-center">
        <i className="fas fa-info-circle mr-1"></i>
        Нарисуйте вашу подпись в области выше, используя мышь или сенсорный экран
      </p>
    </div>
  );
}
