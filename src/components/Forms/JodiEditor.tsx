import React, { useRef } from "react";
import { Controller, useFormContext } from "react-hook-form";
import { joditConfig } from "@/config";
import { JoditEditor } from "@/utils/JoditLoader"; // নতুন লোডার থেকে ইম্পোর্ট করুন

interface BNPEditorProps {
  name: string;
  label?: string;
}

const BNPEditor: React.FC<BNPEditorProps> = ({ name, label }) => {
  const { control } = useFormContext();
  const editorRef = useRef<any>(null);

  // আপনার joditConfig এখানে ব্যবহার করুন
  const config = {
    ...joditConfig,
  };

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange, onBlur, value } }) => (
        <div>
          {label && <label>{label}</label>}
          <JoditEditor
            ref={editorRef}
            value={value || ""}
            config={config}
            onBlur={(newContent: string) => {
              onBlur();
              onChange(newContent);
            }}
            onChange={(newContent: string) => {
              onChange(newContent);
            }}
          />
        </div>
      )}
    />
  );
};

export default BNPEditor;
