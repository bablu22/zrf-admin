export const saveSelection = (): Range | null => {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) {
    return null;
  }
  return selection.getRangeAt(0).cloneRange();
};

export const restoreSelection = (range: Range | null) => {
  if (!range) return;
  
  const selection = window.getSelection();
  if (!selection) return;
  
  selection.removeAllRanges();
  selection.addRange(range);
};