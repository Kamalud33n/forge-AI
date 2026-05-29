"use client";
import { useState } from "react";
import { FileCode2, FileJson, FileType, ChevronRight } from "lucide-react";
import type { GeneratedFile } from "@/types";

interface Props {
  files: GeneratedFile[];
  activeFile: string | null;
  onSelect: (name: string) => void;
}

function getIcon(name: string) {
  if (name.endsWith(".tsx") || name.endsWith(".ts"))
    return <FileCode2 className="w-3.5 h-3.5 text-blue-400" />;
  if (name.endsWith(".json"))
    return <FileJson className="w-3.5 h-3.5 text-amber" />;
  if (name.endsWith(".css"))
    return <FileType className="w-3.5 h-3.5 text-rose" />;
  return <FileType className="w-3.5 h-3.5 text-white/30" />;
}

function buildTree(files: GeneratedFile[]) {
  const tree: Record<string, string[]> = {};
  for (const f of files) {
    const parts = f.name.split("/");
    if (parts.length === 1) {
      tree[""] = tree[""] ?? [];
      tree[""].push(f.name);
    } else {
      const dir = parts.slice(0, -1).join("/");
      tree[dir] = tree[dir] ?? [];
      tree[dir].push(f.name);
    }
  }
  return tree;
}

export default function FileExplorer({ files, activeFile, onSelect }: Props) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const tree = buildTree(files);

  if (files.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-32 text-white/20 text-sm gap-2">
        <FileCode2 className="w-6 h-6" />
        <span>No files yet</span>
      </div>
    );
  }

  const dirs = Object.keys(tree).sort();

  return (
    <div className="text-sm">
      {dirs.map((dir) => (
        <div key={dir || "root"}>
          {dir && (
            <button
              onClick={() => setCollapsed((p) => ({ ...p, [dir]: !p[dir] }))}
              className="flex items-center gap-1.5 w-full px-2 py-1 text-white/40 hover:text-white/60 transition-colors text-xs"
            >
              <ChevronRight
                className={`w-3 h-3 transition-transform ${
                  collapsed[dir] ? "" : "rotate-90"
                }`}
              />
              {dir}
            </button>
          )}
          {!collapsed[dir] && (
            <div className={dir ? "ml-3" : ""}>
              {tree[dir].map((name) => (
                <button
                  key={name}
                  onClick={() => onSelect(name)}
                  className={`flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-left transition-colors ${
                    activeFile === name
                      ? "bg-accent/15 text-white"
                      : "text-white/50 hover:text-white/80 hover:bg-surface-2"
                  }`}
                >
                  {getIcon(name)}
                  <span className="truncate text-xs font-mono">
                    {name.split("/").pop()}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}