import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, Award, TrendingUp, Gift, Edit2, X, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface EarningRule {
  id: string;
  rule_type: string;
  title: string;
  description: string;
  icon: string;
  points_value: number;
  requirement: string;
  is_active: boolean;
  is_hidden: boolean;
  sort_order: number;
}

const iconMap: { [key: string]: React.ReactNode } = {
  'trending-up': <TrendingUp className="w-5 h-5" />,
  'award': <Award className="w-5 h-5" />,
  'gift': <Gift className="w-5 h-5" />,
};

const AdminKFPEarningRules: React.FC = () => {
  const [rules, setRules] = useState<EarningRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingRule, setEditingRule] = useState<EarningRule | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadRules();
  }, []);

  const loadRules = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('kfp_earning_rules')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setRules(data || []);
    } catch (error) {
      console.error('Error loading earning rules:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async (rule: EarningRule) => {
    try {
      setIsSaving(true);

      const { error } = await supabase
        .from('kfp_earning_rules')
        .update({
          title: rule.title,
          description: rule.description,
          icon: rule.icon,
          points_value: rule.points_value,
          requirement: rule.requirement,
          is_active: rule.is_active,
          is_hidden: rule.is_hidden,
          sort_order: rule.sort_order,
          updated_at: new Date().toISOString(),
        })
        .eq('id', rule.id);

      if (error) throw error;

      await loadRules();
      setEditingRule(null);
      alert('Earning rule updated successfully!');
    } catch (error) {
      console.error('Error saving rule:', error);
      alert('Failed to save earning rule');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAdd = async (rule: Partial<EarningRule>) => {
    try {
      setIsSaving(true);

      const { error } = await supabase
        .from('kfp_earning_rules')
        .insert([{
          rule_type: rule.rule_type,
          title: rule.title,
          description: rule.description,
          icon: rule.icon || 'award',
          points_value: rule.points_value,
          requirement: rule.requirement,
          is_active: rule.is_active ?? true,
          is_hidden: rule.is_hidden ?? false,
          sort_order: rule.sort_order || rules.length + 1,
        }]);

      if (error) throw error;

      await loadRules();
      setShowAddModal(false);
      alert('Earning rule added successfully!');
    } catch (error) {
      console.error('Error adding rule:', error);
      alert('Failed to add earning rule');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this earning rule?')) return;

    try {
      const { error } = await supabase
        .from('kfp_earning_rules')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await loadRules();
      alert('Earning rule deleted successfully!');
    } catch (error) {
      console.error('Error deleting rule:', error);
      alert('Failed to delete earning rule');
    }
  };

  const handleToggleActive = async (rule: EarningRule) => {
    try {
      const { error } = await supabase
        .from('kfp_earning_rules')
        .update({ is_active: !rule.is_active, updated_at: new Date().toISOString() })
        .eq('id', rule.id);

      if (error) throw error;

      await loadRules();
    } catch (error) {
      console.error('Error toggling rule:', error);
      alert('Failed to toggle earning rule');
    }
  };

  const handleToggleHidden = async (rule: EarningRule) => {
    try {
      const { error } = await supabase
        .from('kfp_earning_rules')
        .update({ is_hidden: !rule.is_hidden, updated_at: new Date().toISOString() })
        .eq('id', rule.id);

      if (error) throw error;

      await loadRules();
    } catch (error) {
      console.error('Error toggling visibility:', error);
      alert('Failed to toggle rule visibility');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">KFP Earning Rules</h2>
          <p className="text-slate-400 mt-1">Manage how members earn KFP points</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white rounded-lg font-semibold transition-all inline-flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Rule
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {rules.map((rule) => (
          <div
            key={rule.id}
            className={`bg-slate-800/50 backdrop-blur-sm border rounded-xl p-6 transition-all ${
              rule.is_active ? 'border-slate-700/50' : 'border-slate-600/30 opacity-60'
            } ${
              rule.is_hidden ? 'border-amber-500/30 bg-amber-500/5' : ''
            }`}
          >
            {editingRule?.id === rule.id ? (
              <EditRuleForm
                rule={editingRule}
                onChange={setEditingRule}
                onSave={handleSave}
                onCancel={() => setEditingRule(null)}
                isSaving={isSaving}
              />
            ) : (
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className={`p-3 rounded-lg ${
                    rule.is_active ? 'bg-gradient-to-br from-cyan-400/20 to-blue-500/20' : 'bg-slate-700/50'
                  }`}>
                    <div className="text-cyan-400">
                      {iconMap[rule.icon] || <Award className="w-5 h-5" />}
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-white">{rule.title}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        rule.is_active
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-slate-600/20 text-slate-400'
                      }`}>
                        {rule.is_active ? 'Active' : 'Inactive'}
                      </span>
                      {rule.is_hidden && (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-400 flex items-center gap-1">
                          <EyeOff className="w-3 h-3" />
                          Hidden
                        </span>
                      )}
                    </div>

                    <p className="text-slate-300 mb-3">{rule.description}</p>

                    <div className="flex items-center gap-4 flex-wrap">
                      <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-3 py-1 rounded-lg">
                        <span className="text-purple-300 font-bold text-lg">+{rule.points_value}</span>
                        <span className="text-slate-400 text-sm ml-1">points</span>
                      </div>

                      {rule.requirement && (
                        <div className="text-slate-400 text-sm">
                          <span className="font-semibold">Requirement:</span> {rule.requirement}
                        </div>
                      )}

                      <div className="text-slate-500 text-sm">
                        Order: {rule.sort_order}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(rule)}
                    className={`px-3 py-2 rounded-lg font-semibold text-sm transition-all ${
                      rule.is_active
                        ? 'bg-slate-700/50 hover:bg-slate-600/50 text-slate-300'
                        : 'bg-green-500/20 hover:bg-green-500/30 text-green-400'
                    }`}
                  >
                    {rule.is_active ? 'Disable' : 'Enable'}
                  </button>

                  <button
                    onClick={() => handleToggleHidden(rule)}
                    className={`p-2 rounded-lg transition-all ${
                      rule.is_hidden
                        ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-400'
                        : 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-400'
                    }`}
                    title={rule.is_hidden ? 'Show to members' : 'Hide from members'}
                  >
                    {rule.is_hidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={() => setEditingRule(rule)}
                    className="p-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-all"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleDelete(rule.id)}
                    className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {showAddModal && (
        <AddRuleModal
          onAdd={handleAdd}
          onClose={() => setShowAddModal(false)}
          isSaving={isSaving}
        />
      )}
    </div>
  );
};

interface EditRuleFormProps {
  rule: EarningRule;
  onChange: (rule: EarningRule) => void;
  onSave: (rule: EarningRule) => void;
  onCancel: () => void;
  isSaving: boolean;
}

const EditRuleForm: React.FC<EditRuleFormProps> = ({ rule, onChange, onSave, onCancel, isSaving }) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Title</label>
          <input
            type="text"
            value={rule.title}
            onChange={(e) => onChange({ ...rule, title: e.target.value })}
            className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Points Value</label>
          <input
            type="number"
            value={rule.points_value}
            onChange={(e) => onChange({ ...rule, points_value: parseFloat(e.target.value) || 0 })}
            className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Description</label>
        <textarea
          value={rule.description}
          onChange={(e) => onChange({ ...rule, description: e.target.value })}
          rows={2}
          className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Icon</label>
          <select
            value={rule.icon}
            onChange={(e) => onChange({ ...rule, icon: e.target.value })}
            className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
          >
            <option value="trending-up">Trending Up</option>
            <option value="award">Award</option>
            <option value="gift">Gift</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Requirement</label>
          <input
            type="text"
            value={rule.requirement}
            onChange={(e) => onChange({ ...rule, requirement: e.target.value })}
            className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Sort Order</label>
          <input
            type="number"
            value={rule.sort_order}
            onChange={(e) => onChange({ ...rule, sort_order: parseInt(e.target.value) || 0 })}
            className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-700/50">
        <button
          onClick={onCancel}
          disabled={isSaving}
          className="px-4 py-2 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 rounded-lg font-semibold transition-all disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={() => onSave(rule)}
          disabled={isSaving}
          className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white rounded-lg font-semibold transition-all inline-flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
};

interface AddRuleModalProps {
  onAdd: (rule: Partial<EarningRule>) => void;
  onClose: () => void;
  isSaving: boolean;
}

const AddRuleModal: React.FC<AddRuleModalProps> = ({ onAdd, onClose, isSaving }) => {
  const [newRule, setNewRule] = useState<Partial<EarningRule>>({
    rule_type: 'custom',
    title: '',
    description: '',
    icon: 'award',
    points_value: 1,
    requirement: '',
    is_active: true,
    is_hidden: false,
    sort_order: 99,
  });

  const handleSubmit = () => {
    if (!newRule.title || !newRule.description) {
      alert('Please fill in title and description');
      return;
    }
    onAdd(newRule);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={onClose} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="bg-slate-800/95 backdrop-blur-sm border border-slate-700/50 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto pointer-events-auto">
          <div className="sticky top-0 bg-slate-800/95 backdrop-blur-xl border-b border-slate-700/50 p-6 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Add New Earning Rule</h3>
              <button
                onClick={onClose}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-700/50 rounded-lg transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Title *</label>
                <input
                  type="text"
                  value={newRule.title}
                  onChange={(e) => setNewRule({ ...newRule, title: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  placeholder="e.g., Weekly Bonus"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Points Value *</label>
                <input
                  type="number"
                  value={newRule.points_value}
                  onChange={(e) => setNewRule({ ...newRule, points_value: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Description *</label>
              <textarea
                value={newRule.description}
                onChange={(e) => setNewRule({ ...newRule, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                placeholder="Describe how members can earn these points..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Icon</label>
                <select
                  value={newRule.icon}
                  onChange={(e) => setNewRule({ ...newRule, icon: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                >
                  <option value="trending-up">Trending Up</option>
                  <option value="award">Award</option>
                  <option value="gift">Gift</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Requirement</label>
                <input
                  type="text"
                  value={newRule.requirement}
                  onChange={(e) => setNewRule({ ...newRule, requirement: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                  placeholder="e.g., 5 trades"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Sort Order</label>
                <input
                  type="number"
                  value={newRule.sort_order}
                  onChange={(e) => setNewRule({ ...newRule, sort_order: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 bg-slate-700/50 border border-slate-600/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-700/50">
              <button
                onClick={onClose}
                disabled={isSaving}
                className="px-4 py-2 bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 rounded-lg font-semibold transition-all disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSaving}
                className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-white rounded-lg font-semibold transition-all inline-flex items-center gap-2 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                {isSaving ? 'Adding...' : 'Add Rule'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminKFPEarningRules;
