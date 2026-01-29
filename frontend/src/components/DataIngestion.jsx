/**
 * DataIngestion Component
 * Drag & Drop CSV file upload for batch analysis
 */

import { useState, useRef, useCallback } from 'react';
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export default function DataIngestion({ onFileUpload, onAnalyze }) {
    const [isDragging, setIsDragging] = useState(false);
    const [file, setFile] = useState(null);
    const [uploadStatus, setUploadStatus] = useState(null); // 'uploading', 'success', 'error'
    const [errorMessage, setErrorMessage] = useState('');
    const fileInputRef = useRef(null);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
    }, []);

    const validateFile = (file) => {
        const validTypes = ['text/csv', 'application/vnd.ms-excel'];
        const maxSize = 10 * 1024 * 1024; // 10MB

        if (!validTypes.includes(file.type) && !file.name.endsWith('.csv')) {
            return { valid: false, error: 'Please upload a CSV file' };
        }

        if (file.size > maxSize) {
            return { valid: false, error: 'File size must be less than 10MB' };
        }

        return { valid: true };
    };

    const handleFile = useCallback((uploadedFile) => {
        const validation = validateFile(uploadedFile);

        if (!validation.valid) {
            setUploadStatus('error');
            setErrorMessage(validation.error);
            return;
        }

        setFile(uploadedFile);
        setUploadStatus('success');
        setErrorMessage('');

        if (onFileUpload) {
            onFileUpload(uploadedFile);
        }
    }, [onFileUpload]);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);

        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile) {
            handleFile(droppedFile);
        }
    }, [handleFile]);

    const handleFileSelect = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            handleFile(selectedFile);
        }
    };

    const handleRemoveFile = () => {
        setFile(null);
        setUploadStatus(null);
        setErrorMessage('');
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleAnalyze = () => {
        if (file && onAnalyze) {
            setUploadStatus('uploading');
            onAnalyze(file);
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    return (
        <div className="w-full">
            {/* Drop Zone */}
            <div
                className={`
          relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer
          ${isDragging
                        ? 'border-accent-blue bg-accent-blue/10 scale-[1.02]'
                        : 'border-white/20 hover:border-white/40 bg-primary-surface'
                    }
          ${uploadStatus === 'error' ? 'border-status-threat bg-status-threat/5' : ''}
          ${uploadStatus === 'success' ? 'border-status-safe bg-status-safe/5' : ''}
        `}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileSelect}
                    className="hidden"
                />

                {/* Upload Icon */}
                <div className={`
          mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors
          ${isDragging ? 'bg-accent-blue/20' : 'bg-primary-hover'}
        `}>
                    {uploadStatus === 'uploading' ? (
                        <Loader2 className="w-8 h-8 text-accent-blue animate-spin" />
                    ) : uploadStatus === 'success' ? (
                        <CheckCircle className="w-8 h-8 text-status-safe" />
                    ) : uploadStatus === 'error' ? (
                        <AlertCircle className="w-8 h-8 text-status-threat" />
                    ) : (
                        <Upload className="w-8 h-8 text-text-secondary" />
                    )}
                </div>

                {/* Text Content */}
                {!file ? (
                    <>
                        <h3 className="text-text-primary font-semibold text-lg mb-2">
                            {isDragging ? 'Drop your file here' : 'Upload Transaction Data'}
                        </h3>
                        <p className="text-text-secondary text-sm mb-4">
                            Drag and drop a CSV file, or click to browse
                        </p>
                        <p className="text-text-muted text-xs">
                            Maximum file size: 10MB
                        </p>
                    </>
                ) : (
                    <div className="flex items-center justify-center gap-3">
                        <FileText className="w-6 h-6 text-accent-blue" />
                        <div className="text-left">
                            <div className="text-text-primary font-medium">{file.name}</div>
                            <div className="text-text-secondary text-sm">
                                {formatFileSize(file.size)}
                            </div>
                        </div>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveFile();
                            }}
                            className="p-2 hover:bg-primary-hover rounded-lg transition-colors"
                        >
                            <X className="w-4 h-4 text-text-secondary" />
                        </button>
                    </div>
                )}

                {/* Error Message */}
                {errorMessage && (
                    <p className="text-status-threat text-sm mt-3">{errorMessage}</p>
                )}
            </div>

            {/* Analyze Button */}
            {file && uploadStatus !== 'uploading' && (
                <button
                    onClick={handleAnalyze}
                    className="w-full mt-4 py-3 px-6 bg-gradient-to-r from-accent-blue to-accent-purple text-white font-semibold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                >
                    <Loader2 className="w-5 h-5" style={{ display: uploadStatus === 'uploading' ? 'block' : 'none' }} />
                    Analyze Transactions
                </button>
            )}

            {/* CSV Format Help */}
            <div className="mt-4 p-4 bg-primary-bg rounded-xl">
                <h4 className="text-text-primary font-medium text-sm mb-2">Expected CSV Format</h4>
                <code className="text-text-muted text-xs font-mono block overflow-x-auto">
                    card_id, latitude, longitude, timestamp, amount
                </code>
            </div>
        </div>
    );
}
