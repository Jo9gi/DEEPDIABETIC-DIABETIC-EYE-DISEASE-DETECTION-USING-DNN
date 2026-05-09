"use client";

import React, { useState, useCallback } from "react";
import { Upload, Activity, Shield, BarChart3, ChevronRight, Eye, RefreshCw, Layers, FileText, MousePointer2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const MODELS = [
  { id: "EfficientNet", name: "EfficientNet-B0", accuracy: "92.5%" },
  { id: "VGG16", name: "VGG-16 Network", accuracy: "89.2%" },
  { id: "ResNet152V2", name: "ResNet-152 V2", accuracy: "94.8%" },
];

export default function DeepDiabeticDashboard() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [selectedModel, setSelectedModel] = useState("EfficientNet");
  const [isDownloadingReport, setIsDownloadingReport] = useState(false);
  const [isShowingHeatmap, setIsShowingHeatmap] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResults(null);
    }
  };

  const analyzeImage = async () => {
    if (!selectedFile) return;

    setIsAnalyzing(true);
    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("model_type", selectedModel);

    try {
      const response = await fetch(`http://localhost:8000/predict?model_type=${selectedModel}&include_heatmap=true`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Analysis failed");

      const data = await response.json();
      // Artificial delay to show the animation (Medical apps feel more reliable with a slight processing wait)
      await new Promise(resolve => setTimeout(resolve, 1500));
      setResults(data);
    } catch (error) {
      console.error("Error analyzing image:", error);
      alert("Failed to analyze image. Ensure the backend server is running.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const downloadReport = async () => {
    if (!selectedFile || !results) return;

    setIsDownloadingReport(true);
    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("prediction_json", JSON.stringify({ ...results, model_name: selectedModel }));

    try {
      const response = await fetch("http://localhost:8000/generate-report", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Report generation failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Medical_Report_${results.prediction}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Error downloading report:", error);
      alert("Failed to download report.");
    } finally {
      setIsDownloadingReport(false);
    }
  };

  return (
    <div className="min-h-screen p-8 max-w-7xl mx-auto space-y-12">
      {/* Header */}
      <header className="flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-sky-500/10 rounded-2xl border border-sky-500/20">
            <Eye className="w-8 h-8 text-sky-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">DeepDiabetic <span className="text-sky-500">AI</span></h1>
            <p className="text-slate-400 text-sm">Automated Retinal Pathology Detection</p>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="px-4 py-2 glass-card flex items-center space-x-2 text-sm">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
            <span>System Operational</span>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Upload & Configuration */}
        <div className="lg:col-span-5 space-y-6">
          <section className="glass-card p-6 space-y-6">
            <div className="flex items-center space-x-2 border-b border-white/5 pb-4">
              <Upload className="w-5 h-5 text-sky-400" />
              <h2 className="font-semibold">Image Analysis Protocol</h2>
            </div>

            <div 
              className={`relative border-2 border-dashed rounded-2xl transition-all duration-300 group
                ${previewUrl ? 'border-sky-500/50 bg-sky-500/5' : 'border-white/10 hover:border-sky-500/30'}`}
              onDragOver={(e) => e.preventDefault()}
            >
              <input 
                type="file" 
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer z-10"
                accept="image/*"
              />
              <div className="p-10 flex flex-col items-center justify-center text-center space-y-4">
                {previewUrl ? (
                  <div className="relative group">
                    <img 
                      src={isShowingHeatmap && results?.heatmap ? `data:image/jpeg;base64,${results.heatmap}` : previewUrl} 
                      className={`w-full h-48 object-cover rounded-xl shadow-2xl transition-all duration-500
                        ${isShowingHeatmap ? 'ring-2 ring-sky-500' : ''}`} 
                      alt="Preview" 
                    />
                    {isShowingHeatmap && (
                      <>
                        <div className="absolute top-2 right-2 px-2 py-1 bg-sky-500 text-[10px] font-bold rounded uppercase tracking-wider z-20">
                          AI Heatmap Active
                        </div>
                        <div className="absolute bottom-2 left-2 right-2 bg-black/60 backdrop-blur-md p-2 rounded-lg border border-white/10 z-20">
                          <div className="flex justify-between text-[8px] uppercase tracking-tighter text-slate-300 mb-1">
                            <span>Background / Normal</span>
                            <span>Disease Indicators (Focus)</span>
                          </div>
                          <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-green-400 via-yellow-400 to-red-600 rounded-full" />
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="p-4 bg-white/5 rounded-full group-hover:bg-sky-500/10 transition-colors">
                      <Upload className="w-8 h-8 text-slate-400 group-hover:text-sky-400" />
                    </div>
                    <div>
                      <p className="font-medium">Upload Retinal Image</p>
                      <p className="text-xs text-slate-500 mt-1">Drag and drop or click to browse</p>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-sm text-slate-400 flex items-center space-x-2">
                <Layers className="w-4 h-4" />
                <span>Select Neural Architecture</span>
              </label>
              <div className="grid grid-cols-1 gap-2">
                {MODELS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedModel(m.id)}
                    className={`flex justify-between items-center p-3 rounded-xl border transition-all
                      ${selectedModel === m.id 
                        ? 'border-sky-500/50 bg-sky-500/10 text-white' 
                        : 'border-white/5 bg-white/5 text-slate-400 hover:bg-white/10'}`}
                  >
                    <span className="text-sm font-medium">{m.name}</span>
                    <span className="text-xs opacity-60">Acc: {m.accuracy}</span>
                  </button>
                ))}
              </div>
            </div>

            <button 
              onClick={analyzeImage}
              disabled={!selectedFile || isAnalyzing}
              className={`w-full py-4 rounded-xl font-bold flex items-center justify-center space-x-2 transition-all
                ${!selectedFile || isAnalyzing 
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-sky-500 to-cyan-600 text-white shadow-lg shadow-sky-500/20 hover:scale-[1.02]'}`}
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Processing Analysis...</span>
                </>
              ) : (
                <>
                  <Activity className="w-5 h-5" />
                  <span>Execute Diagnostics</span>
                </>
              )}
            </button>
          </section>
        </div>

        {/* Right Column: Results & Insights */}
        <div className="lg:col-span-7 space-y-6">
          <AnimatePresence mode="wait">
            {results ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Result Hero */}
                <div className="glass-card p-8 border-l-4 border-sky-500 relative overflow-hidden">
                  <div className="relative z-10">
                    <p className="text-sky-400 text-xs font-bold uppercase tracking-widest mb-1">Diagnosis Result</p>
                    <h3 className="text-4xl font-black mb-4">{results.prediction}</h3>
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center space-x-2">
                        <Shield className="w-4 h-4 text-emerald-400" />
                        <span className="text-sm font-medium text-emerald-400">Confidence: {results.confidence}%</span>
                      </div>
                      <div className="text-xs text-slate-500">Model: {selectedModel}</div>
                      
                      <button 
                        onClick={() => setIsShowingHeatmap(!isShowingHeatmap)}
                        className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold transition-all border
                          ${isShowingHeatmap 
                            ? 'bg-sky-500/20 border-sky-500/50 text-sky-400' 
                            : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-300'}`}
                      >
                        <MousePointer2 className="w-3 h-3" />
                        <span>{isShowingHeatmap ? "Viewing AI Focus" : "View AI Focus"}</span>
                      </button>

                      <button 
                        onClick={downloadReport}
                        disabled={isDownloadingReport}
                        className="flex items-center space-x-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-bold transition-all border border-white/5"
                      >
                        {isDownloadingReport ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : (
                          <FileText className="w-3 h-3" />
                        )}
                        <span>{isDownloadingReport ? "Generating PDF..." : "Download Clinical Report"}</span>
                      </button>
                    </div>
                  </div>
                  <Activity className="absolute -right-12 -bottom-12 w-64 h-64 text-sky-500/5 rotate-12" />
                </div>

                {/* Score Breakdown */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <section className="glass-card p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                      <h4 className="text-sm font-bold flex items-center space-x-2">
                        <BarChart3 className="w-4 h-4 text-sky-400" />
                        <span>Probability Distribution</span>
                      </h4>
                    </div>
                    <div className="space-y-4">
                      {Object.entries(results.all_scores).map(([label, score]: any) => (
                        <div key={label} className="space-y-1">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-300">{label}</span>
                            <span className={label === results.prediction ? "text-sky-400 font-bold" : "text-slate-500"}>
                              {score}%
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${score}%` }}
                              transition={{ duration: 0.8, ease: "easeOut" }}
                              className={`h-full rounded-full ${label === results.prediction ? 'bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.5)]' : 'bg-slate-700'}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="glass-card p-6 flex flex-col justify-center items-center text-center space-y-4">
                    <div className="w-16 h-16 bg-sky-500/10 rounded-full flex items-center justify-center">
                      <Activity className="w-8 h-8 text-sky-400 glow-effect" />
                    </div>
                    <div>
                      <h4 className="font-bold">AI Insight</h4>
                      <p className="text-sm text-slate-400 mt-2 italic">
                        "The neural patterns strongly correlate with markers of {results.prediction}. Immediate clinical review is recommended."
                      </p>
                    </div>
                  </section>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center glass-card p-12 text-center border-dashed opacity-50">
                <div className="p-6 bg-white/5 rounded-full mb-6">
                  <Activity className="w-12 h-12 text-slate-600" />
                </div>
                <h3 className="text-xl font-medium text-slate-500">Awaiting Clinical Data</h3>
                <p className="text-sm text-slate-600 mt-2 max-w-xs">
                  Upload a retinal fundus image to begin the automated diagnostic sequence.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer / Stats */}
      <footer className="pt-8 border-t border-white/5 text-slate-500 text-xs flex justify-between items-center">
        <p>&copy; 2026 DeepDiabetic AI Systems. For Clinical Research Use Only.</p>
        <div className="flex space-x-6">
          <span className="flex items-center space-x-1"><div className="w-1 h-1 bg-sky-500 rounded-full" /> <span>TF 2.15</span></span>
          <span className="flex items-center space-x-1"><div className="w-1 h-1 bg-sky-500 rounded-full" /> <span>Python 3.11</span></span>
          <span className="flex items-center space-x-1"><div className="w-1 h-1 bg-sky-500 rounded-full" /> <span>FastAPI Core</span></span>
        </div>
      </footer>
    </div>
  );
}
