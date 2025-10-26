import React, { useState } from 'react';
import { Send, Mail, MessageSquare, Headphones } from 'lucide-react';
import { supabase } from '../lib/supabase';
import '../styles/dashboardv2.css';

const DashboardV2Support: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    destination: 'Email',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const userEmail = localStorage.getItem('userEmail');
      if (!userEmail) return;

      const { data: member } = await supabase
        .from('members')
        .select('id')
        .eq('email', userEmail)
        .single();

      if (!member) return;

      const { error } = await supabase
        .from('support_tickets')
        .insert([{
          user_id: member.id,
          name: formData.name,
          email: formData.email,
          message: formData.message,
          destination: formData.destination,
          status: 'Open',
        }]);

      if (error) throw error;

      setSubmitSuccess(true);
      setFormData({ name: '', email: '', message: '', destination: 'Email' });

      setTimeout(() => setSubmitSuccess(false), 3000);
    } catch (error) {
      console.error('Error submitting support ticket:', error);
      alert('Failed to submit support ticket. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 v2-animate-fade">
      <div>
        <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-800">Support Team</h1>
        <p className="text-sm sm:text-base text-slate-600 mt-1">Get help from our dedicated support team</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="v2-glass-card">
          <h3 className="text-base sm:text-lg font-semibold text-slate-800 mb-3 sm:mb-4 flex items-center gap-2">
            <Headphones className="w-4 h-4 sm:w-5 sm:h-5" />
            Contact Support
          </h3>

          {submitSuccess && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl">
              <p className="text-green-700 font-medium">Message sent successfully!</p>
              <p className="text-sm text-green-600">Our team will respond within 24 hours.</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-2">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="v2-input text-sm sm:text-base"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="v2-input"
                placeholder="your.email@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Contact Method</label>
              <select
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                className="v2-input"
              >
                <option value="Email">Email</option>
                <option value="Telegram">Telegram</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Message</label>
              <textarea
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                required
                rows={6}
                className="v2-input resize-none"
                placeholder="Describe your issue or question..."
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="v2-btn v2-btn-primary w-full flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Send Message
                </>
              )}
            </button>
          </form>
        </div>

        <div className="space-y-3 sm:space-y-4">
          <div className="v2-glass-card">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Mail className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm sm:text-base font-semibold text-slate-800 mb-1">Email Support</h4>
                <p className="text-xs sm:text-sm text-slate-600 mb-2">Get detailed responses via email</p>
                <a href="mailto:support@kineticfamily.com" className="text-xs sm:text-sm text-blue-600 hover:text-blue-700 break-all">
                  support@kineticfamily.com
                </a>
              </div>
            </div>
          </div>

          <div className="v2-glass-card">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <MessageSquare className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-800 mb-1">Telegram Support</h4>
                <p className="text-sm text-slate-600 mb-2">Quick responses on Telegram</p>
                <a href="https://t.me/kineticfx" target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:text-blue-700">
                  @kineticfx
                </a>
              </div>
            </div>
          </div>

          <div className="v2-glass-card">
            <h4 className="font-semibold text-slate-800 mb-3">Response Time</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Email</span>
                <span className="font-medium text-slate-800">Within 24 hours</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Telegram</span>
                <span className="font-medium text-slate-800">Within 6 hours</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardV2Support;
