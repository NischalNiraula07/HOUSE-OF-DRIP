import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { asArray, asObject, productAPI } from '../services/api';
import { useAlert } from '../hooks/useAlert';

export default function AdminRevisionHistory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showSuccess, showError } = useAlert();

  const [product, setProduct] = useState(null);
  const [revisions, setRevisions] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [selectedRevision, setSelectedRevision] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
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

      setProduct(asObject(productData.data || productData));
      setRevisions(asArray(revisionsData, 'revisions'));
      setTimeline(asArray(timelineData, 'timeline'));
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

  const getChangeTypeStyle = (changeType) => {
    switch (changeType) {
      case 'created':
        return { backgroundColor: '#d4edda', color: '#155724' };
      case 'updated':
        return { backgroundColor: '#d1ecf1', color: '#0c5460' };
      case 'published':
        return { backgroundColor: '#f8d7da', color: '#721c24' };
      case 'unpublished':
        return { backgroundColor: '#fff3cd', color: '#856404' };
      case 'restored':
        return { backgroundColor: '#d1ecf1', color: '#0c5460' };
      case 'deleted':
        return { backgroundColor: '#f8d7da', color: '#721c24' };
      default:
        return { backgroundColor: '#e2e3e5', color: '#383d41' };
    }
  };

  if (loading && !product) {
    return (
      <div className="hod-admin-page">
        <main className="hod-admin-main">
          <div className="hod-admin-content">
            <div className="max-w-7xl mx-auto p-6">
              <div className="flex justify-center items-center h-96">
                <div className="text-center">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderColor: 'var(--color-maroon)' }}></div>
                  <p className="mt-4" style={{ color: 'var(--color-muted)' }}>Loading revision history...</p>
                </div>
              </div>
            </div>
          </div>
          </main>
        </div>
    );
  }

  if (!product) {
    return (
      <div className="hod-admin-page">
        <main className="hod-admin-main">
          <div className="hod-admin-content">
            <div className="max-w-7xl mx-auto p-6">
              <div className="bg-white rounded-lg shadow p-6 text-center" style={{ border: 'var(--border-brand)' }}>
                <p className="mb-4" style={{ color: 'var(--color-maroon)' }}>Product not found</p>
                <button
                  onClick={() => navigate('/admin/products')}
                  className="px-4 py-2 rounded font-semibold transition"
                  style={{ background: 'var(--color-maroon)', color: 'var(--color-white)', border: 'var(--border-brand)' }}
                >
                  Back to Products
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="hod-admin-page">
      <main className="hod-admin-main">
        <div className="hod-admin-content">
          <div className="max-w-7xl mx-auto p-6">
            {/* Header */}
            <div className="mb-8">
              <button
                onClick={() => navigate(`/admin/products/${id}`)}
                className="mb-4 flex items-center gap-2 font-semibold text-sm"
                style={{ color: 'var(--color-maroon)' }}
              >
                ← Back to Product
              </button>
              <h1 className="text-3xl font-bold" style={{ color: 'var(--color-ink)' }}>📜 Revision History</h1>
              <p className="mt-2" style={{ color: 'var(--color-muted)' }}>{product.name}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Timeline Column */}
              <div className="lg:col-span-1">
                <div className="rounded-xl shadow" style={{ background: 'var(--color-white)', border: 'var(--border-brand)' }}>
                  <div className="p-4 border-b" style={{ borderColor: 'var(--color-line)' }}>
                    <h2 className="text-xl font-semibold" style={{ color: 'var(--color-ink)' }}>Change Timeline</h2>
                    <p className="text-sm mt-1" style={{ color: 'var(--color-muted)' }}>{timeline.length} revisions</p>
                  </div>

                  <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
                    {timeline.map((rev, index) => (
                      <div key={index}>
                        <button
                          onClick={() => handleSelectRevision(rev)}
                          className={`w-full text-left p-3 rounded border-2 transition ${
                            selectedRevision?.revisionNumber === rev.revisionNumber
                              ? 'border-maroon bg-cream'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <span className="text-lg mt-1">{getChangeTypeIcon(rev.changeType)}</span>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm capitalize" style={{ color: 'var(--color-ink)' }}>
                                v{rev.revisionNumber}: {rev.changeType}
                              </p>
                              <p className="text-xs mt-1" style={{ color: 'var(--color-muted)' }}>
                                {new Date(rev.changedAt).toLocaleDateString()} {new Date(rev.changedAt).toLocaleTimeString()}
                              </p>
                              <p className="text-xs" style={{ color: 'var(--color-muted)' }}>by {rev.changedBy}</p>
                              <p className="text-xs mt-1" style={{ color: 'var(--color-maroon)' }}>{rev.fieldCount} fields changed</p>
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
                    <div className="rounded-xl shadow p-6" style={{ background: 'var(--color-white)', border: 'var(--border-brand)' }}>
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold" style={{ color: 'var(--color-ink)' }}>
                            Revision #{selectedRevision.revisionNumber}
                          </h3>
                          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
                            {new Date(selectedRevision.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <span
                          className="px-3 py-1 rounded-full text-sm font-medium capitalize"
                          style={getChangeTypeStyle(selectedRevision.changeType)}
                        >
                          {getChangeTypeIcon(selectedRevision.changeType)} {selectedRevision.changeType}
                        </span>
                      </div>

                      {selectedRevision.changeReason && (
                        <div className="mt-4 p-3 rounded border" style={{ background: 'var(--color-cream)', borderColor: 'var(--color-line)' }}>
                          <p className="text-sm" style={{ color: 'var(--color-ink)' }}>
                            <strong>Change Reason:</strong> {selectedRevision.changeReason}
                          </p>
                        </div>
                      )}

                      <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>Changed By:</p>
                          <p className="font-medium" style={{ color: 'var(--color-ink)' }}>{selectedRevision.changedBy?.userEmail || 'System'}</p>
                        </div>
                        <div>
                          <p className="text-sm font-medium" style={{ color: 'var(--color-muted)' }}>Fields Changed:</p>
                          <p className="font-medium" style={{ color: 'var(--color-ink)' }}>{selectedRevision.changedFields?.length || 0}</p>
                        </div>
                      </div>
                    </div>

                    {/* Changes Preview */}
                    {selectedRevision.changedFields && selectedRevision.changedFields.length > 0 && (
                      <div className="rounded-xl shadow p-6" style={{ background: 'var(--color-white)', border: 'var(--border-brand)' }}>
                        <h4 className="font-semibold mb-4" style={{ color: 'var(--color-ink)' }}>Changed Fields</h4>
                        <div className="space-y-3">
                          {selectedRevision.changedFields.map((field) => (
                            <div
                              key={field}
                              className="p-3 rounded border"
                              style={{ background: 'var(--color-cream)', borderColor: 'var(--color-line)' }}
                            >
                              <p className="font-mono text-sm" style={{ color: 'var(--color-muted)' }}>{field}</p>
                              {selectedRevision.changes[field] && (
                                <div className="mt-2 text-xs">
                                  <p className="text-xs" style={{ color: 'var(--color-maroon)' }}>
                                    Old: {JSON.stringify(selectedRevision.changes[field].old).substring(0, 100)}...
                                  </p>
                                  <p className="mt-1" style={{ color: 'var(--color-green)' }}>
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
                    <div className="rounded-xl shadow p-6" style={{ background: 'var(--color-white)', border: 'var(--border-brand)' }}>
                      <h4 className="font-semibold mb-4" style={{ color: 'var(--color-ink)' }}>Actions</h4>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleRestore(selectedRevision.revisionNumber)}
                          className="flex-1 px-4 py-2 rounded font-semibold transition flex items-center justify-center gap-2"
                          style={{ background: 'var(--color-green)', color: 'var(--color-white)', border: 'var(--border-brand)' }}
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
                            className="flex-1 px-4 py-2 rounded transition"
                            style={{ border: 'var(--border-brand)', background: 'var(--color-white)', color: 'var(--color-ink)' }}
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
                  <div className="rounded-xl shadow p-12 text-center" style={{ background: 'var(--color-white)', border: 'var(--border-brand)' }}>
                    <p className="text-sm" style={{ color: 'var(--color-muted)' }}>Select a revision to view details</p>
                  </div>
                )}

                {/* Comparison Results */}
                {comparison && (
                  <div className="rounded-xl shadow p-6 mt-4" style={{ background: 'var(--color-white)', border: 'var(--border-brand)' }}>
                    <h4 className="font-semibold mb-4" style={{ color: 'var(--color-ink)' }}>Comparison Results</h4>
                    <p className="mb-4" style={{ color: 'var(--color-muted)' }}>{comparison.differenceCount} differences found</p>
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {Object.entries(comparison.comparison || {}).map(([field, values]) => (
                        <div
                          key={field}
                          className="p-3 rounded border"
                          style={{ background: 'var(--color-cream)', borderColor: 'var(--color-line)' }}
                        >
                          <p className="font-mono text-sm mb-2" style={{ color: 'var(--color-muted)' }}>{field}</p>
                          <div className="text-xs grid grid-cols-2 gap-2">
                            <div
                              className="p-2 rounded"
                              style={{ background: '#f8d7da', borderColor: '#f5c6cb' }}
                            >
                              <p className="font-medium mb-1" style={{ color: '#721c24' }}>Current:</p>
                              <p style={{ color: '#721c24' }}>{JSON.stringify(values.current).substring(0, 80)}...</p>
                            </div>
                            <div
                              className="p-2 rounded"
                              style={{ background: '#d4edda', borderColor: '#c3e6cb' }}
                            >
                              <p className="font-medium mb-1" style={{ color: '#155724' }}>Other:</p>
                              <p style={{ color: '#155724' }}>{JSON.stringify(values.other).substring(0, 80)}...</p>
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
                  className="px-4 py-2 rounded transition disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ border: 'var(--border-brand)', background: 'var(--color-white)', color: 'var(--color-ink)' }}
                >
                  Previous
                </button>
                <div className="px-4 py-2 rounded" style={{ background: 'var(--color-white)', border: 'var(--border-brand)' }}>
                  Page {page} of {totalPages}
                </div>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 rounded transition disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ border: 'var(--border-brand)', background: 'var(--color-white)', color: 'var(--color-ink)' }}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}