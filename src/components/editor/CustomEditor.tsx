"use client";

import { useRef, useEffect, useState } from "react";
import EditorToolbar from "./EditorToolbar";
import "./editor-styles.css";

type Props = {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
};

export default function CustomEditor({
  value,
  onChange,
  placeholder = "Start typing here...",
}: any) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  // Update content when value prop changes
  useEffect(() => {
    if (editorRef.current && value !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    onChange(target.innerHTML);
  };

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);

  // Prevent form submission on Enter
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      document.execCommand("insertHTML", false, "<br><br>");
    }
  };

  return (
    <div className="editor-wrapper">
      <div className={`editor-container ${isFocused ? "editor-focused" : ""}`}>
        <EditorToolbar editorRef={editorRef} />

        <div className="editor-content-area">
          <div
            ref={editorRef}
            contentEditable
            className="editor-content"
            onInput={handleInput}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            suppressContentEditableWarning
          />

          {/* Placeholder */}
          {(!value || value === "<p><br></p>" || value === "<br>") && (
            <div className="editor-placeholder">{placeholder}</div>
          )}
        </div>

        {/* Character counter */}
        <div className="editor-status-bar">
          <span>Characters: {value.replace(/<[^>]*>/g, "").length}</span>
          <span>
            Words:{" "}
            {
              value
                .replace(/<[^>]*>/g, "")
                .trim()
                .split(/\s+/)
                .filter((w: any) => w).length
            }
          </span>
        </div>
      </div>
    </div>
  );
}
