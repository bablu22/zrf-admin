// utils/JoditLoader.ts
import React, { lazy, Suspense } from "react";

// একটি "No-Op" ফলব্যাক কম্পোনেন্ট তৈরি করুন
const FallbackEditor = () => <div>Loading editor...</div>;

// React.lazy ব্যবহার করে JoditEditor ডাইনামিকভাবে লোড করুন
// টাইপস্ক্রিপ্টকে বাইপাস করার জন্য 'as any' ব্যবহার করা হয়েছে
const JoditEditorComponent = lazy(() =>
  import("jodit-react")
    .then((module) => {
      // মডিউল থেকে সঠিক কম্পোনেন্টটি খুঁজে বের করুন
      // বেশিরভাগ ক্ষেত্রে, এটি একটি default export হয়
      if (module.default) {
        return { default: module.default };
      }
      // যদি default export না থাকে, তাহলে JoditEditor নামের export খুঁজুন
      if ((module as any).JoditEditor) {
        return { default: (module as any).JoditEditor };
      }
      // যদি কিছুই না পাওয়া যায়, তাহলে ফলব্যাক রিটার্ন করুন
      console.error("Could not find JoditEditor in jodit-react module");
      return { default: FallbackEditor };
    })
    .catch(() => {
      // ইম্পোর্ট ব্যর্থ হলে ফলব্যাক রিটার্ন করুন
      console.error("Failed to import jodit-react");
      return { default: FallbackEditor };
    })
);

// JoditEditor কম্পোনেন্টটি Suspense দিয়ে মোড়ানো
export const JoditEditor = (props: any) => (
  <Suspense fallback={<FallbackEditor />}>
    <JoditEditorComponent {...props} />
  </Suspense>
);

// একটি কাস্টম হুক তৈরি করার দরকার নেই, আমরা সরাসরি কম্পোনেন্টটি ব্যবহার করতে পারি
export default JoditEditor;
