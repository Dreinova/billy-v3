"use client";

import { useCallback, useEffect, useRef } from "react";
import { Bold, Italic, Underline, Link as LinkIcon, List, ListOrdered } from "lucide-react";
import { cn } from "@/lib/utils";

/* ── Strapi "blocks" rich text node shapes ───────────────────
   https://docs.strapi.io/dev-docs/api/rest/populate-select#blocks — this is the
   same JSON structure the Strapi admin's Blocks editor reads/writes, so content
   authored here round-trips with content edited from the Strapi dashboard. */

interface TextNode {
  type: "text";
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
}
interface LinkNode {
  type: "link";
  url: string;
  children: TextNode[];
}
type InlineNode = TextNode | LinkNode;
interface ListItemNode {
  type: "list-item";
  children: InlineNode[];
}
interface ListNode {
  type: "list";
  format: "ordered" | "unordered";
  children: ListItemNode[];
}
interface ParagraphNode {
  type: "paragraph";
  children: InlineNode[];
}
type BlockNode = ParagraphNode | ListNode;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function inlineToHtml(node: InlineNode): string {
  if (node.type === "link") {
    return `<a href="${escapeHtml(node.url)}">${node.children.map(inlineToHtml).join("")}</a>`;
  }
  let html = escapeHtml(node.text ?? "");
  if (node.bold) html = `<strong>${html}</strong>`;
  if (node.italic) html = `<em>${html}</em>`;
  if (node.underline) html = `<u>${html}</u>`;
  return html;
}

function blockToHtml(block: BlockNode): string {
  if (block.type === "list") {
    const tag = block.format === "ordered" ? "ol" : "ul";
    const items = block.children
      .map((li) => `<li>${li.children.map(inlineToHtml).join("") || "<br>"}</li>`)
      .join("");
    return `<${tag}>${items}</${tag}>`;
  }
  const inner = block.children.map(inlineToHtml).join("");
  return `<p>${inner || "<br>"}</p>`;
}

function blocksToHtml(blocks: unknown): string {
  if (!Array.isArray(blocks) || blocks.length === 0) return "<p><br></p>";
  return (blocks as BlockNode[]).map(blockToHtml).join("");
}

function collectInline(node: ChildNode, marks: { bold?: boolean; italic?: boolean; underline?: boolean }): InlineNode[] {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent ?? "";
    return text ? [{ type: "text", text, ...marks }] : [];
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return [];

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  if (tag === "a") {
    const url = el.getAttribute("href") ?? "";
    const children = Array.from(el.childNodes).flatMap((c) => collectInline(c, marks)) as TextNode[];
    return [{ type: "link", url, children: children.length ? children : [{ type: "text", text: el.textContent ?? "" }] }];
  }
  if (tag === "br") return [{ type: "text", text: "\n" }];

  const nextMarks = { ...marks };
  if (tag === "b" || tag === "strong") nextMarks.bold = true;
  if (tag === "i" || tag === "em") nextMarks.italic = true;
  if (tag === "u") nextMarks.underline = true;

  return Array.from(el.childNodes).flatMap((c) => collectInline(c, nextMarks));
}

function elementToInline(el: Element): InlineNode[] {
  const result = Array.from(el.childNodes).flatMap((c) => collectInline(c, {}));
  return result.length ? result : [{ type: "text", text: "" }];
}

function htmlToBlocks(root: HTMLElement): BlockNode[] {
  const blocks: BlockNode[] = [];

  root.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent?.trim()) {
        blocks.push({ type: "paragraph", children: [{ type: "text", text: node.textContent }] });
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();

    if (tag === "ul" || tag === "ol") {
      const items: ListItemNode[] = Array.from(el.children).map((li) => ({
        type: "list-item",
        children: elementToInline(li),
      }));
      blocks.push({ type: "list", format: tag === "ol" ? "ordered" : "unordered", children: items });
    } else {
      blocks.push({ type: "paragraph", children: elementToInline(el) });
    }
  });

  return blocks.length ? blocks : [{ type: "paragraph", children: [{ type: "text", text: "" }] }];
}

interface BlocksEditorProps {
  value: unknown;
  onChange: (blocks: unknown[]) => void;
  variables?: { key: string; label: string }[];
  className?: string;
}

export function BlocksEditor({ value, onChange, variables, className }: BlocksEditorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);

  useEffect(() => {
    if (ref.current && !initialized.current) {
      ref.current.innerHTML = blocksToHtml(value);
      initialized.current = true;
    }
  }, [value]);

  const emitChange = useCallback(() => {
    if (ref.current) onChange(htmlToBlocks(ref.current));
  }, [onChange]);

  const exec = (command: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(command, false, arg);
    emitChange();
  };

  const insertLink = () => {
    const url = window.prompt("URL del enlace:");
    if (!url) return;
    exec("createLink", url);
  };

  const insertVariable = (key: string) => {
    ref.current?.focus();
    document.execCommand("insertText", false, key);
    emitChange();
  };

  return (
    <div className={cn("rounded-lg border border-light overflow-hidden", className)}>
      <div className="flex flex-wrap items-center gap-1 border-b border-light bg-pale-bg px-2 py-1.5">
        <ToolbarButton icon={Bold} onClick={() => exec("bold")} label="Negrita" />
        <ToolbarButton icon={Italic} onClick={() => exec("italic")} label="Cursiva" />
        <ToolbarButton icon={Underline} onClick={() => exec("underline")} label="Subrayado" />
        <ToolbarButton icon={LinkIcon} onClick={insertLink} label="Enlace" />
        <ToolbarButton icon={List} onClick={() => exec("insertUnorderedList")} label="Lista" />
        <ToolbarButton icon={ListOrdered} onClick={() => exec("insertOrderedList")} label="Lista numerada" />

        {variables && variables.length > 0 && (
          <>
            <div className="w-px h-4 bg-light mx-1" aria-hidden />
            {variables.map((v) => (
              <button
                key={v.key}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => insertVariable(v.key)}
                title={v.label}
                className="text-[11px] font-medium px-2 py-1 rounded-full bg-primary-light text-primary hover:bg-primary/20 transition-colors"
              >
                {v.key}
              </button>
            ))}
          </>
        )}
      </div>
      <div
        ref={ref}
        contentEditable
        onBlur={emitChange}
        onInput={emitChange}
        className={cn(
          "min-h-[200px] px-3 py-2 text-sm text-dark focus:outline-none",
          "[&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-primary [&_a]:underline"
        )}
        suppressContentEditableWarning
      />
    </div>
  );
}

function ToolbarButton({
  icon: Icon,
  onClick,
  label,
}: {
  icon: typeof Bold;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      title={label}
      aria-label={label}
      className="p-1.5 rounded hover:bg-white text-grey-dark hover:text-primary transition-colors"
    >
      <Icon size={15} aria-hidden />
    </button>
  );
}
