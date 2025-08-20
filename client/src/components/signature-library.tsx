import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import SignatureCanvas from "@/components/signature-canvas";
import { Signature } from "@shared/schema";

interface SignatureLibraryProps {
  onSignatureSelect: (signature: Signature) => void;
  selectedSignature: Signature | null;
}

export default function SignatureLibrary({ onSignatureSelect, selectedSignature }: SignatureLibraryProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [signatureName, setSignatureName] = useState("");
  const [signatureData, setSignatureData] = useState<string | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: signatures = [], isLoading } = useQuery<Signature[]>({
    queryKey: ['/api/signatures'],
  });

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; dataUrl: string }) => {
      const response = await apiRequest('POST', '/api/signatures', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/signatures'] });
      setIsModalOpen(false);
      setSignatureName("");
      setSignatureData(null);
      toast({
        title: "Подпись создана",
        description: "Новая подпись добавлена в библиотеку",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка создания",
        description: "Не удалось создать подпись",
        variant: "destructive",
      });
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest('DELETE', `/api/signatures/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/signatures'] });
      toast({
        title: "Подпись удалена",
        description: "Подпись удалена из библиотеки",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка удаления",
        description: "Не удалось удалить подпись",
        variant: "destructive",
      });
    }
  });

  const handleSaveSignature = () => {
    if (!signatureName.trim()) {
      toast({
        title: "Укажите название",
        description: "Введите название для подписи",
        variant: "destructive",
      });
      return;
    }

    if (!signatureData) {
      toast({
        title: "Нарисуйте подпись",
        description: "Создайте подпись на холсте",
        variant: "destructive",
      });
      return;
    }

    createMutation.mutate({
      name: signatureName,
      dataUrl: signatureData
    });
  };

  const handleDeleteSignature = (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    deleteMutation.mutate(id);
  };

  if (isLoading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      {/* Create New Signature Button */}
      <Button
        variant="outline"
        className="w-full mb-4 h-16 border-2 border-dashed border-indigo-300 hover:border-indigo-400 hover:bg-indigo-50 text-primary"
        onClick={() => setIsModalOpen(true)}
        data-testid="button-create-signature"
      >
        <div className="text-center">
          <i className="fas fa-plus mb-1 block"></i>
          Создать новую подпись
        </div>
      </Button>

      {/* Signature Library */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Моя библиотека подписей</h3>
        
        {signatures.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <i className="fas fa-signature text-3xl mb-2 block"></i>
            <p className="text-sm">Нет сохраненных подписей</p>
          </div>
        ) : (
          signatures.map((signature) => (
            <div
              key={signature.id}
              className={`group bg-gray-50 border border-gray-200 rounded-lg p-3 hover:border-indigo-300 hover:bg-indigo-50 cursor-pointer transition-all duration-200 ${
                selectedSignature?.id === signature.id ? 'border-indigo-500 bg-indigo-100' : ''
              }`}
              onClick={() => onSignatureSelect(signature)}
              data-testid={`signature-card-${signature.id}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">{signature.name}</span>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    className="text-gray-400 hover:text-red-500 text-xs"
                    onClick={(e) => handleDeleteSignature(signature.id, e)}
                    data-testid={`button-delete-signature-${signature.id}`}
                  >
                    <i className="fas fa-trash"></i>
                  </button>
                </div>
              </div>
              
              {/* Signature Preview */}
              <div className="h-12 bg-white border border-gray-200 rounded flex items-center justify-center overflow-hidden">
                <img 
                  src={signature.dataUrl} 
                  alt={signature.name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              
              <div className="mt-2 text-xs text-gray-500">
                Создано: {new Date(signature.createdAt).toLocaleDateString('ru-RU')}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Signature Creation Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-w-2xl" aria-describedby="signature-creation-description">
          <DialogHeader>
            <DialogTitle>Создать новую подпись</DialogTitle>
            <p id="signature-creation-description" className="sr-only">
              Диалог для создания новой подписи. Нарисуйте подпись на холсте и дайте ей название.
            </p>
          </DialogHeader>
          
          <div className="space-y-4">
            <SignatureCanvas 
              onSignatureUpdate={setSignatureData}
            />
            
            <div>
              <Label htmlFor="signature-name">Название подписи</Label>
              <Input
                id="signature-name"
                placeholder="Например: Основная подпись"
                value={signatureName}
                onChange={(e) => setSignatureName(e.target.value)}
                data-testid="input-signature-name"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsModalOpen(false)}
              data-testid="button-cancel-signature"
            >
              Отмена
            </Button>
            <Button 
              onClick={handleSaveSignature}
              disabled={createMutation.isPending}
              data-testid="button-save-signature"
            >
              {createMutation.isPending ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Сохранение...
                </>
              ) : (
                <>
                  <i className="fas fa-save mr-2"></i>
                  Сохранить подпись
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
