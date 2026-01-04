import React, { useState, useEffect } from 'react';
import api from '../services/api';

const AdminABTesting = () => {
  const [experiments, setExperiments] = useState([]);
  const [selectedExperiment, setSelectedExperiment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeTab, setActiveTab] = useState('list');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    testType: 'product',
    variants: [
      { name: 'Control', trafficAllocation: 50, description: '' },
      { name: 'Variant A', trafficAllocation: 50, description: '' }
    ],
    startDate: '',
    endDate: '',
    primaryMetric: 'conversion_rate',
    hypothesis: '',
    tags: ''
  });

  useEffect(() => {
    fetchExperiments();
  }, []);

  const fetchExperiments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/experiments');
      setExperiments(response.data.experiments);
    } catch (error) {
      console.error('Failed to fetch experiments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateExperiment = async (e) => {
    e.preventDefault();

    // Validate traffic allocation
    const totalAllocation = formData.variants.reduce((sum, v) => sum + (v.trafficAllocation || 0), 0);
    if (Math.abs(totalAllocation - 100) > 0.01) {
      alert('Traffic allocation must sum to 100%');
      return;
    }

    try {
      const payload = {
        ...formData,
        variants: formData.variants.map((v) => ({
          name: v.name,
          description: v.description || '',
          trafficAllocation: parseFloat(v.trafficAllocation)
        })),
        tags: formData.tags.split(',').map((t) => t.trim()).filter(Boolean)
      };

      const response = await api.post('/api/experiments', payload);
      setExperiments([response.data.experiment, ...experiments]);
      setShowCreateModal(false);
      resetForm();
      alert('Experiment created successfully!');
    } catch (error) {
      alert(`Error: ${error.response?.data?.error || error.message}`);
    }
  };

  const handleStatusChange = async (experimentId, newStatus) => {
    try {
      const response = await api.patch(`/api/experiments/${experimentId}/status`, { status: newStatus });
      setExperiments(experiments.map((exp) => (exp._id === experimentId ? response.data.experiment : exp)));
      if (selectedExperiment?._id === experimentId) {
        setSelectedExperiment(response.data.experiment);
      }
    } catch (error) {
      alert(`Error: ${error.response?.data?.error || error.message}`);
    }
  };

  const handleAnalyzeResults = async (experimentId) => {
    try {
      setLoading(true);
      const response = await api.post(`/api/experiments/${experimentId}/analyze`);
      setExperiments(experiments.map((exp) => (exp._id === experimentId ? response.data.experiment : exp)));
      setSelectedExperiment(response.data.experiment);
      alert('Analysis complete!');
    } catch (error) {
      alert(`Error: ${error.response?.data?.error || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleViewStats = async (experimentId) => {
    try {
      const response = await api.get(`/api/experiments/${experimentId}/stats`);
      setSelectedExperiment(response.data);
      setActiveTab('stats');
    } catch (error) {
      alert(`Error: ${error.response?.data?.error || error.message}`);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      testType: 'product',
      variants: [
        { name: 'Control', trafficAllocation: 50, description: '' },
        { name: 'Variant A', trafficAllocation: 50, description: '' }
      ],
      startDate: '',
      endDate: '',
      primaryMetric: 'conversion_rate',
      hypothesis: '',
      tags: ''
    });
  };

  const addVariant = () => {
    setFormData({
      ...formData,
      variants: [
        ...formData.variants,
        { name: `Variant ${String.fromCharCode(65 + formData.variants.length - 1)}`, trafficAllocation: 0, description: '' }
      ]
    });
  };

  const removeVariant = (index) => {
    if (formData.variants.length > 2) {
      setFormData({
        ...formData,
        variants: formData.variants.filter((_, i) => i !== index)
      });
    }
  };

  const updateVariant = (index, field, value) => {
    const updatedVariants = [...formData.variants];
    updatedVariants[index][field] = value;
    setFormData({ ...formData, variants: updatedVariants });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">🧪 A/B Testing Dashboard</h1>
            <p className="text-slate-400">Create and manage experiments to optimize your store</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
          >
            + New Experiment
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-slate-700">
          <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-3 font-semibold transition ${
              activeTab === 'list'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            Experiments
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`px-4 py-3 font-semibold transition ${
              activeTab === 'stats'
                ? 'text-blue-400 border-b-2 border-blue-400'
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            Statistics
          </button>
        </div>

        {/* List View */}
        {activeTab === 'list' && (
          <div className="grid gap-6">
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
                <p className="text-slate-400 mt-4">Loading experiments...</p>
              </div>
            ) : experiments.length === 0 ? (
              <div className="text-center py-12 bg-slate-800/50 rounded-lg border border-slate-700">
                <p className="text-slate-400 mb-4">No experiments found</p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="text-blue-400 hover:text-blue-300"
                >
                  Create your first experiment
                </button>
              </div>
            ) : (
              experiments.map((experiment) => (
                <div key={experiment._id} className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 hover:border-slate-600 transition">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">{experiment.name}</h3>
                      <p className="text-slate-400 text-sm">{experiment.description}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        experiment.status === 'running'
                          ? 'bg-green-900/30 text-green-300'
                          : experiment.status === 'completed'
                          ? 'bg-blue-900/30 text-blue-300'
                          : experiment.status === 'paused'
                          ? 'bg-yellow-900/30 text-yellow-300'
                          : 'bg-slate-700/30 text-slate-300'
                      }`}
                    >
                      {experiment.status.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                    <div>
                      <p className="text-slate-500 mb-1">Type</p>
                      <p className="text-white font-semibold capitalize">{experiment.testType}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 mb-1">Participants</p>
                      <p className="text-white font-semibold">{experiment.results.totalParticipants}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 mb-1">Variants</p>
                      <p className="text-white font-semibold">{experiment.variants.length}</p>
                    </div>
                    <div>
                      <p className="text-slate-500 mb-1">Primary Metric</p>
                      <p className="text-white font-semibold capitalize">{experiment.primaryMetric.replace(/_/g, ' ')}</p>
                    </div>
                  </div>

                  <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-2">
                    {experiment.variants.map((variant, idx) => (
                      <div key={idx} className="bg-slate-700/30 p-3 rounded border border-slate-600">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-semibold text-slate-300">{variant.name}</span>
                          <span className="text-xs text-slate-400">{variant.trafficAllocation}%</span>
                        </div>
                        {experiment.results.variants[idx] && (
                          <div className="text-xs text-slate-400">
                            <p>Participants: {experiment.results.variants[idx].participants}</p>
                            <p>Conversions: {experiment.results.variants[idx].conversions}</p>
                            {experiment.results.variants[idx].conversionRate !== undefined && (
                              <p className="text-green-400">
                                Rate: {(experiment.results.variants[idx].conversionRate * 100).toFixed(2)}%
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {experiment.status === 'draft' && (
                      <button
                        onClick={() => handleStatusChange(experiment._id, 'running')}
                        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded text-sm font-semibold transition"
                      >
                        Launch
                      </button>
                    )}
                    {experiment.status === 'running' && (
                      <>
                        <button
                          onClick={() => handleStatusChange(experiment._id, 'paused')}
                          className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded text-sm font-semibold transition"
                        >
                          Pause
                        </button>
                        <button
                          onClick={() => handleAnalyzeResults(experiment._id)}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded text-sm font-semibold transition"
                        >
                          Analyze
                        </button>
                      </>
                    )}
                    {(experiment.status === 'paused' || experiment.status === 'completed') && (
                      <button
                        onClick={() => handleViewStats(experiment._id)}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded text-sm font-semibold transition"
                      >
                        View Stats
                      </button>
                    )}
                  </div>

                  {experiment.results.statisticalSignificance && (
                    <div className="mt-4 p-3 bg-green-900/20 border border-green-700 rounded text-green-300 text-sm">
                      ✅ Statistically Significant Result (p &lt; 0.05)
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Stats View */}
        {activeTab === 'stats' && selectedExperiment && (
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-white mb-6">{selectedExperiment.experimentName || selectedExperiment.name}</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-slate-700/30 p-4 rounded border border-slate-600">
                <p className="text-slate-400 text-sm mb-1">Total Participants</p>
                <p className="text-3xl font-bold text-white">{selectedExperiment.totalParticipants}</p>
              </div>
              <div className="bg-slate-700/30 p-4 rounded border border-slate-600">
                <p className="text-slate-400 text-sm mb-1">Statistical Significance</p>
                <p className={`text-2xl font-bold ${selectedExperiment.statisticalSignificance ? 'text-green-400' : 'text-yellow-400'}`}>
                  {selectedExperiment.statisticalSignificance ? 'Yes' : 'No'}
                </p>
              </div>
              <div className="bg-slate-700/30 p-4 rounded border border-slate-600">
                <p className="text-slate-400 text-sm mb-1">Analysis Date</p>
                <p className="text-sm font-semibold text-white">
                  {selectedExperiment.analysisDate ? new Date(selectedExperiment.analysisDate).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-bold text-white">Variant Performance</h3>
              {selectedExperiment.variants?.map((variant, idx) => (
                <div key={idx} className="bg-slate-700/30 p-4 rounded border border-slate-600">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-bold text-white">{variant.name}</h4>
                    {selectedExperiment.winner?.variantId === variant._id && (
                      <span className="bg-green-900/30 text-green-300 px-3 py-1 rounded-full text-sm font-semibold">🏆 Winner</span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-slate-400">Participants</p>
                      <p className="text-white font-semibold">{selectedExperiment.variants[idx]?.participants || 0}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Conversions</p>
                      <p className="text-white font-semibold">{selectedExperiment.variants[idx]?.conversions || 0}</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Conversion Rate</p>
                      <p className="text-green-400 font-semibold">{(selectedExperiment.variants[idx]?.conversionRate * 100 || 0).toFixed(2)}%</p>
                    </div>
                    <div>
                      <p className="text-slate-400">Revenue</p>
                      <p className="text-white font-semibold">${(selectedExperiment.variants[idx]?.revenue || 0).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-white mb-6">Create New Experiment</h2>

              <form onSubmit={handleCreateExperiment} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Experiment Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-700 text-white border border-slate-600 rounded focus:outline-none focus:border-blue-500"
                    required
                  />
                  <select
                    value={formData.testType}
                    onChange={(e) => setFormData({ ...formData, testType: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-700 text-white border border-slate-600 rounded focus:outline-none focus:border-blue-500"
                  >
                    <option value="product">Product Test</option>
                    <option value="price">Price Test</option>
                    <option value="description">Description Test</option>
                    <option value="image">Image Test</option>
                    <option value="layout">Layout Test</option>
                    <option value="feature">Feature Test</option>
                  </select>
                </div>

                <textarea
                  placeholder="Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-700 text-white border border-slate-600 rounded focus:outline-none focus:border-blue-500"
                  rows="2"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="datetime-local"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-700 text-white border border-slate-600 rounded focus:outline-none focus:border-blue-500"
                    required
                  />
                  <input
                    type="datetime-local"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-700 text-white border border-slate-600 rounded focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <select
                    value={formData.primaryMetric}
                    onChange={(e) => setFormData({ ...formData, primaryMetric: e.target.value })}
                    className="w-full px-4 py-2 bg-slate-700 text-white border border-slate-600 rounded focus:outline-none focus:border-blue-500"
                  >
                    <option value="conversion_rate">Conversion Rate</option>
                    <option value="click_through_rate">Click-Through Rate</option>
                    <option value="revenue">Revenue</option>
                    <option value="engagement">Engagement</option>
                    <option value="cart_value">Cart Value</option>
                  </select>
                </div>

                <textarea
                  placeholder="Hypothesis"
                  value={formData.hypothesis}
                  onChange={(e) => setFormData({ ...formData, hypothesis: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-700 text-white border border-slate-600 rounded focus:outline-none focus:border-blue-500"
                  rows="2"
                />

                <div className="space-y-3 bg-slate-700/30 p-4 rounded border border-slate-600">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-white">Variants</h4>
                    <button
                      type="button"
                      onClick={addVariant}
                      className="text-blue-400 hover:text-blue-300 text-sm font-semibold"
                    >
                      + Add Variant
                    </button>
                  </div>

                  {formData.variants.map((variant, idx) => (
                    <div key={idx} className="bg-slate-700 p-3 rounded space-y-2">
                      <input
                        type="text"
                        placeholder="Variant Name"
                        value={variant.name}
                        onChange={(e) => updateVariant(idx, 'name', e.target.value)}
                        className="w-full px-3 py-2 bg-slate-600 text-white border border-slate-500 rounded text-sm focus:outline-none focus:border-blue-500"
                        required
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          placeholder="Traffic %"
                          value={variant.trafficAllocation}
                          onChange={(e) => updateVariant(idx, 'trafficAllocation', parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 bg-slate-600 text-white border border-slate-500 rounded text-sm focus:outline-none focus:border-blue-500"
                          min="0"
                          max="100"
                          required
                        />
                        {formData.variants.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeVariant(idx)}
                            className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-sm font-semibold transition"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold transition"
                  >
                    Create Experiment
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      resetForm();
                    }}
                    className="flex-1 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded font-semibold transition"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminABTesting;
