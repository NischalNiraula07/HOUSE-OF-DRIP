import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productAPI } from '../services/api';
import { useAlert } from '../hooks/useAlert';

export default function AdminRevisionHistory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError } = useAlert();

  const [product, setProduct] = useState(null);
  const [revisions, setRevisions] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [selectedRevision, setSelectedRevision] = useState(null);
  const [compareRevision, setCompareRevision] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('timeline');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchProductAndRevisions();
  }, [id, page]);

  const fetchProductAndRevisions = async () => {
    try {
      setLoading(true);
      const [productData, revisionsData, timelineData] = await Promise.all([
        productAPI.getById(id),
        productAPI.getRevisions(id, { page, limit: 10 }),
        productAPI.getRevisionTimeline(id),
      ]);

      setProduct(productData.data);
      setRevisions(revisionsData.data);
      setTimeline(timelineData.data);
      setTotalPages(revisionsData.pages);
      setSelectedRevision(null);
      setComparison(null);
    } catch (error) {
      showError(`Failed to load revision history: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectRevision = async (revision) => {
    try {
      const data = await productAPI.getRevision(id, revision.revisionNumber);
      setSelectedRevision(data.data);
      setComparison(null);
    } catch (error) {
      showError(`Failed to load revision: ${error.message}`);
    }
  };

  const handleCompare = async (r1, r2) => {
    try {
      const data = await productAPI.compareRevisions(id, r1.revisionNumber, r2.revisionNumber);
      setComparison(data.data);
      showSuccess('Revisions compared successfully!');
    } catch (error) {
      showError(`Failed to compare revisions: ${error.message}`);
    }
  };

  const handleRestore = async (revisionNumber) => {
    if (!window.confirm('Are you sure you want to restore this revision? Current changes will be lost.')) {
      return;
    }

    try {
      const data = await productAPI.restoreRevision(id, revisionNumber);
      showSuccess(`Product restored to revision ${revisionNumber}!`);
      setProduct(data.data);
      setSelectedRevision(null);
      setTimeout(() => fetchProductAndRevisions(), 500);
    } catch (error) {
      showError(`Failed to restore revision: ${error.message}`);
    }
  };

  const getChangeTypeIcon = (changeType) => {
    switch (changeType) {
      case 'created':
        return '✨';
      case 'updated':
        return '✏️';
      case 'published':
        return '📤';
      case 'unpublished':
        return '📥';
      case 'restored':
        return '♻️';
      case 'deleted':
        return '🗑️';
      default:
        return '📝';
    }
  };

  const getChangeTypeColor = (changeType) => {
    switch (changeType) {
      case 'created':
        return 'bg-green-100 text-green-800';
      case 'updated':
        return 'bg-blue-100 text-blue-800';
      case 'published':
        return 'bg-purple-100 text-purple-800';
      case 'unpublished':
        return 'bg-yellow-100 text-yellow-800';
      case 'restored':
        return 'bg-cyan-100 text-cyan-800';
      case 'deleted':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading && !product) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="flex justify-center items-center h-96">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading revision history...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <p className="text-red-600 mb-4">Product not found</p>
          <button
            onClick={() => navigate('/admin/products')}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate(`/admin/products/${id}`)}
            className="text-blue-600 hover:text-blue-800 mb-4 flex items-center gap-2"
          >
            ← Back to Product
          </button>
          <h1 className="text-3xl font-bold text-gray-900">📜 Revision History</h1>
          <p className="text-gray-600 mt-2">{product.name}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Timeline Column */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow">
              <div className="p-4 border-b">
                <h2 className="text-xl font-semibold text-gray-900">Change Timeline</h2>
                <p className="text-sm text-gray-600 mt-1">{timeline.length} revisions</p>
              </div>

              <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
                {timeline.map((rev, index) => (
                  <div key={index} className="relative">
                    <button
                      onClick={() => handleSelectRevision(rev)}
                      className={`w-full text-left p-3 rounded border-2 transition ${
                        selectedRevision?.revisionNumber === rev.revisionNumber
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <span className="text-lg mt-1">{getChangeTypeIcon(rev.changeType)}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-gray-900 capitalize">
                            v{rev.revisionNumber}: {rev.changeType}
                          </p>
                          <p className="text-xs text-gray-600 mt-1">
                            {new Date(rev.changedAt).toLocaleDateString()} {new Date(rev.changedAt).toLocaleTimeString()}
                          </p>
                          <p className="text-xs text-gray-600">by {rev.changedBy}</p>
                          <p className="text-xs text-blue-600 mt-1">{rev.fieldCount} fields changed</p>
                        </div>
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Details Column */}
          <div className="lg:col-span-2">
            {selectedRevision ? (
              <div className="space-y-4">
                {/* Revision Info */}
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Revision #{selectedRevision.revisionNumber}
                      </h3>
                      <p className="text-gray-600">
                        {new Date(selectedRevision.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getChangeTypeColor(selectedRevision.changeType)}`}>
                      {getChangeTypeIcon(selectedRevision.changeType)} {selectedRevision.changeType}
                    </span>
                  </div>

                  {selectedRevision.changeReason && (
                    <div className="mt-4 p-3 bg-gray-50 rounded border border-gray-200">
                      <p className="text-sm text-gray-700">
                        <strong>Change Reason:</strong> {selectedRevision.changeReason}
                      </p>
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Changed By:</p>
                      <p className="font-medium text-gray-900">{selectedRevision.changedBy?.userEmail || 'System'}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Fields Changed:</p>
                      <p className="font-medium text-gray-900">{selectedRevision.changedFields?.length || 0}</p>
                    </div>
                  </div>
                </div>

                {/* Changes Preview */}
                {selectedRevision.changedFields && selectedRevision.changedFields.length > 0 && (
                  <div className="bg-white rounded-lg shadow p-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Changed Fields</h4>
                    <div className="space-y-3">
                      {selectedRevision.changedFields.map((field) => (
                        <div key={field} className="p-3 bg-gray-50 rounded border border-gray-200">
                          <p className="font-mono text-sm text-gray-600">{field}</p>
                          {selectedRevision.changes[field] && (
                            <div className="mt-2 text-xs">
                              <p className="text-red-600">
                                Old: {JSON.stringify(selectedRevision.changes[field].old).substring(0, 100)}...
                              </p>
                              <p className="text-green-600 mt-1">
                                New: {JSON.stringify(selectedRevision.changes[field].new).substring(0, 100)}...
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Actions</h4>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRestore(selectedRevision.revisionNumber)}
                      className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition flex items-center justify-center gap-2"
                    >
                      ♻️ Restore This Revision
                    </button>
                    {revisions.length > 1 && (
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            handleCompare(selectedRevision, JSON.parse(e.target.value));
                          }
                        }}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded hover:border-gray-400 transition"
                      >
                        <option value="">Compare with...</option>
                        {revisions
                          .filter((r) => r.revisionNumber !== selectedRevision.revisionNumber)
                          .map((r) => (
                            <option key={r.revisionNumber} value={JSON.stringify(r)}>
                              v{r.revisionNumber}: {r.changeType}
                            </option>
                          ))}
                      </select>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow p-12 text-center">
                <p className="text-gray-600 text-lg">Select a revision to view details</p>
              </div>
            )}

            {/* Comparison Results */}
            {comparison && (
              <div className="bg-white rounded-lg shadow p-6 mt-4">
                <h4 className="font-semibold text-gray-900 mb-4">Comparison Results</h4>
                <p className="text-gray-600 mb-4">{comparison.differenceCount} differences found</p>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {Object.entries(comparison.comparison || {}).map(([field, values]) => (
                    <div key={field} className="p-3 bg-gray-50 rounded border border-gray-200">
                      <p className="font-mono text-sm text-gray-600 mb-2">{field}</p>
                      <div className="text-xs grid grid-cols-2 gap-2">
                        <div className="bg-red-50 p-2 rounded">
                          <p className="text-red-600 font-medium mb-1">Current:</p>
                          <p className="text-red-900">{JSON.stringify(values.current).substring(0, 80)}...</p>
                        </div>
                        <div className="bg-green-50 p-2 rounded">
                          <p className="text-green-600 font-medium mb-1">Other:</p>
                          <p className="text-green-900">{JSON.stringify(values.other).substring(0, 80)}...</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex justify-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <div className="px-4 py-2 bg-white border border-gray-300 rounded">
              Page {page} of {totalPages}
            </div>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
