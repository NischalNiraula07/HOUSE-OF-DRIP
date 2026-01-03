import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { importAPI } from '../services/api'

export default function AdminImport() {
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [importing, setImporting] = useState(false)
  const [importResults, setImportResults] = useState(null)
  const [toast, setToast] = useState(null)
  const [dragActive, setDragActive] = useState(false)

  const showToast = (message) => {
    setToast(message)
    setTimeout(() => setToast(null), 3000)
  }

  // Download CSV template
  const handleDownloadTemplate = async () => {
    try {
      const response = await fetch('http://localhost:5001/api/import/template')
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'products-template.csv'
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      showToast('✅ Template downloaded')
    } catch (error) {
      showToast('❌ Failed to download template')
    }
  }

  // Handle file selection
  const handleFileSelect = async (selectedFile) => {
    if (!selectedFile) return

    if (!selectedFile.name.endsWith('.csv')) {
      showToast('❌ Only CSV files are allowed')
      return
    }

    setFile(selectedFile)
    await handlePreview(selectedFile)
  }

  // Handle drag and drop
  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    const droppedFiles = e.dataTransfer.files
    if (droppedFiles && droppedFiles.length > 0) {
      handleFileSelect(droppedFiles[0])
    }
  }

  // Preview CSV before import
  const handlePreview = async (selectedFile) => {
    try {
      setImportResults(null)
      const formData = new FormData()
      formData.append('file', selectedFile)

      const response = await importAPI.preview(formData)
      setPreview(response.data)
      showToast('✅ Preview loaded')
    } catch (error) {
      showToast(`❌ ${error.response?.data?.message || 'Failed to preview CSV'}`)
      setFile(null)
      setPreview(null)
    }
  }

  // Import products
  const handleImport = async () => {
    if (!file) {
      showToast('❌ Please select a CSV file')
      return
    }

    try {
      setImporting(true)
      const formData = new FormData()
      formData.append('file', file)

      const response = await importAPI.upload(formData)
      setImportResults(response.data)
      setFile(null)
      setPreview(null)
      showToast(`✅ Imported ${response.data.imported} products`)
    } catch (error) {
      showToast(`❌ ${error.response?.data?.message || 'Import failed'}`)
    } finally {
      setImporting(false)
    }
  }

  // Reset state
  const handleReset = () => {
    setFile(null)
    setPreview(null)
    setImportResults(null)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-24 pb-12">
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[999] bg-black text-white px-6 py-3 rounded-full shadow-lg animate-fadeIn">
          {toast}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/admin/products')}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mb-4"
          >
            ← Back to Products
          </button>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">📥 Bulk Import</h1>
          <p className="text-gray-600">Import multiple products at once using a CSV file</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {!importResults ? (
              <>
                {/* Upload Section */}
                <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-8 transition-colors"
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  style={{
                    borderColor: dragActive ? '#3b82f6' : '#d1d5db',
                    backgroundColor: dragActive ? '#f0f9ff' : '#ffffff'
                  }}
                >
                  <div className="text-center">
                    <div className="text-5xl mb-4">📄</div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">
                      {file ? file.name : 'Drop CSV file here'}
                    </h2>
                    <p className="text-gray-600 mb-6">
                      {file ? 'Ready to import' : 'or click to select a file'}
                    </p>

                    <input
                      type="file"
                      accept=".csv"
                      onChange={(e) => handleFileSelect(e.target.files?.[0])}
                      className="hidden"
                      id="file-input"
                    />
                    <label
                      htmlFor="file-input"
                      className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold cursor-pointer"
                    >
                      {file ? '✓ Change File' : 'Select CSV File'}
                    </label>
                  </div>
                </div>

                {/* Preview */}
                {preview && (
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Preview</h3>

                    {preview.validationErrors && preview.validationErrors.length > 0 && (
                      <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="font-semibold text-red-900 mb-2">⚠️ Validation Errors:</p>
                        <ul className="text-sm text-red-700 space-y-1">
                          {preview.validationErrors.slice(0, 5).map((error, idx) => (
                            <li key={idx}>• {error}</li>
                          ))}
                          {preview.validationErrors.length > 5 && (
                            <li>... and {preview.validationErrors.length - 5} more</li>
                          )}
                        </ul>
                      </div>
                    )}

                    <div className="mb-4">
                      <p className="text-sm text-gray-600 mb-3">
                        <strong>Columns:</strong> {preview.headers.join(', ')}
                      </p>
                      <p className="text-sm text-gray-600 mb-4">
                        <strong>Total rows:</strong> {preview.totalRows}
                      </p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-2 px-3 font-semibold text-gray-900">Name</th>
                            <th className="text-left py-2 px-3 font-semibold text-gray-900">Price</th>
                            <th className="text-left py-2 px-3 font-semibold text-gray-900">Category</th>
                            <th className="text-left py-2 px-3 font-semibold text-gray-900">Stock</th>
                          </tr>
                        </thead>
                        <tbody>
                          {preview.preview.map((row, idx) => (
                            <tr key={idx} className="border-b border-gray-100">
                              <td className="py-2 px-3 text-gray-700">{row.name}</td>
                              <td className="py-2 px-3 text-gray-700">${row.price}</td>
                              <td className="py-2 px-3 text-gray-700 capitalize">{row.category || 'N/A'}</td>
                              <td className="py-2 px-3 text-gray-700">{row.stock}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                {file && (
                  <div className="flex gap-4">
                    <button
                      onClick={handleImport}
                      disabled={importing || (preview && preview.validationErrors && preview.validationErrors.length > 0)}
                      className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {importing ? '⏳ Importing...' : '✓ Import Products'}
                    </button>
                    <button
                      onClick={handleReset}
                      disabled={importing}
                      className="flex-1 px-6 py-3 bg-gray-300 text-gray-900 rounded-lg hover:bg-gray-400 transition-colors font-semibold disabled:cursor-not-allowed"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </>
            ) : (
              /* Import Results */
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="text-center mb-6">
                  <div className="text-5xl mb-4">✅</div>
                  <h2 className="text-2xl font-bold text-green-600 mb-2">Import Complete!</h2>
                  <p className="text-gray-600">
                    Successfully imported <strong>{importResults.imported}/{importResults.total}</strong> products
                  </p>
                  {importResults.warning && (
                    <p className="text-yellow-600 text-sm mt-2">⚠️ {importResults.warning}</p>
                  )}
                </div>

                {importResults.products && importResults.products.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-bold text-gray-900 mb-3">Imported Products:</h3>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {importResults.products.map((product) => (
                        <div key={product._id} className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                          <p className="font-semibold text-gray-900">{product.name}</p>
                          <p className="text-sm text-gray-600">
                            ${product.price.toFixed(2)} • {product.category}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-4">
                  <button
                    onClick={() => navigate('/admin/products')}
                    className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                  >
                    → Go to Products
                  </button>
                  <button
                    onClick={handleReset}
                    className="flex-1 px-6 py-3 bg-gray-300 text-gray-900 rounded-lg hover:bg-gray-400 transition-colors font-semibold"
                  >
                    Import Another File
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar - Help & Template */}
          <div className="space-y-6">
            {/* Instructions */}
            <div className="bg-blue-50 rounded-lg border border-blue-200 p-6">
              <h3 className="font-bold text-blue-900 mb-3">📋 Instructions</h3>
              <ol className="text-sm text-blue-900 space-y-2 list-decimal list-inside">
                <li>Download the CSV template</li>
                <li>Fill in your product data</li>
                <li>Upload the CSV file</li>
                <li>Review the preview</li>
                <li>Click Import to complete</li>
              </ol>
            </div>

            {/* CSV Format */}
            <div className="bg-gray-50 rounded-lg border border-gray-200 p-6">
              <h3 className="font-bold text-gray-900 mb-3">📝 CSV Format</h3>
              <div className="text-sm text-gray-600 space-y-2">
                <p><strong className="text-gray-900">Required columns:</strong></p>
                <ul className="list-disc list-inside text-xs space-y-1">
                  <li>name (text)</li>
                  <li>price (decimal)</li>
                </ul>
                <p className="mt-3"><strong className="text-gray-900">Optional columns:</strong></p>
                <ul className="list-disc list-inside text-xs space-y-1">
                  <li>description (text)</li>
                  <li>category (jeans, jackets, shirts, accessories)</li>
                  <li>stock (number)</li>
                  <li>rating (0-5)</li>
                  <li>reviews (number)</li>
                  <li>image (emoji)</li>
                </ul>
              </div>
            </div>

            {/* Download Template Button */}
            <button
              onClick={handleDownloadTemplate}
              className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-colors font-semibold"
            >
              📥 Download Template
            </button>

            {/* Example */}
            <div className="bg-yellow-50 rounded-lg border border-yellow-200 p-6">
              <h3 className="font-bold text-yellow-900 mb-3">💡 Example</h3>
              <p className="text-xs text-yellow-900 font-mono bg-white p-2 rounded border border-yellow-200 overflow-x-auto">
                Classic Denim,45.99,jeans,"Blue jeans",50,4.5,120,👖
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
