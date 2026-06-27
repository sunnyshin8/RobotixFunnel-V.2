"use client"
import React, { useState } from "react"

const HazardScanner = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [image, setImage] = useState<string | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImage(reader.result as string)
        setResult(null)
        setError(null)
      }
      reader.readAsDataURL(file)
    }
  }

  const scanHazard = async () => {
    if (!image) return
    setIsScanning(true)
    setError(null)
    try {
      const res = await fetch("http://localhost:9000/store/orchestrator/hazard-scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: image })
      })
      const data = await res.json()
      if (data.success) {
        setResult(data.analysis)
      } else {
        setError(data.message || "Failed to scan.")
      }
    } catch (err) {
      console.error(err)
      setError("Network error.")
    } finally {
      setIsScanning(false)
    }
  }

  return (
    <div className="fixed bottom-48 right-6 z-50 flex flex-col items-end gap-2">
      {isOpen && (
        <div className="bg-gray-900 text-white p-4 rounded-xl shadow-2xl border border-gray-700 w-80 text-sm transition-all animate-in fade-in slide-in-from-bottom-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-lg text-yellow-400 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              Grok Scanner
            </h3>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white transition-colors">&times;</button>
          </div>
          
          {!image ? (
            <label className="border-2 border-dashed border-gray-600 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-800 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="text-gray-400 mb-2">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-gray-300 font-medium">Upload Image</span>
              <span className="text-gray-500 text-xs text-center mt-1">Simulate warehouse camera feed</span>
              <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            </label>
          ) : (
            <div className="flex flex-col gap-3">
              <img src={image} alt="Preview" className="rounded-lg max-h-40 w-full object-cover border border-gray-600" />
              <div className="flex gap-2">
                <button 
                  onClick={() => setImage(null)} 
                  className="flex-1 px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium transition-colors"
                >
                  Clear
                </button>
                <button 
                  onClick={scanHazard} 
                  disabled={isScanning}
                  className="flex-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-lg text-sm transition-colors disabled:opacity-50 flex items-center justify-center flex-[2]"
                >
                  {isScanning ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      Scanning...
                    </span>
                  ) : "Analyze with Grok"}
                </button>
              </div>
            </div>
          )}

          {error && <p className="text-red-400 mt-3 text-xs bg-red-900/20 p-2 rounded">{error}</p>}
          
          {result && (
            <div className={`mt-4 p-3 rounded-lg border ${result.detected ? 'bg-red-900/30 border-red-800' : 'bg-green-900/30 border-green-800'}`}>
              <h4 className="font-bold flex items-center gap-2 text-[15px]">
                {result.detected ? '🚨 Hazard Detected!' : '✅ All Clear'}
              </h4>
              {result.detected && (
                <ul className="mt-2 text-[13px] text-gray-300 space-y-1.5">
                  <li><span className="text-gray-400 block text-[11px] uppercase tracking-wider">Type</span> {result.hazard_type}</li>
                  <li><span className="text-gray-400 block text-[11px] uppercase tracking-wider">Location</span> {result.location}</li>
                  <li className="pt-1 border-t border-gray-700/50"><span className="text-yellow-400/80 font-medium block text-[11px] uppercase tracking-wider">Dispatched Action</span> {result.recommended_action}</li>
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`p-4 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 focus:outline-none ${isOpen ? 'bg-gray-800 text-yellow-400 ring-2 ring-yellow-400' : 'bg-yellow-500 hover:bg-yellow-400 hover:shadow-yellow-500/50 text-black'}`}
        title="Grok Hazard Scanner"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </button>
    </div>
  )
}

export default HazardScanner
