import React from 'react';
import { WeeklyOutlook, DailyOutlook, MarketResearch, Module } from '../../lib/supabase';
import ResourceViewer from './ResourceViewer.tsx';

interface OutlookViewerProps {
  outlook: WeeklyOutlook | DailyOutlook | MarketResearch | Module;
  onBack: () => void;
  category: 'weekly' | 'daily' | 'research' | 'modules';
  memberType?: 'regular' | 'pro' | 'advance' | 'priority' | 'admin';
}

const OutlookViewer: React.FC<OutlookViewerProps> = ({ 
  outlook, 
  onBack, 
  category, 
  memberType = 'regular' 
}) => {
  return (
    <ResourceViewer
      resource={outlook}
      onBack={onBack}
      category={category}
      memberType={memberType}
    />
  );
};

export default OutlookViewer;