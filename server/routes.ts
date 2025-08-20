import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSignatureSchema, insertDocumentSchema } from "@shared/schema";
import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Signatures routes
  app.get("/api/signatures", async (req, res) => {
    try {
      const signatures = await storage.getSignatures();
      res.json(signatures);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch signatures" });
    }
  });

  app.post("/api/signatures", async (req, res) => {
    try {
      const validation = insertSignatureSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid signature data", errors: validation.error.errors });
      }

      const signature = await storage.createSignature(validation.data);
      res.status(201).json(signature);
    } catch (error) {
      res.status(500).json({ message: "Failed to create signature" });
    }
  });

  app.delete("/api/signatures/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteSignature(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Signature not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete signature" });
    }
  });

  // Documents routes
  app.get("/api/documents", async (req, res) => {
    try {
      const documents = await storage.getDocuments();
      res.json(documents);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post("/api/documents", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      // Convert file to base64
      const dataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`;
      
      const documentData = {
        name: req.body.name || req.file.originalname,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        dataUrl,
        signatures: [],
        stamps: []
      };

      const validation = insertDocumentSchema.safeParse(documentData);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid document data", errors: validation.error.errors });
      }

      const document = await storage.createDocument(validation.data);
      res.status(201).json(document);
    } catch (error) {
      res.status(500).json({ message: "Failed to upload document" });
    }
  });

  app.patch("/api/documents/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const document = await storage.updateDocument(id, updates);
      
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }
      
      res.json(document);
    } catch (error) {
      res.status(500).json({ message: "Failed to update document" });
    }
  });

  app.delete("/api/documents/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteDocument(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Document not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
