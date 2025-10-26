import React from 'react';
import { FileText, Download, ExternalLink, BookOpen, Video, FileImage } from 'lucide-react';

interface Resource {
  id: string;
  title: string;
  description: string;
  type: 'pdf' | 'video' | 'link' | 'image';
  url: string;
  size?: string;
  date: string;
}

const ResourcesSection: React.FC = () => {
  const resources: Resource[] = [
    {
      id: '1',
      title: 'Weekly Market Outlook - January 2025',
      description: 'Comprehensive analysis of market trends, key levels, and trading opportunities for the upcoming week.',
      type: 'pdf',
      url: '#',
      size: '2.4 MB',
      date: '2025-01-20'
    },
    {
      id: '2',
      title: 'Gold Trading Strategy Guide',
      description: 'Complete guide to trading XAUUSD with proven strategies and risk management techniques.',
      type: 'pdf',
      url: '#',
      size: '1.8 MB',
      date: '2025-01-15'
    },
    {
      id: '3',
      title: 'Support & Resistance Masterclass',
      description: 'Learn how to identify and trade key support and resistance levels like a professional trader.',
      type: 'video',
      url: '#',
      date: '2025-01-10'
    },
    {
      id: '4',
      title: 'Risk Management Calculator',
      description: 'Excel spreadsheet to calculate position sizes, risk-reward ratios, and manage your trading capital.',
      type: 'link',
      url: '#',
      date: '2025-01-05'
    },
    {
      id: '5',
      title: 'Market Structure Analysis',
      description: 'Visual guide showing how to read market structure and identify trend changes.',
      type: 'image',
      url: '#',
      size: '856 KB',
      date: '2025-01-01'
    },
    {
      id: '6',
      title: 'Forex Economic Calendar',
      description: 'Stay updated with important economic events that impact currency markets.',
      type: 'link',
      url: 'https://www.forexfactory.com/calendar',
      date: '2024-12-30'
    }
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return FileText;
      case 'video':
        return Video;
      case 'image':
        return FileImage;
      case 'link':
        return ExternalLink;
      default:
        return BookOpen;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'pdf':
        return 'from-red-500 to-red-600';
      case 'video':
        return 'from-purple-500 to-purple-600';
      case 'image':
        return 'from-green-500 to-green-600';
      case 'link':
        return 'from-blue-500 to-blue-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const handleDownload = (resource: Resource) => {
    if (resource.type === 'link') {
      window.open(resource.url, '_blank');
    } else {
      // In a real app, this would trigger the actual download
      console.log(`Downloading ${resource.title}`);
    }
  };

  return (
    <div className="space-y-8 p-4 md:p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Resources</h1>
        <p className="text-slate-400">Access exclusive trading materials, guides, and tools</p>
      </div>

      {/* Resource Categories */}
      <div className="flex flex-wrap gap-4 mb-8">
        <button className="bg-cyan-500/20 text-cyan-400 px-4 py-2 rounded-xl font-medium border border-cyan-500/30">
          All Resources
        </button>
        <button className="bg-slate-800/50 text-slate-400 hover:text-white px-4 py-2 rounded-xl font-medium transition-colors duration-300">
          PDF Guides
        </button>
        <button className="bg-slate-800/50 text-slate-400 hover:text-white px-4 py-2 rounded-xl font-medium transition-colors duration-300">
          Video Tutorials
        </button>
        <button className="bg-slate-800/50 text-slate-400 hover:text-white px-4 py-2 rounded-xl font-medium transition-colors duration-300">
          Tools & Links
        </button>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {resources.map((resource) => {
          const IconComponent = getIcon(resource.type);
          const colorClass = getTypeColor(resource.type);
          
          return (
            <div
              key={resource.id}
              className="group bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 hover:bg-slate-800/60 hover:border-slate-600/50 transition-all duration-300"
            >
              {/* Resource Header */}
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 bg-gradient-to-r ${colorClass} rounded-xl flex items-center justify-center`}>
                  <IconComponent className="w-6 h-6 text-white" />
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium uppercase ${
                    resource.type === 'pdf' ? 'bg-red-500/20 text-red-400' :
                    resource.type === 'video' ? 'bg-purple-500/20 text-purple-400' :
                    resource.type === 'image' ? 'bg-green-500/20 text-green-400' :
                    'bg-blue-500/20 text-blue-400'
                  }`}>
                    {resource.type}
                  </span>
                </div>
              </div>

              {/* Resource Content */}
              <div className="mb-6">
                <h3 className="text-lg font-bold text-white mb-2 group-hover:text-cyan-100 transition-colors duration-300">
                  {resource.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed group-hover:text-slate-300 transition-colors duration-300">
                  {resource.description}
                </p>
              </div>

              {/* Resource Meta */}
              <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                <span>{new Date(resource.date).toLocaleDateString()}</span>
                {resource.size && <span>{resource.size}</span>}
              </div>

              {/* Download/Access Button */}
              <button
                onClick={() => handleDownload(resource)}
                className={`w-full bg-gradient-to-r ${colorClass} hover:shadow-lg hover:shadow-${resource.type === 'pdf' ? 'red' : resource.type === 'video' ? 'purple' : resource.type === 'image' ? 'green' : 'blue'}-500/25 text-white font-medium py-3 px-4 rounded-xl transition-all duration-300 hover:transform hover:scale-105 flex items-center justify-center gap-2`}
              >
                {resource.type === 'link' ? (
                  <>
                    <ExternalLink className="w-4 h-4" />
                    Open Link
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    Download
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Additional Resources */}
      <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6">
        <h2 className="text-xl font-bold text-white mb-6">Need More Resources?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-800/30 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-3">VIP Resources</h3>
            <p className="text-slate-400 text-sm mb-4">
              Upgrade to VIP membership to access premium trading materials, exclusive webinars, and advanced strategies.
            </p>
            <button className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-300 hover:to-orange-400 text-black font-medium py-2 px-4 rounded-xl transition-all duration-300">
              Upgrade to VIP
            </button>
          </div>
          
          <div className="bg-slate-800/30 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-3">Request Resources</h3>
            <p className="text-slate-400 text-sm mb-4">
              Can't find what you're looking for? Contact our team to request specific trading materials or guides.
            </p>
            <button className="bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white font-medium py-2 px-4 rounded-xl transition-all duration-300">
              Contact Support
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResourcesSection;