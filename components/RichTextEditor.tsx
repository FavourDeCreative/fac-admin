"use client";

import { useRef, useState } from "react";
import { uploadImage } from "@/lib/uploadImage";
import type { ImageUploadFolder } from "@/lib/uploadImage";

type PortableTextSpan = {
  _type: "span";
  _key: string;
  text: string;
  marks: string[];
};

function isSafeLink(value: string) {
  try {
    const url = new URL(value);
    return ["http:", "https:", "mailto:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function serializeEditor(editor: HTMLElement): unknown[] {
  const content: unknown[] = [];
  let nextKey = 0;
  const key = () => `editor-${nextKey++}`;

  function addImage(element: HTMLImageElement) {
    if (!isSafeLink(element.src) || !element.src.startsWith("https://")) return;
    content.push({
      _type: "image",
      _key: key(),
      asset: { url: element.src },
      alt: element.alt,
    });
  }

  function addTextBlock(
    nodes: Iterable<Node>,
    style: string,
    listItem?: "bullet" | "number",
  ) {
    let children: PortableTextSpan[] = [];
    let markDefs: { _type: "link"; _key: string; href: string }[] = [];

    function flush() {
      if (children.some((child) => child.text.trim())) {
        content.push({
          _type: "block",
          _key: key(),
          style,
          ...(listItem ? { listItem, level: 1 } : {}),
          markDefs,
          children,
        });
      }
      children = [];
      markDefs = [];
    }

    function visit(node: Node, marks: string[]) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (node.textContent) {
          children.push({
            _type: "span",
            _key: key(),
            text: node.textContent,
            marks,
          });
        }
        return;
      }
      if (!(node instanceof HTMLElement)) return;

      const tag = node.tagName.toLowerCase();
      if (tag === "img") {
        flush();
        addImage(node as HTMLImageElement);
        return;
      }
      if (tag === "br") {
        children.push({ _type: "span", _key: key(), text: "\n", marks });
        return;
      }

      let nextMarks = marks;
      if (tag === "strong" || tag === "b") nextMarks = [...marks, "strong"];
      if (tag === "em" || tag === "i") nextMarks = [...marks, "em"];
      if (tag === "u") nextMarks = [...marks, "underline"];
      if (tag === "s" || tag === "strike" || tag === "del") {
        nextMarks = [...marks, "strike-through"];
      }
      if (tag === "code") nextMarks = [...marks, "code"];
      if (tag === "a") {
        const href = node.getAttribute("href") ?? "";
        if (isSafeLink(href)) {
          const markKey = key();
          markDefs.push({ _type: "link", _key: markKey, href });
          nextMarks = [...marks, markKey];
        }
      }

      node.childNodes.forEach((child) => visit(child, nextMarks));
    }

    for (const node of nodes) visit(node, []);
    flush();
  }

  function visitTopLevel(node: Node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent?.trim()) addTextBlock([node], "normal");
      return;
    }
    if (!(node instanceof HTMLElement)) return;

    const tag = node.tagName.toLowerCase();
    if (tag === "img") {
      addImage(node as HTMLImageElement);
    } else if (tag === "ul" || tag === "ol") {
      node.querySelectorAll(":scope > li").forEach((item) => {
        const children = Array.from(item.childNodes).filter(
          (child) =>
            !(
              child instanceof HTMLUListElement ||
              child instanceof HTMLOListElement
            ),
        );
        addTextBlock(children, "normal", tag === "ul" ? "bullet" : "number");
      });
    } else if (tag === "li") {
      addTextBlock(node.childNodes, "normal", "bullet");
    } else {
      const styles: Record<string, string> = {
        h1: "h1",
        h2: "h2",
        h3: "h3",
        h4: "h4",
        blockquote: "blockquote",
      };
      addTextBlock(node.childNodes, styles[tag] ?? "normal");
    }
  }

  editor.childNodes.forEach(visitTopLevel);
  return content;
}

