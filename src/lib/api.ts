import {
  type AuditLog,
  type ChangeRequest,
  type Document,
  type Review,
  type Section,
  type Version,
} from "./store";

type JsonRecord = Record<string, unknown>;

function asRecord(value: unknown): JsonRecord {
  return typeof value === "object" && value != null ? (value as JsonRecord) : {};
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function normalizeRolesValue(roles: unknown): string {
  if (Array.isArray(roles)) {
    return JSON.stringify(roles.map((r) => String(r)));
  }
  if (typeof roles !== "string") {
    return "[]";
  }

  const trimmed = roles.trim();
  if (!trimmed) return "[]";

  if (trimmed.startsWith("[")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return JSON.stringify(parsed.map((r) => String(r)));
      }
    } catch {
      // Continue to fallback formats.
    }
  }

  if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
    const items = trimmed
      .slice(1, -1)
      .split(",")
      .map((item) => item.replace(/^"(.*)"$/, "$1").trim())
      .filter(Boolean);
    return JSON.stringify(items);
  }

  if (trimmed.includes(",")) {
    return JSON.stringify(
      trimmed
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean)
    );
  }

  return JSON.stringify([trimmed]);
}

function parseRoles(roles: unknown): string[] {
  const normalized = normalizeRolesValue(roles);
  try {
    const parsed = JSON.parse(normalized);
    return Array.isArray(parsed) ? parsed.map((r) => String(r)) : [];
  } catch {
    return [];
  }
}

function toVersion(value: unknown): Version {
  const row = asRecord(value);
  return {
    id: asString(row.id),
    commitMessage: asString(row.commitMessage),
    content: asString(row.content),
    author: asString(row.author, "system"),
    createdAt: asString(row.createdAt, new Date().toISOString()),
  };
}

function toAuditLog(value: unknown): AuditLog {
  const row = asRecord(value);
  return {
    id: asString(row.id),
    actor: asString(row.actor, "system"),
    action: asString(row.action),
    createdAt: asString(row.createdAt, new Date().toISOString()),
  };
}

function toReview(value: unknown): Review {
  const row = asRecord(value);
  const action = asString(row.action, "comment");
  return {
    id: asString(row.id),
    reviewer: asString(row.reviewer, "Anonymous"),
    action:
      action === "approve" || action === "reject" || action === "comment"
        ? action
        : "comment",
    comment: asString(row.comment),
    createdAt: asString(row.createdAt, new Date().toISOString()),
  };
}

function toChangeRequest(value: unknown): ChangeRequest {
  const row = asRecord(value);
  const statusRaw = asString(row.status, "open");
  const status: ChangeRequest["status"] =
    statusRaw === "in_review" ||
    statusRaw === "approved" ||
    statusRaw === "rejected" ||
    statusRaw === "merged"
      ? statusRaw
      : "open";

  const reviews = asArray(row.reviews).map(toReview);
  const docRow = asRecord(row.document);

  return {
    id: asString(row.id),
    documentId: asString(row.documentId),
    title: asString(row.title, "Untitled change"),
    description: asString(row.description),
    status,
    proposedContent: asString(row.proposedContent, "[]"),
    baseVersionId: asString(row.baseVersionId),
    author: asString(row.author, "Anonymous"),
    createdAt: asString(row.createdAt, new Date().toISOString()),
    reviews,
    document: docRow.title ? { title: asString(docRow.title) } : undefined,
  };
}

function toDocument(
  value: unknown,
  opts?: {
    versions?: Version[];
    changeRequests?: ChangeRequest[];
    auditLogs?: AuditLog[];
  }
): Document {
  const row = asRecord(value);
  const versions = opts?.versions ?? asArray(row.versions).map(toVersion);
  const changeRequests =
    opts?.changeRequests ?? asArray(row.changeRequests).map(toChangeRequest);
  const auditLogs = opts?.auditLogs ?? asArray(row.auditLogs).map(toAuditLog);

  return {
    id: asString(row.id),
    title: asString(row.title, "Untitled"),
    description: asString(row.description),
    roles: normalizeRolesValue(row.roles),
    updatedAt: asString(row.updatedAt, new Date().toISOString()),
    createdAt: asString(row.createdAt, new Date().toISOString()),
    versions,
    changeRequests,
    auditLogs,
    _count: {
      versions:
        typeof asRecord(row._count).versions === "number"
          ? (asRecord(row._count).versions as number)
          : versions.length,
    },
  };
}

function textToItems(content: string): string[] {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^#+\s*/, ""));
  return lines.length ? lines : [content.trim()];
}

function buildSectionContent(content: string, roles: string[]): Section[] {
  const targetRoles = roles.length ? roles : ["General"];
  const items = textToItems(content);
  return targetRoles.map((role) => ({
    role,
    content: {
      title: `${role} Documentation`,
      items,
    },
  }));
}

