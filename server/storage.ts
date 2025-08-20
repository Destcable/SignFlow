import { type Signature, type InsertSignature, type Document, type InsertDocument } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Signatures
  getSignatures(): Promise<Signature[]>;
  getSignature(id: string): Promise<Signature | undefined>;
  createSignature(signature: InsertSignature): Promise<Signature>;
  deleteSignature(id: string): Promise<boolean>;
  
  // Documents
  getDocuments(): Promise<Document[]>;
  getDocument(id: string): Promise<Document | undefined>;
  createDocument(document: InsertDocument): Promise<Document>;
  updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined>;
  deleteDocument(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private signatures: Map<string, Signature>;
  private documents: Map<string, Document>;

  constructor() {
    this.signatures = new Map();
    this.documents = new Map();
  }

  // Signatures
  async getSignatures(): Promise<Signature[]> {
    return Array.from(this.signatures.values());
  }

  async getSignature(id: string): Promise<Signature | undefined> {
    return this.signatures.get(id);
  }

  async createSignature(insertSignature: InsertSignature): Promise<Signature> {
    const id = randomUUID();
    const signature: Signature = { 
      ...insertSignature, 
      id, 
      createdAt: new Date()
    };
    this.signatures.set(id, signature);
    return signature;
  }

  async deleteSignature(id: string): Promise<boolean> {
    return this.signatures.delete(id);
  }

  // Documents
  async getDocuments(): Promise<Document[]> {
    return Array.from(this.documents.values());
  }

  async getDocument(id: string): Promise<Document | undefined> {
    return this.documents.get(id);
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = { 
      ...insertDocument, 
      id, 
      createdAt: new Date(),
      signatures: insertDocument.signatures || [],
      stamps: insertDocument.stamps || []
    };
    this.documents.set(id, document);
    return document;
  }

  async updateDocument(id: string, updates: Partial<Document>): Promise<Document | undefined> {
    const document = this.documents.get(id);
    if (!document) return undefined;
    
    const updatedDocument = { ...document, ...updates };
    this.documents.set(id, updatedDocument);
    return updatedDocument;
  }

  async deleteDocument(id: string): Promise<boolean> {
    return this.documents.delete(id);
  }
}

export const storage = new MemStorage();
