"use client";

import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  FaBold,
  FaItalic,
  FaListOl,
  FaListUl,
  FaRedo,
  FaUnderline,
  FaUndo,
} from "react-icons/fa";

// WYSIWYG editor (TipTap). Uncontrolled: `value` is the starting HTML and
// every edit calls onChange; remount with a new `key` to reset it.
export default function RichTextEditor({
  value,
  onChange,
  id,
}: {
  value: string;
  onChange: (html: string) => void;
  id?: string;
}) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false, // avoid SSR hydration mismatches
    shouldRerenderOnTransaction: true, // keep toolbar "active" states fresh
    editorProps: {
      attributes: {
        class: "wd-rich-text min-h-[120px] p-3 outline-none",
        ...(id ? { id } : {}),
      },
    },
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? "" : editor.getHTML()),
  });
  return (
    <div className="wd-rich-text-editor rounded border border-neutral-300 bg-white">
      {editor && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const buttons = [
    {
      icon: <FaBold />,
      label: "Bold",
      active: editor.isActive("bold"),
      run: () => editor.chain().focus().toggleBold().run(),
    },
    {
      icon: <FaItalic />,
      label: "Italic",
      active: editor.isActive("italic"),
      run: () => editor.chain().focus().toggleItalic().run(),
    },
    {
      icon: <FaUnderline />,
      label: "Underline",
      active: editor.isActive("underline"),
      run: () => editor.chain().focus().toggleUnderline().run(),
    },
    {
      icon: <FaListUl />,
      label: "Bulleted list",
      active: editor.isActive("bulletList"),
      run: () => editor.chain().focus().toggleBulletList().run(),
    },
    {
      icon: <FaListOl />,
      label: "Numbered list",
      active: editor.isActive("orderedList"),
      run: () => editor.chain().focus().toggleOrderedList().run(),
    },
    {
      icon: <FaUndo />,
      label: "Undo",
      active: false,
      run: () => editor.chain().focus().undo().run(),
    },
    {
      icon: <FaRedo />,
      label: "Redo",
      active: false,
      run: () => editor.chain().focus().redo().run(),
    },
  ];
  return (
    <div className="flex flex-wrap gap-1 border-b border-neutral-200 bg-neutral-50 p-1">
      {buttons.map((b) => (
        <button
          key={b.label}
          type="button"
          title={b.label}
          aria-label={b.label}
          aria-pressed={b.active}
          onClick={b.run}
          className={`cursor-pointer rounded border-0 px-2 py-1 text-sm ${b.active ? "bg-neutral-300" : "bg-transparent hover:bg-neutral-200"}`}
        >
          {b.icon}
        </button>
      ))}
    </div>
  );
}
