import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const signatures = pgTable("signatures", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  dataUrl: text("data_url").notNull(), // base64 encoded canvas data
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  dataUrl: text("data_url").notNull(), // base64 encoded file data
  signatures: jsonb("signatures").default([]), // Array of placed signatures with positions
  stamps: jsonb("stamps").default([]), // Array of placed stamps with positions
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertSignatureSchema = createInsertSchema(signatures).omit({
  id: true,
  createdAt: true,
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
});

export type InsertSignature = z.infer<typeof insertSignatureSchema>;
export type Signature = typeof signatures.$inferSelect;
export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

export interface PlacedSignature {
  signatureId: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PlacedStamp {
  type: 'date' | 'approved' | 'pending' | 'rejected';
  x: number;
  y: number;
  width: number;
  height: number;
  text?: string;
}