type DraftRequestResult =
  | {
      ok: true;
      data: {
        title: string;
        description: string;
        content: string;
      };
    }
  | {
      ok: false;
      message: string;
    };

async function requestDraft(
  idea: string,
  roles: string[]
): Promise<DraftRequestResult> {
  const draftRes = await fetch("/api/generate-draft", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idea, roles }),
  });
  const draftPayload = await readJson(draftRes);
  if (!draftRes.ok) {
    return {
      ok: false,
      message: extractErrorMessage(draftPayload, "Failed to generate draft"),
    };
  }

  const draftData = asRecord(draftPayload.data);
  return {
    ok: true,
    data: {
      title: asString(draftData.title),
      description: asString(draftData.description),
      content: asString(draftData.content),
    },
  };
}

function toRoleSection(role: string, draftTitle: string, draftContent: string): Section {
  const heading = draftContent
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.startsWith("#"))
    ?.replace(/^#+\s*/, "")
    .trim();

  const title =
    heading || draftTitle.trim() || `${role} Documentation`;

  return {
    role,
    content: {
      title,
      items: textToItems(draftContent),
    },
  };
}

async function readJson(response: Response): Promise<JsonRecord> {
  try {
    return (await response.json()) as JsonRecord;
  } catch {
    return {};
  }
}

function extractErrorMessage(payload: JsonRecord, fallback: string): string {
  const message = payload.message;
  return typeof message === "string" && message.trim() ? message : fallback;
}

