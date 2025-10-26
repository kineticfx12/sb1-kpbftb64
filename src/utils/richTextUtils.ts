export interface TextSegment {
  id: string;
  text: string;
  formatting: {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    fontSize?: 'small' | 'medium' | 'large';
    color?: string;
  };
}

export interface RichTextData {
  segments: TextSegment[];
  alignment?: 'left' | 'center' | 'right';
}

export interface SelectionRange {
  start: number;
  end: number;
  selectedText: string;
}

// Rich text utility functions
export const richTextUtils = {
  // Convert plain text to rich text segments
  convertPlainToRich: (plainText: string, defaultFormatting?: any): RichTextData => {
    return {
      segments: [{
        id: `segment_${Date.now()}`,
        text: plainText,
        formatting: {
          bold: defaultFormatting?.fontWeight === 'bold',
          italic: defaultFormatting?.fontStyle === 'italic',
          underline: defaultFormatting?.textDecoration === 'underline',
          fontSize: defaultFormatting?.fontSize || 'medium',
          color: defaultFormatting?.color || '#475569'
        }
      }],
      alignment: defaultFormatting?.alignment || 'left'
    };
  },

  // Convert rich text back to plain text (for compatibility)
  convertRichToPlain: (richData: RichTextData): string => {
    return richData.segments.map(segment => segment.text).join('');
  },

  // Get text content from rich text with character positions
  getTextWithPositions: (richData: RichTextData): { text: string; positions: Array<{ segmentId: string; start: number; end: number }> } => {
    let text = '';
    const positions: Array<{ segmentId: string; start: number; end: number }> = [];
    
    richData.segments.forEach(segment => {
      const start = text.length;
      text += segment.text;
      const end = text.length;
      
      positions.push({
        segmentId: segment.id,
        start,
        end
      });
    });

    return { text, positions };
  },

  // Apply formatting to selected text range
  applyFormattingToSelection: (
    richData: RichTextData, 
    selectionStart: number, 
    selectionEnd: number, 
    formatType: 'bold' | 'italic' | 'underline',
    value?: boolean
  ): RichTextData => {
    if (selectionStart === selectionEnd) return richData; // No selection

    const { text, positions } = richTextUtils.getTextWithPositions(richData);
    const newSegments: TextSegment[] = [];
    
    richData.segments.forEach(segment => {
      const segmentPos = positions.find(p => p.segmentId === segment.id);
      if (!segmentPos) {
        newSegments.push(segment);
        return;
      }

      const segmentStart = segmentPos.start;
      const segmentEnd = segmentPos.end;

      // Check if selection overlaps with this segment
      if (selectionEnd <= segmentStart || selectionStart >= segmentEnd) {
        // No overlap, keep segment as is
        newSegments.push(segment);
        return;
      }

      // Calculate intersection
      const intersectionStart = Math.max(selectionStart, segmentStart);
      const intersectionEnd = Math.min(selectionEnd, segmentEnd);

      // Split segment into parts
      const beforeText = segment.text.substring(0, intersectionStart - segmentStart);
      const selectedText = segment.text.substring(intersectionStart - segmentStart, intersectionEnd - segmentStart);
      const afterText = segment.text.substring(intersectionEnd - segmentStart);

      // Add before part (if exists)
      if (beforeText) {
        newSegments.push({
          id: `${segment.id}_before`,
          text: beforeText,
          formatting: { ...segment.formatting }
        });
      }

      // Add selected part with new formatting
      if (selectedText) {
        const newFormatting = { ...segment.formatting };
        
        if (formatType === 'bold') {
          newFormatting.bold = value !== undefined ? value : !newFormatting.bold;
        } else if (formatType === 'italic') {
          newFormatting.italic = value !== undefined ? value : !newFormatting.italic;
        } else if (formatType === 'underline') {
          newFormatting.underline = value !== undefined ? value : !newFormatting.underline;
        }

        newSegments.push({
          id: `${segment.id}_selected`,
          text: selectedText,
          formatting: newFormatting
        });
      }

      // Add after part (if exists)
      if (afterText) {
        newSegments.push({
          id: `${segment.id}_after`,
          text: afterText,
          formatting: { ...segment.formatting }
        });
      }
    });

    return {
      ...richData,
      segments: richTextUtils.mergeAdjacentSegments(newSegments)
    };
  },

  // Merge adjacent segments with same formatting
  mergeAdjacentSegments: (segments: TextSegment[]): TextSegment[] => {
    if (segments.length <= 1) return segments;

    const merged: TextSegment[] = [];
    let current = segments[0];

    for (let i = 1; i < segments.length; i++) {
      const next = segments[i];
      
      // Check if formatting is identical
      if (richTextUtils.isFormattingEqual(current.formatting, next.formatting)) {
        // Merge with current
        current = {
          ...current,
          text: current.text + next.text
        };
      } else {
        // Push current and start new
        merged.push(current);
        current = next;
      }
    }
    
    merged.push(current);
    return merged;
  },

  // Check if two formatting objects are equal
  isFormattingEqual: (format1: TextSegment['formatting'], format2: TextSegment['formatting']): boolean => {
    return (
      format1.bold === format2.bold &&
      format1.italic === format2.italic &&
      format1.underline === format2.underline &&
      format1.fontSize === format2.fontSize &&
      format1.color === format2.color
    );
  },

  // Get formatting at cursor position
  getFormattingAtPosition: (richData: RichTextData, position: number): TextSegment['formatting'] => {
    const { positions } = richTextUtils.getTextWithPositions(richData);
    
    for (const pos of positions) {
      if (position >= pos.start && position < pos.end) {
        const segment = richData.segments.find(s => s.id === pos.segmentId);
        return segment?.formatting || {};
      }
    }

    // Default formatting if position not found
    return {
      bold: false,
      italic: false,
      underline: false,
      fontSize: 'medium',
      color: '#475569'
    };
  },

  // Render rich text as JSX elements
  renderRichText: (richData: RichTextData, className?: string): JSX.Element => {
    return (
      <div className={className} style={{ textAlign: richData.alignment || 'left' }}>
        {richData.segments.map((segment, index) => {
          const style: React.CSSProperties = {
            fontWeight: segment.formatting.bold ? 'bold' : 'normal',
            fontStyle: segment.formatting.italic ? 'italic' : 'normal',
            textDecoration: segment.formatting.underline ? 'underline' : 'none',
            fontSize: segment.formatting.fontSize === 'small' ? '14px' : 
                     segment.formatting.fontSize === 'large' ? '20px' : '16px',
            color: segment.formatting.color || '#475569'
          };

          return (
            <span key={segment.id} style={style}>
              {segment.text}
            </span>
          );
        })}
      </div>
    );
  },

  // Update text content while preserving formatting
  updateTextContent: (richData: RichTextData, newText: string): RichTextData => {
    const currentText = richTextUtils.convertRichToPlain(richData);
    
    if (newText === currentText) return richData;

    // If text is completely different, create new single segment
    if (newText.length === 0) {
      return {
        ...richData,
        segments: []
      };
    }

    // For now, if text changes significantly, create new segment with default formatting
    // In a more advanced implementation, we could try to preserve formatting
    const defaultFormatting = richData.segments[0]?.formatting || {
      bold: false,
      italic: false,
      underline: false,
      fontSize: 'medium',
      color: '#475569'
    };

    return {
      ...richData,
      segments: [{
        id: `segment_${Date.now()}`,
        text: newText,
        formatting: defaultFormatting
      }]
    };
  },

  // Check if selection has specific formatting
  hasSelectionFormatting: (richData: RichTextData, selectionStart: number, selectionEnd: number, formatType: 'bold' | 'italic' | 'underline'): boolean => {
    if (selectionStart === selectionEnd) return false;

    const { positions } = richTextUtils.getTextWithPositions(richData);
    
    // Check if all selected text has the formatting
    for (let pos = selectionStart; pos < selectionEnd; pos++) {
      const segmentPos = positions.find(p => pos >= p.start && pos < p.end);
      if (!segmentPos) continue;
      
      const segment = richData.segments.find(s => s.id === segmentPos.segmentId);
      if (!segment) continue;

      const hasFormat = formatType === 'bold' ? segment.formatting.bold :
                       formatType === 'italic' ? segment.formatting.italic :
                       formatType === 'underline' ? segment.formatting.underline :
                       false;

      if (!hasFormat) return false;
    }

    return true;
  }
};