export default function RichTextEditor({
  initialHtml,
  onUploadStateChange,
  uploadFolder = "posts",
}: {
  initialHtml: string;
  onUploadStateChange: (uploading: boolean) => void;
  uploadFolder?: ImageUploadFolder;
}) {
  const editorRef = useRef<HTMLDivElement>(null);
  const bodyJsonRef = useRef<HTMLInputElement>(null);
  const bodyChangedRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function rememberSelection() {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (
      editor &&
      selection?.rangeCount &&
      editor.contains(selection.anchorNode) &&
      editor.contains(selection.focusNode)
    ) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange();
    }
  }

  function restoreSelection() {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const selection = window.getSelection();
    selection?.removeAllRanges();

    if (
      selection &&
      savedRangeRef.current &&
      editor.contains(savedRangeRef.current.commonAncestorContainer)
    ) {
      selection.addRange(savedRangeRef.current);
    } else {
      const range = document.createRange();
      range.selectNodeContents(editor);
      range.collapse(false);
      selection?.addRange(range);
    }
  }

  function syncContent() {
    if (!editorRef.current || !bodyJsonRef.current || !bodyChangedRef.current)
      return;
    bodyJsonRef.current.value = JSON.stringify(
      serializeEditor(editorRef.current),
    );
    bodyChangedRef.current.value = "true";
    rememberSelection();
  }

  function runCommand(command: string, value?: string) {
    const editor = editorRef.current;
    if (!editor) return;
    restoreSelection();
    const previousHtml = editor.innerHTML;
    document.execCommand(command, false, value);
    if (editor.innerHTML !== previousHtml) syncContent();
    else rememberSelection();
  }

  function handleFormatChange(event: React.ChangeEvent<HTMLSelectElement>) {
    const tag = event.target.value;
    if (tag) runCommand("formatBlock", `<${tag}>`);
    event.target.value = "";
  }

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file to upload.");
      return;
    }

    setUploading(true);
    onUploadStateChange(true);
    setError("");
    try {
      const src = await uploadImage(file, uploadFolder);
      const editor = editorRef.current;
      if (!editor) return;

      restoreSelection();
      const image = document.createElement("img");
      image.src = src;
      image.alt = window.prompt("Image description (optional)") ?? "";

      const selection = window.getSelection();
      const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
      if (range && editor.contains(range.commonAncestorContainer)) {
        range.deleteContents();
        range.insertNode(image);
        range.setStartAfter(image);
        range.collapse(true);
        selection?.removeAllRanges();
        selection?.addRange(range);
      } else {
        editor.append(image);
      }
      syncContent();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Image upload failed.",
      );
    } finally {
      setUploading(false);
      onUploadStateChange(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div
        className="admin-rich-toolbar flex flex-wrap gap-1 rounded border p-2"
        aria-label="Text formatting"
      >
        <select
          aria-label="Text style"
          defaultValue=""
          onMouseDown={rememberSelection}
          onChange={handleFormatChange}
          className="rounded border px-2 py-1"
        >
          <option value="" disabled>
            Paragraph style
          </option>
          <option value="p">Paragraph</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
          <option value="h4">Heading 4</option>
          <option value="blockquote">Quote</option>
        </select>
        {[
          ["bold", "Bold"],
          ["italic", "Italic"],
          ["underline", "Underline"],
          ["strikeThrough", "Strikethrough"],
          ["insertUnorderedList", "Bulleted list"],
          ["insertOrderedList", "Numbered list"],
        ].map(([command, label]) => (
          <button
            key={command}
            type="button"
            title={label}
            aria-label={label}
            onMouseDown={(event) => {
              event.preventDefault();
              rememberSelection();
            }}
            onClick={() => runCommand(command)}
            className="rounded border px-2 py-1"
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          title="Add link"
          onMouseDown={(event) => {
            event.preventDefault();
            rememberSelection();
          }}
          onClick={() => {
            const href = window.prompt("Enter a link URL");
            if (href && isSafeLink(href)) runCommand("createLink", href);
            else if (href) setError("Links must use http, https, or mailto.");
          }}
          className="rounded border px-2 py-1"
        >
          Link
        </button>
        <button
          type="button"
          title="Upload and insert image"
          onMouseDown={(event) => {
            event.preventDefault();
            rememberSelection();
          }}
          onClick={() => imageInputRef.current?.click()}
          disabled={uploading}
          className="rounded border px-2 py-1 disabled:opacity-50"
        >
          {uploading ? "Uploading image..." : "Image"}
        </button>
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="hidden"
          aria-label="Choose an image to upload"
        />
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={syncContent}
        onKeyUp={rememberSelection}
        onMouseUp={rememberSelection}
        onBlur={rememberSelection}
        dangerouslySetInnerHTML={{ __html: initialHtml }}
        className="min-h-72 whitespace-pre-wrap rounded border p-4 [&_h1]:my-4 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:my-3 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:my-2 [&_h3]:text-lg [&_h3]:font-bold [&_h4]:my-2 [&_h4]:font-bold [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_img]:my-3 [&_img]:h-auto [&_img]:max-w-full"
      />
      <input
        ref={bodyJsonRef}
        type="hidden"
        name="bodyJson"
        defaultValue="[]"
      />
      <input
        ref={bodyChangedRef}
        type="hidden"
        name="bodyChanged"
        defaultValue="false"
      />
      {error && (
        <p role="alert" className="admin-error">
          {error}
        </p>
      )}
    </div>
  );
}
