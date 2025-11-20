import React, { useState, useEffect } from 'react';
import { X, FileText, Download, ExternalLink } from 'lucide-react';
import { getApiBaseUrl } from '../utils/api';

interface Document {
  id: string;
  name: string;
  path: string;
  type: string;
  size?: number;
  uploaded_at?: string;
}

interface LicensePurchase {
  id: string;
  tool_name: string;
  vendor: string;
  invoice_no: string;
  purchase_date: string;
  document_path?: string;
  bill_path?: string;
}

interface DocumentViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  purchaseId: string;
}

function DocumentViewerModal({ isOpen, onClose, purchaseId }: DocumentViewerModalProps) {
  const [purchase, setPurchase] = useState<LicensePurchase | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && purchaseId) {
      fetchPurchaseDocuments();
    } else {
      resetState();
    }
  }, [isOpen, purchaseId]);

  const resetState = () => {
    setPurchase(null);
    setError(null);
  };

  const fetchPurchaseDocuments = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const url = `${getApiBaseUrl()}/licenses/${purchaseId}`;
      console.log('Fetching license details from:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`Failed to fetch purchase documents: ${response.status}`);
      }

      const result = await response.json();
      console.log('API Response:', result);
      
      if (result.success) {
        console.log('Purchase data:', result.data);
        setPurchase(result.data);
      } else {
        throw new Error(result.message || 'Failed to fetch purchase');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching purchase documents:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (documentPath: string) => {
    // Open document in new tab for download/view
    // documentPath already includes /uploads/... prefix
    const fullPath = documentPath.startsWith('http') 
      ? documentPath 
      : `${window.location.origin}${documentPath}`;
    window.open(fullPath, '_blank');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div
          className="fixed inset-0 transition-opacity bg-gray-500 dark:bg-gray-900 bg-opacity-75 dark:bg-opacity-75"
          onClick={onClose}
        ></div>

        {/* Modal panel */}
        <div className="inline-block align-bottom bg-white dark:bg-dark-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 dark:from-blue-600 dark:via-purple-600 dark:to-pink-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="h-6 w-6 text-white" />
                <h3 className="text-lg font-semibold text-white">
                  Uploaded Documents
                </h3>
              </div>
              <button
                onClick={onClose}
                className="text-white hover:text-gray-200 transition-colors"
                aria-label="Close modal"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-6">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"></div>
              </div>
            ) : error ? (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <p className="text-red-800 dark:text-red-200 text-sm">{error}</p>
              </div>
            ) : purchase ? (
              <div className="space-y-6">
                {/* License Info */}
                <div className="bg-gray-50 dark:bg-dark-700 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    License Information
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">License Name:</span>
                      <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                        {purchase.tool_name}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Vendor:</span>
                      <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                        {purchase.vendor}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Invoice No:</span>
                      <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                        {purchase.invoice_no || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500 dark:text-gray-400">Purchase Date:</span>
                      <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                        {new Date(purchase.purchase_date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Documents Section */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    Uploaded Documents
                  </h4>
                  
                  {(purchase.document_path || purchase.bill_path) ? (
                    <div className="border border-gray-200 dark:border-dark-600 rounded-lg divide-y divide-gray-200 dark:divide-dark-600">
                      <div className="p-4 hover:bg-gray-50 dark:hover:bg-dark-700 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                              <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 dark:text-gray-100">
                                {((purchase.bill_path || purchase.document_path)?.split('/').pop()) || 'Invoice/Bill Document'}
                              </p>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                {(purchase.bill_path || purchase.document_path)?.endsWith('.pdf') ? 'PDF Document' : 'Document'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleDownload((purchase.bill_path || purchase.document_path)!)}
                              className="p-2 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                              title="View/Download"
                            >
                              <ExternalLink className="h-5 w-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-12 bg-gray-50 dark:bg-dark-700 rounded-lg">
                      <FileText className="h-12 w-12 text-gray-400 dark:text-gray-500 mx-auto mb-3" />
                      <p className="text-gray-500 dark:text-gray-400 text-sm">
                        No documents uploaded for this license
                      </p>
                      <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">
                        Documents can be uploaded when creating or editing a license
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>

          {/* Footer */}
          <div className="bg-gray-50 dark:bg-dark-700 px-6 py-4 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 dark:bg-dark-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-dark-500 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DocumentViewerModal;
