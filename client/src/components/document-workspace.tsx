import { useState, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Document, Signature, PlacedSignature, PlacedStamp } from "@shared/schema";

interface DocumentWorkspaceProps {
  currentDocument: Document | null;
  selectedSignature: Signature | null;
  selectedStamp: string | null;
  onDocumentUpload: (document: Document) => void;
  onPlaceSignature: (signature: PlacedSignature) => void;
  onPlaceStamp: (stamp: PlacedStamp) => void;
}

export default function DocumentWorkspace({
  currentDocument,
  selectedSignature,
  selectedStamp,
  onDocumentUpload,
  onPlaceSignature,
  onPlaceStamp
}: DocumentWorkspaceProps) {
  const [zoom, setZoom] = useState(100);
  const [tool, setTool] = useState<'select' | 'move'>('select');
  const [dragging, setDragging] = useState<{ type: 'signature' | 'stamp', index: number } | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get all signatures for display
  const { data: allSignatures = [] } = useQuery<Signature[]>({
    queryKey: ['/api/signatures'],
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', file.name);
      
      const response = await apiRequest('POST', '/api/documents', formData);
      return response.json();
    },
    onSuccess: (document: Document) => {
      queryClient.invalidateQueries({ queryKey: ['/api/documents'] });
      onDocumentUpload(document);
      toast({
        title: "Документ загружен",
        description: "Документ успешно загружен и готов для подписания",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка загрузки",
        description: "Не удалось загрузить документ. Попробуйте еще раз.",
        variant: "destructive",
      });
    }
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
        uploadMutation.mutate(file);
      } else {
        toast({
          title: "Неподдерживаемый формат",
          description: "Поддерживаются только PDF файлы и изображения",
          variant: "destructive",
        });
      }
    }
  };

  const handleDocumentClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!currentDocument) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (selectedSignature) {
      const placedSignature: PlacedSignature = {
        signatureId: selectedSignature.id,
        x: x,
        y: y,
        width: 150,
        height: 50
      };
      onPlaceSignature(placedSignature);
    } else if (selectedStamp) {
      const placedStamp: PlacedStamp = {
        type: selectedStamp as 'date' | 'approved' | 'pending' | 'rejected',
        x: x,
        y: y,
        width: 80,
        height: 30,
        text: selectedStamp === 'date' ? new Date().toLocaleDateString('ru-RU') : selectedStamp
      };
      onPlaceStamp(placedStamp);
    }
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 50));
  };

  const handleElementMouseDown = useCallback((event: React.MouseEvent, type: 'signature' | 'stamp', index: number) => {
    if (tool !== 'move') return;
    
    event.preventDefault();
    event.stopPropagation();
    
    const rect = event.currentTarget.getBoundingClientRect();
    const parentRect = event.currentTarget.parentElement?.getBoundingClientRect();
    if (!parentRect) return;

    setDragging({ type, index });
    setDragOffset({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    });
  }, [tool]);

  const handleMouseMove = useCallback((event: React.MouseEvent) => {
    if (!dragging || !currentDocument) return;
    
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left - dragOffset.x;
    const y = event.clientY - rect.top - dragOffset.y;

    if (dragging.type === 'signature') {
      const signatures = [...(currentDocument.signatures as PlacedSignature[])];
      if (signatures[dragging.index]) {
        signatures[dragging.index] = { ...signatures[dragging.index], x: Math.max(0, x), y: Math.max(0, y) };
        onPlaceSignature(signatures[dragging.index]);
      }
    } else {
      const stamps = [...(currentDocument.stamps as PlacedStamp[])];
      if (stamps[dragging.index]) {
        stamps[dragging.index] = { ...stamps[dragging.index], x: Math.max(0, x), y: Math.max(0, y) };
        onPlaceStamp(stamps[dragging.index]);
      }
    }
  }, [dragging, currentDocument, dragOffset, onPlaceSignature, onPlaceStamp]);

  const handleMouseUp = useCallback(() => {
    setDragging(null);
    setDragOffset({ x: 0, y: 0 });
  }, []);

  const handleElementDoubleClick = useCallback((type: 'signature' | 'stamp', index: number) => {
    if (!currentDocument) return;
    
    if (type === 'signature') {
      const signatures = [...(currentDocument.signatures as PlacedSignature[])];
      signatures.splice(index, 1);
      onPlaceSignature(signatures[0] || { signatureId: '', x: 0, y: 0, width: 0, height: 0 });
      
      setCurrentDocument({
        ...currentDocument,
        signatures: signatures
      });
    } else {
      const stamps = [...(currentDocument.stamps as PlacedStamp[])];
      stamps.splice(index, 1);
      onPlaceStamp(stamps[0] || { type: 'date', x: 0, y: 0, width: 0, height: 0 });
      
      setCurrentDocument({
        ...currentDocument,
        stamps: stamps
      });
    }
    
    toast({
      title: "Элемент удален",
      description: `${type === 'signature' ? 'Подпись' : 'Штамп'} удален с документа`,
    });
  }, [currentDocument, onPlaceSignature, onPlaceStamp, toast]);

  const getStampStyle = (stampType: string) => {
    const styles = {
      date: 'bg-indigo-100 border-indigo-300 text-indigo-800',
      approved: 'bg-green-100 border-green-300 text-green-800',
      pending: 'bg-orange-100 border-orange-300 text-orange-800',
      rejected: 'bg-red-100 border-red-300 text-red-800'
    };
    return styles[stampType as keyof typeof styles] || styles.date;
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
            <button
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors duration-200 ${
                tool === 'select' 
                  ? 'text-white bg-primary' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              onClick={() => setTool('select')}
              data-testid="tool-select"
              title="Режим размещения подписей и штампов"
            >
              <i className="fas fa-mouse-pointer mr-1"></i>
              Выбрать
            </button>
            <button
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors duration-200 ${
                tool === 'move' 
                  ? 'text-white bg-primary' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              onClick={() => setTool('move')}
              data-testid="tool-move"
              title="Режим перемещения элементов"
            >
              <i className="fas fa-hand-paper mr-1"></i>
              Переместить
            </button>
          </div>
          
          {tool === 'select' && (selectedSignature || selectedStamp) && (
            <div className="text-sm text-gray-600 bg-blue-50 px-3 py-1 rounded-md">
              <i className="fas fa-info-circle mr-1"></i>
              Кликните на документе для размещения {selectedSignature ? 'подписи' : 'штампа'}
            </div>
          )}
          
          {tool === 'move' && (
            <div className="text-sm text-gray-600 bg-orange-50 px-3 py-1 rounded-md">
              <i className="fas fa-info-circle mr-1"></i>
              Перетаскивайте элементы, двойной клик для удаления
            </div>
          )}
          
          <div className="h-6 w-px bg-gray-300"></div>
          
          <div className="flex items-center space-x-2">
            <button 
              className="p-2 text-gray-600 hover:text-primary hover:bg-indigo-50 rounded-md transition-all duration-200"
              title="Отменить"
              data-testid="button-undo"
            >
              <i className="fas fa-undo"></i>
            </button>
            <button 
              className="p-2 text-gray-600 hover:text-primary hover:bg-indigo-50 rounded-md transition-all duration-200"
              title="Повторить"
              data-testid="button-redo"
            >
              <i className="fas fa-redo"></i>
            </button>
          </div>
          
          <div className="h-6 w-px bg-gray-300"></div>
          
          <div className="flex items-center space-x-2">
            <button 
              className="p-2 text-gray-600 hover:text-primary hover:bg-indigo-50 rounded-md transition-all duration-200"
              onClick={handleZoomOut}
              title="Уменьшить"
              data-testid="button-zoom-out"
            >
              <i className="fas fa-search-minus"></i>
            </button>
            <span className="text-sm text-gray-600 font-medium w-12 text-center" data-testid="text-zoom-level">
              {zoom}%
            </span>
            <button 
              className="p-2 text-gray-600 hover:text-primary hover:bg-indigo-50 rounded-md transition-all duration-200"
              onClick={handleZoomIn}
              title="Увеличить"
              data-testid="button-zoom-in"
            >
              <i className="fas fa-search-plus"></i>
            </button>
          </div>
        </div>
        
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,image/*"
          onChange={handleFileUpload}
          className="hidden"
          data-testid="input-file-upload-workspace"
        />
        <Button 
          variant="outline" 
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadMutation.isPending}
          data-testid="button-upload-document-workspace"
        >
          {uploadMutation.isPending ? (
            <>
              <i className="fas fa-spinner fa-spin mr-2"></i>
              Загрузка...
            </>
          ) : (
            <>
              <i className="fas fa-upload mr-2"></i>
              Загрузить документ
            </>
          )}
        </Button>
      </div>

      {/* Document Workspace */}
      <div className="flex-1 bg-gray-100 p-8 overflow-auto">
        {currentDocument ? (
          <div className="max-w-4xl mx-auto">
            <div 
              className={`bg-white rounded-lg shadow-lg relative ${tool === 'select' ? 'cursor-crosshair' : 'cursor-default'}`}
              style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}
              onClick={handleDocumentClick}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              data-testid="document-canvas"
            >
              {/* Document Image */}
              <img 
                src={currentDocument.dataUrl} 
                alt={currentDocument.name}
                className="w-full h-auto rounded-lg"
              />
              
              {/* Placed Signatures */}
              {(currentDocument.signatures as PlacedSignature[])?.map((placedSig, index) => {
                const signatureData = allSignatures.find(sig => sig.id === placedSig.signatureId);
                return (
                  <div
                    key={`signature-${index}`}
                    className={`absolute border-2 border-indigo-300 bg-white rounded overflow-hidden ${
                      tool === 'move' ? 'cursor-move hover:border-indigo-500' : 'cursor-pointer'
                    }`}
                    style={{
                      left: placedSig.x,
                      top: placedSig.y,
                      width: placedSig.width,
                      height: placedSig.height
                    }}
                    onMouseDown={(e) => handleElementMouseDown(e, 'signature', index)}
                    onDoubleClick={() => handleElementDoubleClick('signature', index)}
                    data-testid={`placed-signature-${index}`}
                    title="Двойной клик для удаления"
                  >
                    {signatureData ? (
                      <img 
                        src={signatureData.dataUrl} 
                        alt={signatureData.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-indigo-700 text-xs font-medium bg-indigo-50">
                        <i className="fas fa-signature mr-1"></i>
                        Подпись
                      </div>
                    )}
                  </div>
                );
              })}
              
              {/* Placed Stamps */}
              {(currentDocument.stamps as PlacedStamp[])?.map((placedStamp, index) => (
                <div
                  key={`stamp-${index}`}
                  className={`absolute border-2 rounded px-2 py-1 text-xs font-bold ${getStampStyle(placedStamp.type)} ${
                    tool === 'move' ? 'cursor-move hover:opacity-80' : 'cursor-pointer'
                  }`}
                  style={{
                    left: placedStamp.x,
                    top: placedStamp.y,
                    width: placedStamp.width,
                    height: placedStamp.height
                  }}
                  onMouseDown={(e) => handleElementMouseDown(e, 'stamp', index)}
                  onDoubleClick={() => handleElementDoubleClick('stamp', index)}
                  data-testid={`placed-stamp-${index}`}
                  title="Двойной клик для удаления"
                >
                  <div className="flex items-center justify-center h-full">
                    {placedStamp.type === 'date' && <i className="fas fa-calendar mr-1"></i>}
                    {placedStamp.type === 'approved' && <i className="fas fa-check-circle mr-1"></i>}
                    {placedStamp.type === 'pending' && <i className="fas fa-clock mr-1"></i>}
                    {placedStamp.type === 'rejected' && <i className="fas fa-times-circle mr-1"></i>}
                    {placedStamp.text || placedStamp.type}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Placeholder for when no document is loaded */
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg p-8 min-h-[800px]">
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center mb-6">
                <i className="fas fa-file-pdf text-4xl"></i>
              </div>
              <h3 className="text-xl font-medium mb-2">Загрузите документ</h3>
              <p className="text-sm text-center mb-6">
                Перетащите PDF файл или изображение сюда<br />
                или нажмите кнопку "Загрузить документ"
              </p>
              <Button 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadMutation.isPending}
                data-testid="button-upload-placeholder"
              >
                {uploadMutation.isPending ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Загрузка...
                  </>
                ) : (
                  <>
                    <i className="fas fa-upload mr-2"></i>
                    Выберите файл
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
