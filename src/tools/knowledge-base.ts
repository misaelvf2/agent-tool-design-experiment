import { Type } from "@sinclair/typebox";
import type { AgentTool } from "@mariozechner/pi-agent-core";
import type { CorpusDocument, ToolsetDefinition, ToolsetId } from "../types.js";

function formatDocumentList(documents: CorpusDocument[]): string {
  return documents.map((document) => `${document.id}: ${document.title}`).join("\n");
}

function findDocument(documents: CorpusDocument[], documentId: string): CorpusDocument {
  const document = documents.find((candidate) => candidate.id === documentId);

  if (!document) {
    throw new Error(`Unknown document id: ${documentId}`);
  }

  return document;
}

function extractProjectManager(documents: CorpusDocument[], projectName: string): {
  manager: string;
  sourceDocumentId: string;
} {
  for (const document of documents) {
    const lines = document.body.split("\n");

    for (let index = 0; index < lines.length; index += 1) {
      if (lines[index]?.trim().toLowerCase() === projectName.trim().toLowerCase()) {
        const managerLine = lines[index + 1]?.trim();

        if (managerLine?.toLowerCase().startsWith("manager:")) {
          return {
            manager: managerLine.slice("manager:".length).trim(),
            sourceDocumentId: document.id
          };
        }
      }
    }
  }

  throw new Error(`No manager found for project: ${projectName}`);
}

function buildLowLevelTools(documents: CorpusDocument[]): AgentTool<any>[] {
  const listDocumentsParameters = Type.Object({});

  const listDocuments: AgentTool<typeof listDocumentsParameters> = {
    name: "list_documents",
    label: "List Documents",
    description: "List the available document ids and titles in the knowledge base.",
    parameters: listDocumentsParameters,
    execute: async () => ({
      content: [{ type: "text", text: formatDocumentList(documents) }],
      details: {
        count: documents.length
      }
    })
  };

  const readDocumentParameters = Type.Object({
    documentId: Type.String({
      description: "The document id returned by list_documents."
    })
  });

  const readDocument: AgentTool<typeof readDocumentParameters> = {
    name: "read_document",
    label: "Read Document",
    description: "Read a document by its id.",
    parameters: readDocumentParameters,
    execute: async (_toolCallId, params) => {
      const document = findDocument(documents, params.documentId);

      return {
        content: [
          {
            type: "text",
            text: `${document.title}\n\n${document.body}`
          }
        ],
        details: {
          documentId: document.id,
          title: document.title
        }
      };
    }
  };

  return [listDocuments, readDocument];
}

function buildHighLevelTools(documents: CorpusDocument[]): AgentTool<any>[] {
  const findProjectManagerParameters = Type.Object({
    projectName: Type.String({
      description: "The exact project name to look up."
    })
  });

  const findProjectManager: AgentTool<typeof findProjectManagerParameters> = {
    name: "find_project_manager",
    label: "Find Project Manager",
    description: "Find the manager for a named project.",
    parameters: findProjectManagerParameters,
    execute: async (_toolCallId, params) => {
      const result = extractProjectManager(documents, params.projectName);

      return {
        content: [
          {
            type: "text",
            text: result.manager
          }
        ],
        details: result
      };
    }
  };

  return [findProjectManager];
}

export function buildToolset(
  toolsetId: ToolsetId,
  documents: CorpusDocument[]
): ToolsetDefinition {
  if (toolsetId === "low-level") {
    return {
      id: "low-level",
      label: "Low-level document tools",
      description: "Expose primitive tools for listing and reading documents.",
      tools: buildLowLevelTools(documents)
    };
  }

  return {
    id: "high-level",
    label: "High-level semantic tools",
    description: "Expose a task-oriented lookup tool that resolves the answer directly.",
    tools: buildHighLevelTools(documents)
  };
}
