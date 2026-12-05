"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { saveSelection, restoreSelection } from "./useEditorSelection";

import {
  Bold, 
  Italic, 
  Underline, 
  Strikethrough,
  AlignLeft,
  AlignCenter, 
  AlignRight, 
  AlignJustify,
  List, 
  ListOrdered,
  Link, 
  Image as ImageIcon, 
  Quote, 
  Undo, 
  Redo,
  Heading1,
  Heading2,
  Subscript,
  Superscript,
  Code,
  Palette,
  Type,
  Minus,
  Table,
  ChevronDown,
  Type as TextIcon,
  Indent,
  Outdent,
  RemoveFormatting
} from "lucide-react";
import "./editor-styles.css";
import { uploadToCloudinary } from "@/utils/cloudinaryUpload";

type Props = {
  editorRef: React.RefObject<HTMLDivElement>;
};

export default function EditorToolbar({ editorRef }: Props) {
  const savedRange = useRef<Range | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [activeFormat, setActiveFormat] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const exec = useCallback((command: string, value?: string) => {
    if (editorRef.current) {
      editorRef.current.focus();
      restoreSelection(savedRange.current);
      document.execCommand(command, false, value);
    }
    setActiveDropdown(null);
  }, [editorRef]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    savedRange.current = saveSelection();
  }, []);

  const handleButtonClick = useCallback((e: React.MouseEvent, command: string, value?: string) => {
    e.preventDefault();
    e.stopPropagation();
    exec(command, value);
    
    // Update active format state
    if (['bold', 'italic', 'underline', 'strikethrough'].includes(command)) {
      setActiveFormat(command === activeFormat ? null : command);
    }
  }, [exec, activeFormat]);

  const handleDropdownToggle = useCallback((e: React.MouseEvent, dropdown: string) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveDropdown(activeDropdown === dropdown ? null : dropdown);
  }, [activeDropdown]);

  const uploadImage = useCallback(async (file: File) => {
    if (!file) return;
    
    setIsUploading(true);
    try {
      console.log("Starting image upload:", file.name, file.type, file.size);
      
      // Validate file
      if (!file.type.startsWith('image/')) {
        throw new Error('Please select an image file');
      }
      
      // Show loading indicator
      const loadingHTML = `<div style="background:#f3f4f6;padding:20px;text-align:center;border-radius:8px;margin:16px 0;">
        <p style="margin:0;color:#6b7280;">Uploading image...</p>
      </div>`;
      exec("insertHTML", loadingHTML);
      
      // Upload to Cloudinary
      const url = await uploadToCloudinary(file);
      console.log("Image uploaded successfully:", url);
      
      // Replace loading indicator with actual image
      const imageHTML = `<img src="${url}" alt="Uploaded image" style="max-width:100%;height:auto;border-radius:8px;margin:16px 0;box-shadow:0 2px 8px rgba(0,0,0,0.1);" />`;
      
      // Get current selection and replace
      if (editorRef.current) {
        editorRef.current.focus();
        restoreSelection(savedRange.current);
        
        // Remove the loading HTML and insert image
        document.execCommand('insertHTML', false, imageHTML);
      }
      
    } catch (error: any) {
      console.error("Image upload failed:", error);
      alert(error.message || "Failed to upload image. Please try again.");
      
      // Remove loading indicator
      if (editorRef.current) {
        exec("undo"); // Remove the loading indicator
      }
    } finally {
      setIsUploading(false);
    }
  }, [exec, editorRef]);

  // Fix: Separate file input trigger function
  const triggerFileInput = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    handleMouseDown(e);
    
    // Clear previous file input to allow selecting same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    
    // Trigger file input click
    fileInputRef.current?.click();
  }, [handleMouseDown]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadImage(file);
    }
    // Reset input to allow uploading same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [uploadImage]);

  const handleLinkInsert = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = prompt("Enter URL:", "https://");
    if (url) {
      exec("createLink", url);
    }
  }, [exec]);

  const handleHeading = useCallback((e: React.MouseEvent, level: number) => {
    e.preventDefault();
    e.stopPropagation();
    exec("formatBlock", `<h${level}>`);
  }, [exec]);

  const handleFontSize = useCallback((e: React.MouseEvent, size: string) => {
    e.preventDefault();
    e.stopPropagation();
    exec("fontSize", size);
  }, [exec]);

  const handleColor = useCallback((e: React.MouseEvent, color: string, type: 'color' | 'backgroundColor') => {
    e.preventDefault();
    e.stopPropagation();
    exec(type === 'color' ? 'foreColor' : 'backColor', color);
  }, [exec]);

  const handleClearFormatting = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    exec("removeFormat");
    setActiveFormat(null);
  }, [exec]);

  const handleInsertTable = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const rows = prompt("Enter number of rows (1-10):", "3");
    const cols = prompt("Enter number of columns (1-10):", "3");
    
    if (rows && cols) {
      const numRows = parseInt(rows) || 3;
      const numCols = parseInt(cols) || 3;
      
      let tableHTML = '<table style="width:100%;border-collapse:collapse;margin:16px 0;border:1px solid #e5e7eb;">';
      tableHTML += '<thead><tr>';
      for (let j = 0; j < numCols; j++) {
        tableHTML += `<th style="border:1px solid #e5e7eb;padding:8px;background:#f9fafb;font-weight:600;">Header ${j + 1}</th>`;
      }
      tableHTML += '</tr></thead><tbody>';
      
      for (let i = 0; i < numRows; i++) {
        tableHTML += '<tr>';
        for (let j = 0; j < numCols; j++) {
          tableHTML += `<td style="border:1px solid #e5e7eb;padding:8px;min-width:60px;">Cell ${i + 1}-${j + 1}</td>`;
        }
        tableHTML += '</tr>';
      }
      tableHTML += '</tbody></table>';
      
      exec("insertHTML", tableHTML);
    }
  }, [exec]);

  const fontSizes = ["12", "14", "16", "18", "20", "24", "28", "32"];
  const colors = [
    "#000000", "#dc2626", "#ea580c", "#16a34a", 
    "#0891b2", "#2563eb", "#7c3aed", "#db2777",
    "#4b5563", "#6b7280", "#9ca3af", "#d1d5db"
  ];

  return (
    <div 
      ref={dropdownRef}
      className="editor-toolbar"
      onMouseDown={handleMouseDown}
    >
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* History */}
      <div className="editor-toolbar-group">
        <button
          type="button"
          className="editor-toolbar-btn"
          title="Undo"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "undo")}
        >
          <Undo size={16} />
        </button>
        
        <button
          type="button"
          className="editor-toolbar-btn"
          title="Redo"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "redo")}
        >
          <Redo size={16} />
        </button>
      </div>

      <div className="editor-toolbar-separator"></div>

      {/* Headings and Format */}
      <div className="editor-toolbar-group">
        <div className="editor-dropdown">
          <button
            type="button"
            className="editor-toolbar-btn"
            title="Text Format"
            onClick={(e) => handleDropdownToggle(e, "format")}
          >
            <TextIcon size={16} />
            <ChevronDown size={12} />
          </button>
          
          {activeDropdown === "format" && (
            <div className="editor-dropdown-menu">
              <button
                className="editor-dropdown-item"
                onClick={(e) => handleHeading(e, 1)}
              >
                <Heading1 size={14} /> Heading 1
              </button>
              <button
                className="editor-dropdown-item"
                onClick={(e) => handleHeading(e, 2)}
              >
                <Heading2 size={14} /> Heading 2
              </button>
              <button
                className="editor-dropdown-item"
                onClick={(e) => handleButtonClick(e, "formatBlock", "<p>")}
              >
                Normal Text
              </button>
              <button
                className="editor-dropdown-item"
                onClick={(e) => handleButtonClick(e, "formatBlock", "<pre>")}
              >
                <Code size={14} /> Code Block
              </button>
            </div>
          )}
        </div>

        <div className="editor-dropdown">
          <button
            type="button"
            className="editor-toolbar-btn"
            title="Font Size"
            onClick={(e) => handleDropdownToggle(e, "fontSize")}
          >
            <Type size={16} />
            <ChevronDown size={12} />
          </button>
          
          {activeDropdown === "fontSize" && (
            <div className="editor-dropdown-menu font-size-menu">
              {fontSizes.map(size => (
                <button
                  key={size}
                  className="editor-dropdown-item"
                  onClick={(e) => handleFontSize(e, size)}
                >
                  {size}px
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="editor-toolbar-separator"></div>

      {/* Text formatting */}
      <div className="editor-toolbar-group">
        <button
          type="button"
          className={`editor-toolbar-btn ${activeFormat === 'bold' ? 'active' : ''}`}
          title="Bold"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "bold")}
        >
          <Bold size={16} />
        </button>
        
        <button
          type="button"
          className={`editor-toolbar-btn ${activeFormat === 'italic' ? 'active' : ''}`}
          title="Italic"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "italic")}
        >
          <Italic size={16} />
        </button>
        
        <button
          type="button"
          className={`editor-toolbar-btn ${activeFormat === 'underline' ? 'active' : ''}`}
          title="Underline"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "underline")}
        >
          <Underline size={16} />
        </button>

        <button
          type="button"
          className={`editor-toolbar-btn ${activeFormat === 'strikethrough' ? 'active' : ''}`}
          title="Strikethrough"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "strikethrough")}
        >
          <Strikethrough size={16} />
        </button>
      </div>

      <div className="editor-toolbar-separator"></div>

      {/* Colors */}
      <div className="editor-toolbar-group">
        <div className="editor-dropdown">
          <button
            type="button"
            className="editor-toolbar-btn"
            title="Text Color"
            onClick={(e) => handleDropdownToggle(e, "textColor")}
          >
            <Palette size={16} />
            <div className="color-indicator" style={{ backgroundColor: '#000000' }} />
          </button>
          {activeDropdown === "textColor" && (
            <div className="editor-dropdown-menu color-picker">
              <div className="color-grid">
                {colors.map(color => (
                  <button
                    key={color}
                    onClick={(e) => handleColor(e, color, 'color')}
                    className="color-swatch"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              <input 
                type="color" 
                onChange={(e) => {
                  handleColor(e as any, e.target.value, 'color');
                  setActiveDropdown(null);
                }}
                className="custom-color-input"
              />
            </div>
          )}
        </div>

        <div className="editor-dropdown">
          <button
            type="button"
            className="editor-toolbar-btn"
            title="Background Color"
            onClick={(e) => handleDropdownToggle(e, "bgColor")}
          >
            <div className="color-indicator bg-color" />
          </button>
          {activeDropdown === "bgColor" && (
            <div className="editor-dropdown-menu color-picker">
              <div className="color-grid">
                {colors.map(color => (
                  <button
                    key={color}
                    onClick={(e) => handleColor(e, color, 'backgroundColor')}
                    className="color-swatch"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                ))}
              </div>
              <input 
                type="color" 
                onChange={(e) => {
                  handleColor(e as any, e.target.value, 'backgroundColor');
                  setActiveDropdown(null);
                }}
                className="custom-color-input"
              />
            </div>
          )}
        </div>
      </div>

      <div className="editor-toolbar-separator"></div>

      {/* Alignment */}
      <div className="editor-toolbar-group">
        <button
          type="button"
          className="editor-toolbar-btn"
          title="Align Left"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "justifyLeft")}
        >
          <AlignLeft size={16} />
        </button>
        
        <button
          type="button"
          className="editor-toolbar-btn"
          title="Align Center"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "justifyCenter")}
        >
          <AlignCenter size={16} />
        </button>
        
        <button
          type="button"
          className="editor-toolbar-btn"
          title="Align Right"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "justifyRight")}
        >
          <AlignRight size={16} />
        </button>
        
        <button
          type="button"
          className="editor-toolbar-btn"
          title="Justify"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "justifyFull")}
        >
          <AlignJustify size={16} />
        </button>
      </div>

      <div className="editor-toolbar-separator"></div>

      {/* Lists and Indent */}
      <div className="editor-toolbar-group">
        <button
          type="button"
          className="editor-toolbar-btn"
          title="Bulleted List"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "insertUnorderedList")}
        >
          <List size={16} />
        </button>
        
        <button
          type="button"
          className="editor-toolbar-btn"
          title="Numbered List"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "insertOrderedList")}
        >
          <ListOrdered size={16} />
        </button>

        <button
          type="button"
          className="editor-toolbar-btn"
          title="Increase Indent"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "indent")}
        >
          <Indent size={16} />
        </button>
        
        <button
          type="button"
          className="editor-toolbar-btn"
          title="Decrease Indent"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "outdent")}
        >
          <Outdent size={16} />
        </button>
      </div>

      <div className="editor-toolbar-separator"></div>

      {/* Special Elements - FIXED IMAGE UPLOAD */}
      <div className="editor-toolbar-group">
        <button
          type="button"
          className="editor-toolbar-btn"
          title="Insert Link"
          onMouseDown={handleMouseDown}
          onClick={handleLinkInsert}
        >
          <Link size={16} />
        </button>

        {/* FIXED: Image Upload Button */}
        <button
          type="button"
          className="editor-toolbar-btn relative"
          title={isUploading ? "Uploading..." : "Insert Image"}
          onMouseDown={handleMouseDown}
          onClick={triggerFileInput}
          disabled={isUploading}
        >
          {isUploading ? (
            <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
          ) : (
            <ImageIcon size={16} />
          )}
        </button>

        <button
          type="button"
          className="editor-toolbar-btn"
          title="Insert Horizontal Line"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "insertHorizontalRule")}
        >
          <Minus size={16} />
        </button>

        <button
          type="button"
          className="editor-toolbar-btn"
          title="Blockquote"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "formatBlock", "<blockquote>")}
        >
          <Quote size={16} />
        </button>

        <button
          type="button"
          className="editor-toolbar-btn"
          title="Insert Table"
          onMouseDown={handleMouseDown}
          onClick={handleInsertTable}
        >
          <Table size={16} />
        </button>
      </div>

      <div className="editor-toolbar-separator"></div>

      {/* Superscript/Subscript and Clear Format */}
      <div className="editor-toolbar-group">
        <button
          type="button"
          className="editor-toolbar-btn"
          title="Superscript"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "superscript")}
        >
          <Superscript size={16} />
        </button>
        
        <button
          type="button"
          className="editor-toolbar-btn"
          title="Subscript"
          onMouseDown={handleMouseDown}
          onClick={(e) => handleButtonClick(e, "subscript")}
        >
          <Subscript size={16} />
        </button>

        <button
          type="button"
          className="editor-toolbar-btn"
          title="Clear Formatting"
          onMouseDown={handleMouseDown}
          onClick={handleClearFormatting}
        >
          <RemoveFormatting size={16} />
        </button>
      </div>

      {/* Mobile menu for small screens */}
      {/* <div className="lg:hidden ml-auto">
        <div className="editor-dropdown">
          <button
            type="button"
            className="editor-toolbar-btn"
            title="More Options"
            onClick={(e) => handleDropdownToggle(e, "mobileMenu")}
          >
            ⋯
          </button>
          
          {activeDropdown === "mobileMenu" && (
            <div className="editor-dropdown-menu" style={{ right: 0, left: 'auto' }}>
              <button className="editor-dropdown-item" onClick={handleLinkInsert}>
                <Link size={14} /> Insert Link
              </button>
              <button className="editor-dropdown-item" onClick={triggerFileInput}>
                <ImageIcon size={14} /> Insert Image
              </button>
              <button className="editor-dropdown-item" onClick={(e) => handleButtonClick(e, "insertHorizontalRule")}>
                <Minus size={14} /> Horizontal Line
              </button>
              <button className="editor-dropdown-item" onClick={(e) => handleButtonClick(e, "formatBlock", "<blockquote>")}>
                <Quote size={14} /> Quote
              </button>
              <button className="editor-dropdown-item" onClick={handleInsertTable}>
                <Table size={14} /> Insert Table
              </button>
            </div>
          )}
        </div>
      </div> */}
    </div>
  );
}