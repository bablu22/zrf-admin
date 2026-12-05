export const joditConfig = {
  uploader: {
    url: `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'hatgjolc'}/image/upload`,
    format: 'json',
    
    prepareData: function(formData: any) {
      const file = formData.getAll('files[0]')[0];
      if (!file) {
        throw new Error('No file selected');
      }
      
      // Clear existing data
      for (let key of formData.keys()) {
        formData.delete(key);
      }
      
      formData.append('file', file);
      formData.append('upload_preset', 'zrf-foundation');
      
      return formData;
    },
    
    isSuccess: (resp: any) => resp && resp.secure_url,
    
    getMessage: (resp: any) => resp.message || 'Upload successful',
    
    process: (resp: any) => {
      if (!resp.secure_url) {
        return {
          error: resp.error?.message || 'Upload failed',
          message: resp.error?.message || 'Upload failed',
        };
      }
      
      return {
        files: [resp.secure_url],
        path: resp.secure_url,
        baseurl: '',
        error: 0,
        message: 'Upload successful'
      };
    },
    
    defaultHandlerSuccess: function(this: any, resp: any) {
      if (resp.files && resp.files.length > 0) {
        const imageUrl = resp.files[0];
        
        // 'this' should be the Jodit instance
        if (this && this.selection) {
          this.selection.insertImage(imageUrl, undefined, 250);
        }
      }
    },
    
    error: (e: Error) => {
      console.error('Upload error:', e.message);
    }
  },
  
  height: 500,
  toolbarAdaptive: false,
  spellcheck: false,
  disablePlugins: ['speechRecognition'],
  enableDragAndDropFileToEditor: true,
  imageDefaultWidth: 250,
  imageProcessor: {
    replaceRelativeUrls: true
  },
  
  // Add these additional settings
  showCharsCounter: false,
  showWordsCounter: false,
  showXPathInStatusbar: false,
  askBeforePasteHTML: false,
  askBeforePasteFromWord: false,
  buttons: [
    'source', '|',
    'bold', 'italic', 'underline', 'strikethrough', '|',
    'ul', 'ol', '|',
    'font', 'fontsize', 'brush', 'paragraph', '|',
    'image', 'table', 'link', '|',
    'align', 'undo', 'redo', '|',
    'hr', 'eraser', 'copyformat', '|',
    'fullsize', 'print', 'about'
  ]
};