export const api = {
  documents: {
    list: async (search = "", role = ""): Promise<{ documents: Document[] }> => {
      const res = await fetch("/api/documents");
      const payload = await readJson(res);
      if (!res.ok) {
        throw new Error(extractErrorMessage(payload, "Failed to list documents"));
      }

      const docsRaw = asArray(payload.data);
      const docs = docsRaw.map((doc) => toDocument(doc));
      const searchNeedle = search.trim().toLowerCase();

      const filtered = docs.filter((doc) => {
        const roles = parseRoles(doc.roles);
        const matchesSearch =
          !searchNeedle ||
          doc.title.toLowerCase().includes(searchNeedle) ||
          doc.description.toLowerCase().includes(searchNeedle);
        const matchesRole = !role || roles.includes(role);
        return matchesSearch && matchesRole;
      });

      return { documents: filtered };
    },

    get: async (id: string): Promise<{ document: Document }> => {
      const [docRes, versionsRes, crRes, auditRes] = await Promise.all([
        fetch(`/api/documents/${id}`),
        fetch(`/api/documents/${id}/versions`),
        fetch(`/api/change-requests?documentId=${id}`),
        fetch(`/api/documents/${id}/audit-log`),
      ]);

      const [docPayload, versionsPayload, crPayload, auditPayload] =
        await Promise.all([
          readJson(docRes),
          readJson(versionsRes),
          readJson(crRes),
          readJson(auditRes),
        ]);

      if (!docRes.ok) {
        throw new Error(extractErrorMessage(docPayload, "Failed to get document"));
      }

      const rawDoc = docPayload.data ?? docPayload.document;
      if (!rawDoc) {
        throw new Error("Document not found");
      }

      const versions = asArray(versionsPayload.data).map(toVersion);
      const changeRequests = asArray(crPayload.data).map(toChangeRequest);
      const auditLogs = asArray(auditPayload.data).map(toAuditLog);

      return {
        document: toDocument(rawDoc, { versions, changeRequests, auditLogs }),
      };
    },

    create: async (data: {
      title: string;
      description: string;
      roles: string[] | string;
      author?: string;
      initialContent?: string;
      commitMessage?: string;
    }): Promise<{ document: Document }> => {
      const payload = {
        ...data,
        roles: normalizeRolesValue(data.roles),
      };

      const res = await fetch("/api/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await readJson(res);
      if (!res.ok) {
        throw new Error(extractErrorMessage(json, "Failed to create document"));
      }

      return { document: toDocument(json.data ?? json.document) };
    },

    generate: async (
      id: string,
      author = "Anonymous"
    ): Promise<{ success: boolean; message?: string }> => {
      try {
        const { document } = await api.documents.get(id);
        const roles = parseRoles(document.roles);
        const targetRoles = roles.length ? roles : ["General"];
        const idea = `${document.title}\n\n${document.description}`;
        const sections: Section[] = [];
        const failures: string[] = [];

        // Generate one role-specific draft per selected role so sections are truly different.
        for (const role of targetRoles) {
          const roleDraft = await requestDraft(idea, [role]);
          if (!roleDraft.ok) {
            failures.push(`${role}: ${roleDraft.message}`);
            continue;
          }

          const content = roleDraft.data.content.trim();
          if (!content) {
            failures.push(`${role}: empty draft`);
            continue;
          }

          sections.push(toRoleSection(role, roleDraft.data.title, content));
        }

        if (!sections.length) {
          const fallback = await requestDraft(idea, targetRoles);
          if (!fallback.ok) {
            const reason = failures.length
              ? `${fallback.message}. Role attempts: ${failures.join(" | ")}`
              : fallback.message;
            return { success: false, message: reason };
          }
          const fallbackContent = fallback.data.content.trim() || document.description;
          sections.push(...buildSectionContent(fallbackContent, targetRoles));
        }

        const structuredContent = JSON.stringify(sections);

        const versionRes = await fetch(`/api/documents/${id}/versions`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: structuredContent,
            author,
            commitMessage: "AI generated documentation",
          }),
        });
        const versionPayload = await readJson(versionRes);
        if (!versionRes.ok) {
          return {
            success: false,
            message: extractErrorMessage(
              versionPayload,
              "Failed to create generated version"
            ),
          };
        }

        return { success: true };
      } catch (error) {
        return {
          success: false,
          message: error instanceof Error ? error.message : "Generation failed",
        };
      }
    },
  },

  changeRequests: {
    list: async (
      status = "",
      documentId = ""
    ): Promise<{ changeRequests: ChangeRequest[] }> => {
      const params = new URLSearchParams();
      if (documentId) params.set("documentId", documentId);

      const res = await fetch(`/api/change-requests?${params}`);
      const payload = await readJson(res);
      if (!res.ok) {
        throw new Error(
          extractErrorMessage(payload, "Failed to list change requests")
        );
      }

      const docsRes = await fetch("/api/documents");
      const docsPayload = await readJson(docsRes);
      const docs = asArray(docsPayload.data);
      const docTitleById = new Map<string, string>();
      for (const doc of docs) {
        const row = asRecord(doc);
        const docId = asString(row.id);
        if (docId) {
          docTitleById.set(docId, asString(row.title, "Untitled"));
        }
      }

      let changeRequests = asArray(payload.data).map(toChangeRequest);
      if (status) {
        changeRequests = changeRequests.filter((cr) => cr.status === status);
      }

      return {
        changeRequests: changeRequests.map((cr) => ({
          ...cr,
          document: cr.document ?? { title: docTitleById.get(cr.documentId) ?? "Untitled" },
        })),
      };
    },

    get: async (id: string): Promise<{ changeRequest: ChangeRequest }> => {
      const [crRes, reviewsRes] = await Promise.all([
        fetch(`/api/change-requests/${id}`),
        fetch(`/api/change-requests/${id}/reviews`),
      ]);

      const [crPayload, reviewsPayload] = await Promise.all([
        readJson(crRes),
        readJson(reviewsRes),
      ]);

      if (!crRes.ok) {
        throw new Error(
          extractErrorMessage(crPayload, "Failed to fetch change request")
        );
      }

      const reviews = asArray(reviewsPayload.data).map(toReview);
      const changeRequest = toChangeRequest(crPayload.data ?? crPayload.changeRequest);
      return { changeRequest: { ...changeRequest, reviews } };
    },

    create: async (data: {
      documentId: string;
      title: string;
      description: string;
      proposedContent: Section[] | string;
      author: string;
      baseVersionId: string;
    }): Promise<{ changeRequest: ChangeRequest }> => {
      const payload = {
        ...data,
        proposedContent:
          typeof data.proposedContent === "string"
            ? data.proposedContent
            : JSON.stringify(data.proposedContent),
      };

      const res = await fetch("/api/change-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await readJson(res);
      if (!res.ok) {
        throw new Error(extractErrorMessage(json, "Failed to create change request"));
      }
      return { changeRequest: toChangeRequest(json.data ?? json.changeRequest) };
    },

    review: async (
      id: string,
      data: { reviewer: string; action: "approve" | "reject" | "comment"; comment: string }
    ): Promise<{ review: Review }> => {
      const res = await fetch(`/api/change-requests/${id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await readJson(res);
      if (!res.ok) {
        throw new Error(extractErrorMessage(json, "Failed to submit review"));
      }
      return { review: toReview(json.data ?? json.review) };
    },

    merge: async (
      id: string,
      author: string,
      commitMessage: string
    ): Promise<{ success: boolean; changeRequest: ChangeRequest | null }> => {
      void author;
      void commitMessage;
      const res = await fetch(`/api/change-requests/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "merged" }),
      });
      const json = await readJson(res);
      if (!res.ok) {
        throw new Error(extractErrorMessage(json, "Failed to merge change request"));
      }
      const data = json.data ?? null;
      return { success: true, changeRequest: data ? toChangeRequest(data) : null };
    },
  },
};
