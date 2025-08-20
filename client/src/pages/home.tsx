import { useState } from "react";
import AppHeader from "@/components/app-header";
import SignatureLibrary from "@/components/signature-library";
import StampsPanel from "@/components/stamps-panel";
import DocumentWorkspace from "@/components/document-workspace";
import { Signature, Document, PlacedSignature, PlacedStamp } from "@shared/schema";

export default function Home() {
  const [activeTab, setActiveTab] = useState<'signatures' | 'stamps'>('signatures');
  const [currentDocument, setCurrentDocument] = useState<Document | null>(null);
  const [selectedSignature, setSelectedSignature] = useState<Signature | null>(null);
  const [selectedStamp, setSelectedStamp] = useState<string | null>(null);

  const handleSignatureSelect = (signature: Signature) => {
    setSelectedSignature(signature);
    setSelectedStamp(null);
  };

  const handleStampSelect = (stampType: string) => {
    setSelectedStamp(stampType);
    setSelectedSignature(null);
  };

  const handleDocumentUpload = (document: Document) => {
    setCurrentDocument(document);
  };

  const handlePlaceSignature = (signature: PlacedSignature) => {
    if (!currentDocument) return;
    
    const currentSignatures = currentDocument.signatures as PlacedSignature[];
    const existingIndex = currentSignatures.findIndex((sig, idx) => 
      sig.signatureId === signature.signatureId && 
      Math.abs(sig.x - signature.x) < 10 && 
      Math.abs(sig.y - signature.y) < 10
    );
    
    let updatedSignatures;
    if (existingIndex >= 0) {
      // Update existing signature position
      updatedSignatures = [...currentSignatures];
      updatedSignatures[existingIndex] = signature;
    } else {
      // Add new signature
      updatedSignatures = [...currentSignatures, signature];
    }
    
    setCurrentDocument({
      ...currentDocument,
      signatures: updatedSignatures
    });
  };

  const handlePlaceStamp = (stamp: PlacedStamp) => {
    if (!currentDocument) return;
    
    const currentStamps = currentDocument.stamps as PlacedStamp[];
    const existingIndex = currentStamps.findIndex((st, idx) => 
      st.type === stamp.type && 
      Math.abs(st.x - stamp.x) < 10 && 
      Math.abs(st.y - stamp.y) < 10
    );
    
    let updatedStamps;
    if (existingIndex >= 0) {
      // Update existing stamp position
      updatedStamps = [...currentStamps];
      updatedStamps[existingIndex] = stamp;
    } else {
      // Add new stamp
      updatedStamps = [...currentStamps, stamp];
    }
    
    setCurrentDocument({
      ...currentDocument,
      stamps: updatedStamps
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader 
        currentDocument={currentDocument}
        onDocumentUpload={handleDocumentUpload}
      />
      
      <div className="flex h-screen pt-16">
        {/* Left Sidebar */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button 
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors duration-200 ${
                activeTab === 'signatures' 
                  ? 'text-primary border-b-2 border-primary bg-indigo-50' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('signatures')}
              data-testid="tab-signatures"
            >
              <i className="fas fa-signature mr-2"></i>
              Подписи
            </button>
            <button 
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors duration-200 ${
                activeTab === 'stamps' 
                  ? 'text-primary border-b-2 border-primary bg-indigo-50' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('stamps')}
              data-testid="tab-stamps"
            >
              <i className="fas fa-stamp mr-2"></i>
              Штампы
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'signatures' ? (
              <SignatureLibrary 
                onSignatureSelect={handleSignatureSelect}
                selectedSignature={selectedSignature}
              />
            ) : (
              <StampsPanel 
                onStampSelect={handleStampSelect}
                selectedStamp={selectedStamp}
              />
            )}
          </div>
        </div>

        {/* Main Workspace */}
        <DocumentWorkspace 
          currentDocument={currentDocument}
          selectedSignature={selectedSignature}
          selectedStamp={selectedStamp}
          onDocumentUpload={handleDocumentUpload}
          onPlaceSignature={handlePlaceSignature}
          onPlaceStamp={handlePlaceStamp}
        />
      </div>
    </div>
  );
}
