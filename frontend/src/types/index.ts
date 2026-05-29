export type AgentName = "planner" | "ui" | "content" | "code" | "qa" | "writer";

export interface SSEEvent {
  type: "progress" | "plan" | "file" | "done" | "error";
  agent?: AgentName;
  message?: string;
  data?: Record<string, unknown>;
  name?: string;
  content?: string;
  session_id?: string;
  file_count?: number;
}

export interface GeneratedFile {
  name: string;
  content: string;
  language: string;
}

export interface Plan {
  business: string;
  app_type: string;
  theme: string;
  primary_color: string;
  sections: string[];
  features: string[];
  tone: string;
  target_audience: string;
}

export interface AgentStatus {
  name: AgentName;
  label: string;
  status: "idle" | "running" | "done" | "error";
  message?: string;
}
