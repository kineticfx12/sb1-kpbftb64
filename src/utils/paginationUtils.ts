export interface ContentBlock {
  id: string;
  type: 'heading' | 'paragraph' | 'image' | 'divider' | 'list';
  data: {
    text?: string;
    level?: number;
    alignment?: 'left' | 'center' | 'right';
    url?: string;
    alt?: string;
    items?: string[];
    style?: 'ordered' | 'unordered';
    fontSize?: 'small' | 'medium' | 'large';
    fontWeight?: 'normal' | 'bold';
    fontStyle?: 'normal' | 'italic';
    textDecoration?: 'none' | 'underline';
    color?: string;
  };
}

export interface Page {
  pageNumber: number;
  blocks: ContentBlock[];
  isLocked: boolean;
  paragraphCount: number;
}

export interface PaginationResult {
  pages: Page[];
  totalPages: number;
  totalParagraphs: number;
}

// Enhanced pagination utility - distribute content across pages with 4 paragraphs max per page
export const paginationUtils = {
  // Split content blocks into pages (max 4 paragraphs per page)
  paginateContent: (contentBlocks: ContentBlock[], lockedFromPage?: number, memberType?: string): PaginationResult => {
    if (!contentBlocks || contentBlocks.length === 0) {
      return { pages: [], totalPages: 0, totalParagraphs: 0 };
    }

    // Process all blocks in their original order
    const blocksPerPage = 8; // Increased from 4 to accommodate more content per page
    const totalPages = Math.max(1, Math.ceil(contentBlocks.length / blocksPerPage));
    const pages: Page[] = [];
    const totalParagraphs = contentBlocks.filter(block => block.type === 'paragraph').length;
    
    // Create pages with blocks in their actual order
    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      const startIndex = (pageNum - 1) * blocksPerPage;
      const endIndex = Math.min(startIndex + blocksPerPage, contentBlocks.length);
      const pageBlocks = contentBlocks.slice(startIndex, endIndex);
      
      const isLocked = lockedFromPage && pageNum >= lockedFromPage && !paginationUtils.shouldBypassLock(memberType || 'regular');
      const paragraphCount = pageBlocks.filter(block => block.type === 'paragraph').length;
      
      pages.push({
        pageNumber: pageNum,
        blocks: pageBlocks,
        isLocked,
        paragraphCount
      });
    }

    return {
      pages,
      totalPages,
      totalParagraphs
    };
  },

  // Get content blocks from JSON string
  parseContentBlocks: (contentJson: string): ContentBlock[] => {
    try {
      const parsed = JSON.parse(contentJson);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  // Calculate estimated reading time
  calculateReadingTime: (contentBlocks: ContentBlock[]): number => {
    let wordCount = 0;
    
    contentBlocks.forEach(block => {
      if (block.type === 'paragraph' || block.type === 'heading') {
        const text = block.data.text || '';
        wordCount += text.split(' ').filter(word => word.length > 0).length;
      } else if (block.type === 'list' && block.data.items) {
        block.data.items.forEach(item => {
          wordCount += item.split(' ').filter(word => word.length > 0).length;
        });
      }
    });

    // Average reading speed: 200 words per minute
    return Math.max(1, Math.ceil(wordCount / 200));
  },

  // Get page preview text
  getPagePreview: (page: Page): string => {
    const textBlocks = page.blocks.filter(block => 
      block.type === 'paragraph' || block.type === 'heading'
    );
    
    if (textBlocks.length === 0) return 'Page content...';
    
    const firstText = textBlocks[0].data.text || '';
    return firstText.length > 50 ? `${firstText.substring(0, 50)}...` : firstText;
  },

  // Calculate optimal page distribution
  calculatePageDistribution: (contentBlocks: ContentBlock[]): {
    totalPages: number;
    paragraphsPerPage: number[];
    distribution: string;
  } => {
    const paragraphs = contentBlocks.filter(block => block.type === 'paragraph');
    const totalParagraphs = paragraphs.length;
    
    if (totalParagraphs === 0) {
      return {
        totalPages: 1,
        paragraphsPerPage: [0],
        distribution: 'No paragraphs'
      };
    }

    const pages = Math.ceil(totalParagraphs / 4);
    const paragraphsPerPage: number[] = [];
    
    for (let i = 0; i < pages; i++) {
      const remaining = totalParagraphs - (i * 4);
      paragraphsPerPage.push(Math.min(4, remaining));
    }

    const distribution = paragraphsPerPage.map((count, index) => 
      `Page ${index + 1}: ${count} paragraphs`
    ).join(', ');

    return {
      totalPages: pages,
      paragraphsPerPage,
      distribution
    };
  },

  // Check if user should see locked content based on role
  shouldBypassLock: (memberType: string): boolean => {
    const premiumRoles = ['pro', 'advance', 'priority', 'admin'];
    return premiumRoles.includes(memberType.toLowerCase());
  },

  // Get lock status for a specific page
  getPageLockStatus: (pageNumber: number, lockedFromPage: number, memberType: string): boolean => {
    // Premium members bypass all locks
    if (paginationUtils.shouldBypassLock(memberType)) {
      return false;
    }
    
    // Regular members see lock if page >= lockedFromPage
    return lockedFromPage > 0 && pageNumber >= lockedFromPage;
  }
};