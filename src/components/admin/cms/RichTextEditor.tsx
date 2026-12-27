"use client";

import * as React from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import {
  Bold,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
} from "lucide-react";
import { MediaPickerModal, type MediaPickerItem } from "./MediaPickerModal";
import { cn } from "@/lib/cn";

export interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  mediaItems?: MediaPickerItem[];
  lang?: string;
}

export function RichTextEditor({
  value,
  onChange,
  mediaItems = [],
  lang = "en",
}: RichTextEditorProps) {
  const [pickerOpen, setPickerOpen] = React.useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        // Configured below.
        link: false,
      }),
      LinkExtension.configure({
        openOnClick: false,
      }),
      ImageExtension,
    ],
    content: value,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
    editorProps: {
      attributes: {
        lang,
        class:
          "prose prose-sm max-w-none min-h-48 px-4 py-3 text-dark-espresso focus:outline-none",
      },
    },
  });

  React.useEffect(() => {
    if (!editor) return;
    if (editor.getHTML() !== value) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  if (!editor) {
    return (
      <div className="border-warm-ivory-border bg-warm-ivory-soft text-dark-espresso-muted min-h-48 rounded-sm border p-4 text-sm">
        Loading editor...
      </div>
    );
  }

  const addLink = () => {
    const current = String(editor.getAttributes("link").href ?? "");
    const answer = window.prompt(
      "Enter the link address. Leave it empty to remove the link.",
      current
    );
    if (answer === null) return;
    const address = answer.trim();
    if (!address) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    // "example.com" alone would be read as a page of this website.
    const href = /^(https?:|mailto:|\/|#)/i.test(address)
      ? address
      : address.includes("@")
        ? `mailto:${address}`
        : `https://${address}`;
    editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
  };

  const btnClass = (active: boolean) =>
    cn(
      "inline-flex min-h-9 min-w-9 items-center justify-center rounded-sm px-2 text-xs font-medium cursor-pointer",
      active
        ? "bg-royal-wine text-warm-ivory"
        : "text-dark-espresso hover:bg-warm-ivory-muted"
    );

  return (
    <div className="border-warm-ivory-border bg-warm-ivory-soft rounded-sm border">
      <div className="border-warm-ivory-border flex flex-wrap gap-1 border-b p-2">
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          aria-label="Heading 2"
          className={btnClass(editor.isActive("heading", { level: 2 }))}
        >
          <Heading2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          aria-label="Heading 3"
          className={btnClass(editor.isActive("heading", { level: 3 }))}
        >
          <Heading3 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          aria-label="Bold"
          className={btnClass(editor.isActive("bold"))}
        >
          <Bold className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          aria-label="Italic"
          className={btnClass(editor.isActive("italic"))}
        >
          <Italic className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          aria-label="Bullet list"
          className={btnClass(editor.isActive("bulletList"))}
        >
          <List className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          aria-label="Ordered list"
          className={btnClass(editor.isActive("orderedList"))}
        >
          <ListOrdered className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={addLink}
          aria-label="Insert link"
          className={btnClass(editor.isActive("link"))}
        >
          <Link2 className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          aria-label="Insert image from library"
          className={btnClass(false)}
        >
          <ImageIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <EditorContent editor={editor} />

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        items={mediaItems}
        onSelect={(item) => {
          editor
            .chain()
            .focus()
            .setImage({
              src: item.url,
              alt: item.altText.en || item.caption || "",
            })
            .run();
        }}
      />
    </div>
  );
}
