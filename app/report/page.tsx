'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import LocationPickerMap from '@/components/map/LocationPickerMap';
import DuplicateWarningModal from '@/components/complaints/DuplicateWarningModal';
import AIDiagnosticCard from '@/components/complaints/AIDiagnosticCard';
import {
  Camera,
  UploadCloud,
  MapPin,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Bot,
  Image as ImageIcon,
  Trash2,
  RefreshCw
} from 'lucide-react';

export default function ReportPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Form States
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [area, setArea] = useState('Wanadongri');
  const [wardNumber, setWardNumber] = useState('Ward 12 (Wanadongri Nagar Parishad)');
  const [landmark, setLandmark] = useState('Near YCCE Campus Gate');
  const [latitude, setLatitude] = useState<number | null>(21.0975);
  const [longitude, setLongitude] = useState<number | null>(78.9818);

  // Image upload states
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Submission & AI states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<any | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<any[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Handle File Selection (Upload or Mobile Camera)
  const handleImageFile = async (file: File) => {
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('Image file size must be less than 10MB.');
      return;
    }

    // Local preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload to server storage API
    setIsUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.success && data.file) {
        setUploadedImageUrl(data.file.url);
      } else {
        console.warn('Upload API responded with non-success, fallback to base64');
      }
    } catch (err) {
      console.warn('Image upload network warning, fallback to base64 preview:', err);
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Perform Duplicate Check before submitting
  const handleSubmitCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!title.trim() || title.length < 5) {
      setErrorMessage('Please provide a descriptive title (at least 5 characters).');
      return;
    }
    if (!description.trim() || description.length < 10) {
      setErrorMessage('Please describe the grievance in detail (at least 10 characters).');
      return;
    }
    if (!area.trim()) {
      setErrorMessage('Please specify the area or urban zone in Nagpur/Wanadongri.');
      return;
    }

    // Run duplicate check if latitude & longitude exist
    if (latitude && longitude) {
      try {
        const dupRes = await fetch('/api/complaints/check-duplicate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            latitude,
            longitude,
            radiusMeters: 300,
          }),
        });

        const dupData = await dupRes.json();
        if (dupData.success && dupData.hasDuplicate && dupData.duplicates?.length > 0) {
          setDuplicateWarning(dupData.duplicates);
          return; // Let user confirm via modal
        }
      } catch (err) {
        console.warn('Duplicate check skipped, proceeding to direct submit:', err);
      }
    }

    // If no duplicate, proceed to submit
    executeComplaintSubmission();
  };

  // Actual Complaint Submission & AI Classification
  const executeComplaintSubmission = async () => {
    setIsSubmitting(true);
    setDuplicateWarning(null);
    setErrorMessage(null);

    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        area: area.trim(),
        wardNumber: wardNumber.trim() || undefined,
        landmark: landmark.trim() || undefined,
        latitude: latitude || undefined,
        longitude: longitude || undefined,
        imageUrl: uploadedImageUrl || imagePreview || undefined,
      };

      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success && data.complaint) {
        setSubmissionSuccess(data);
        // Scroll to top to see AI diagnostic result
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setErrorMessage(data.error || 'Failed to submit grievance. Please try again.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Network error occurred during submission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto max-w-4xl px-4 sm:px-6 py-8">
      {/* Duplicate Warning Modal */}
      <DuplicateWarningModal
        isOpen={!!duplicateWarning}
        duplicates={duplicateWarning || []}
        onProceed={executeComplaintSubmission}
        onCancel={() => setDuplicateWarning(null)}
      />

      {/* Success State with AI Diagnostic Breakdown */}
      {submissionSuccess ? (
        <div className="space-y-6 animate-fade-in">
          {/* Confirmation Banner */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-3 shadow-sm">
            <div className="w-14 h-14 bg-emerald-500 text-white rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/30">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-emerald-950">
                Grievance Registered Successfully!
              </h2>
              <p className="text-xs sm:text-sm text-emerald-800 font-medium mt-1">
                Your complaint has been logged and autonomously analyzed by the AI engine.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-emerald-300 shadow-sm">
              <span className="text-xs text-slate-500 font-semibold">Your Tracking ID:</span>
              <span className="font-mono text-base font-extrabold text-sky-700">
                {submissionSuccess.complaint?.trackingNumber}
              </span>
            </div>
          </div>

          {/* AI Diagnostic Result Card */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Bot className="w-4 h-4 text-sky-600" />
              <span>Autonomous AI Classification Result</span>
            </h3>
            <AIDiagnosticCard
              category={
                submissionSuccess.aiAnalysis?.category ||
                submissionSuccess.complaint?.category ||
                'Other'
              }
              urgency={
                submissionSuccess.aiAnalysis?.urgency ||
                submissionSuccess.complaint?.urgency ||
                'MEDIUM'
              }
              severityScore={
                submissionSuccess.aiAnalysis?.severityScore ??
                submissionSuccess.complaint?.severityScore ??
                60
              }
              departmentSuggested={
                submissionSuccess.aiAnalysis?.department ||
                submissionSuccess.aiAnalysis?.departmentSuggested ||
                submissionSuccess.complaint?.department?.name ||
                'General Municipal Grievance Cell'
              }
              reason={
                submissionSuccess.aiAnalysis?.reason ||
                submissionSuccess.complaint?.aiAnalysis?.reason ||
                'Classified by urban AI intelligence engine.'
              }
              modelUsed={
                submissionSuccess.aiAnalysis?.modelUsed ||
                submissionSuccess.complaint?.aiAnalysis?.modelUsed ||
                'lm-studio:qwen/qwen3-4b-2507'
              }
              confidence={
                submissionSuccess.aiAnalysis?.confidence ??
                submissionSuccess.complaint?.aiAnalysis?.confidence ??
                0.98
              }
              priorityScore={
                submissionSuccess.complaint?.priorityScore ?? 75
              }
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              onClick={() => router.push(`/track/${submissionSuccess.complaint.trackingNumber}`)}
              className="flex-1 py-3.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-sky-600/25 transition flex items-center justify-center gap-2"
            >
              <span>View Full Tracking Timeline</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setSubmissionSuccess(null);
                setTitle('');
                setDescription('');
                setImagePreview(null);
                setUploadedImageUrl(null);
              }}
              className="px-6 py-3.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm rounded-xl transition"
            >
              Report Another Grievance
            </button>
          </div>
        </div>
      ) : (
        /* Grievance Submission Form */
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8">
          {/* Header */}
          <div className="border-b border-slate-100 pb-6 space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-semibold border border-sky-200">
              <Sparkles className="w-3.5 h-3.5 text-sky-600" />
              <span>NMC & Wanadongri Civic Grievance Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Report an Urban Grievance
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Attach photographic evidence and location. Local AI will classify the severity and route it to the proper department.
            </p>
          </div>

          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmitCheck} className="space-y-6">
            {/* Section 1: Photographic Evidence (Camera / File) */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                1. Photographic Evidence (Optional / Recommended)
              </label>

              {imagePreview ? (
                <div className="relative rounded-2xl overflow-hidden border-2 border-sky-300 bg-slate-900 group max-h-72 flex justify-center items-center">
                  <img
                    src={imagePreview}
                    alt="Uploaded Evidence"
                    className="max-h-72 w-full object-contain"
                  />
                  <div className="absolute top-3 right-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setImagePreview(null);
                        setUploadedImageUrl(null);
                      }}
                      className="p-2 bg-rose-600/90 hover:bg-rose-700 text-white rounded-xl shadow-lg transition"
                      title="Remove image"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {isUploadingImage && (
                    <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center text-white text-xs font-semibold gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-sky-400" />
                      <span>Optimizing & storing evidence...</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Option A: Take photo with mobile camera */}
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="p-6 rounded-2xl border-2 border-dashed border-sky-300 hover:border-sky-500 bg-sky-50/50 hover:bg-sky-50 transition flex flex-col items-center justify-center gap-2 text-sky-700"
                  >
                    <div className="w-12 h-12 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-md">
                      <Camera className="w-6 h-6" />
                    </div>
                    <span className="font-bold text-xs">Capture with Mobile Camera</span>
                    <span className="text-[11px] text-slate-500">Live snap from your device</span>
                  </button>

                  {/* Option B: Choose existing file */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="p-6 rounded-2xl border-2 border-dashed border-slate-300 hover:border-slate-400 bg-slate-50/50 hover:bg-slate-50 transition flex flex-col items-center justify-center gap-2 text-slate-700"
                  >
                    <div className="w-12 h-12 rounded-xl bg-slate-800 text-white flex items-center justify-center shadow-md">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <span className="font-bold text-xs">Upload from Device Gallery</span>
                    <span className="text-[11px] text-slate-500">JPG, PNG, WebP (Max 10MB)</span>
                  </button>
                </div>
              )}

              {/* Hidden Inputs */}
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleImageFile(e.target.files[0])}
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleImageFile(e.target.files[0])}
              />
            </div>

            {/* Section 2: Grievance Details */}
            <div className="space-y-4">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                2. Grievance Description
              </label>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Title / Subject of Issue *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Deep pothole crater near YCCE Gate on Hingna Road"
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-3 text-slate-900 focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Detailed Explanation & Civic Impact *
                </label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the severity, how long it has been present, hazard to vehicles/pedestrians, etc."
                  className="w-full text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl p-3.5 text-slate-900 focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none transition"
                />
              </div>
            </div>

            {/* Section 3: Location Details & Interactive Pinpoint Map */}
            <div className="space-y-4 pt-2">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                3. Urban Location & Landmarks
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Area / Locality / Ward *
                  </label>
                  <input
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Wanadongri, Medical Square, Dharampeth"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nearby Landmark / Street Reference
                  </label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="e.g. Opposite Trauma Care Gate, Near Metro Pillar 42"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-slate-900 focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Interactive Location Map Picker */}
              <div className="pt-2">
                <LocationPickerMap
                  latitude={latitude}
                  longitude={longitude}
                  area={area}
                  landmark={landmark}
                  onChange={(data) => {
                    setLatitude(data.latitude);
                    setLongitude(data.longitude);
                    if (data.area) setArea(data.area);
                    if (data.landmark) setLandmark(data.landmark);
                    if (data.wardNumber) setWardNumber(data.wardNumber);
                  }}
                />
              </div>
            </div>

            {/* Submission Button */}
            <div className="pt-6 border-t border-slate-100">
              <button
                type="submit"
                disabled={isSubmitting || isUploadingImage}
                className="w-full py-4 bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white font-bold text-sm sm:text-base rounded-2xl shadow-lg shadow-sky-600/30 hover:shadow-sky-600/45 transition flex items-center justify-center gap-2.5 disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin text-sky-200" />
                    <span>Processing with LM Studio AI Engine...</span>
                  </>
                ) : isUploadingImage ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin text-sky-200" />
                    <span>Uploading Evidence Image...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Submit & Run AI Diagnostic Classification</span>
                  </>
                )}
              </button>
              <p className="text-[11px] text-slate-400 text-center mt-2">
                AI will autonomously diagnose category, urgency level, severity rating (0-100), and assign the responsible NMC department.
              </p>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
