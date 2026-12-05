import React from 'react';
import { IconButton } from '@mui/material';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';

interface DragHandleProps {
  dragHandleProps: any;
}

const DragHandle: React.FC<DragHandleProps> = ({ dragHandleProps }) => {
  return (
    <IconButton {...dragHandleProps} size="small" sx={{ cursor: 'move' }}>
      <DragIndicatorIcon />
    </IconButton>
  );
};

export default DragHandle;
