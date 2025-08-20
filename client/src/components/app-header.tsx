import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Document } from "@shared/schema";

interface AppHeaderProps {
  currentDocument: Document | null;
  onDocumentUpload: (document: Document) => void;
}

export default function AppHeader({ currentDocument, onDocumentUpload }: AppHeaderProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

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

  const handleExport = () => {
    if (!currentDocument) {
      toast({
        title: "Нет документа",
        description: "Загрузите документ для экспорта",
        variant: "destructive",
      });
      return;
    }

    // Create a download link for the current document
    const link = document.createElement('a');
    link.href = currentDocument.dataUrl;
    link.download = `signed_${currentDocument.originalName}`;
    link.click();

    toast({
      title: "Документ экспортирован",
      description: "Подписанный документ сохранен",
    });
  };

  const handleSaveProject = () => {
    if (!currentDocument) {
      toast({
        title: "Нет проекта",
        description: "Загрузите документ для сохранения проекта",
        variant: "destructive",
      });
      return;
    }

    // Update the document with current signatures and stamps
    const updateMutation = useMutation({
      mutationFn: async () => {
        const response = await apiRequest('PATCH', `/api/documents/${currentDocument.id}`, {
          signatures: currentDocument.signatures,
          stamps: currentDocument.stamps
        });
        return response.json();
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/documents'] });
        toast({
          title: "Проект сохранен",
          description: "Изменения в документе сохранены",
        });
      },
      onError: () => {
        toast({
          title: "Ошибка сохранения",
          description: "Не удалось сохранить проект",
          variant: "destructive",
        });
      }
    });

    updateMutation.mutate();
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-10 bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <i className="fas fa-signature text-white text-sm"></i>
            </div>
            <h1 className="text-xl font-semibold text-gray-900">Digital Signature Studio</h1>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <input
            type="file"
            accept=".pdf,image/*"
            onChange={handleFileUpload}
            className="hidden"
            id="file-upload"
            data-testid="input-file-upload"
          />
          <label htmlFor="file-upload">
            <Button variant="outline" className="cursor-pointer" data-testid="button-upload-document">
              <i className="fas fa-upload mr-2"></i>
              Загрузить документ
            </Button>
          </label>
          <Button 
            variant="outline" 
            onClick={handleExport}
            disabled={!currentDocument}
            data-testid="button-export"
          >
            <i className="fas fa-download mr-2"></i>
            Экспорт
          </Button>
          <Button 
            onClick={handleSaveProject}
            disabled={!currentDocument}
            data-testid="button-save-project"
          >
            <i className="fas fa-save mr-2"></i>
            Сохранить проект
          </Button>
        </div>
      </div>
    </header>
  );
}
