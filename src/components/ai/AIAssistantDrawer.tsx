import React, { useState } from 'react';
import { Resource, UserProfile } from '../../types';
import { aiService, AIMatchResult } from '../../lib/aiService';
import {
  Sparkles,
  X,
  Send,
  Cpu,
  ArrowRight,
  ShieldCheck,
  Clock,
  ChevronRight,
} from 'lucide-react';

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  resources: Resource[];
  currentUser: UserProfile;
  onRequestAccess: (resource: Resource) => void;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  isOpen,
  onClose,
  resources,
  currentUser,
  onRequestAccess,
}) => {
  if (!isOpen) return null;

  const [prompt, setPrompt] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [matchResult, setMatchResult] = useState<AIMatchResult | null>(null);

  // Quick prompt presets
  const presets = [
    'I need to 3D print a microfluidic chip with micron resolution for my senior thesis.',
    'I am filming a documentary on campus wind tunnels and need a 4K camera rig with gimbal stabilization.',
    'I need to cut 6mm cast acrylic chassis parts and engrave serial plates.',
    'I am training a vision transformer model on 100,000 images and need high VRAM GPU compute.',
  ];

  const handleRunMatcher = async (inputPrompt: string) => {
    if (!inputPrompt.trim()) return;
    setIsAnalyzing(true);
    setPrompt(inputPrompt);

    const result = await aiService.matchResources(inputPrompt, resources, currentUser.certifications);
    setMatchResult(result);
    setIsAnalyzing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-panel w-full max-w-2xl rounded-3xl overflow-hidden border border-purple-500/40 shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-slate-950 via-[#180e2b] to-slate-950 border-b border-purple-500/30 flex items-start justify-between">
          <div className="flex items-center space-x-3.5">
            <div className="p-3 rounded-2xl bg-purple-500/15 border border-purple-500/40 text-purple-400 shadow-glow-violet">
              <Sparkles className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-purple-500/20 text-purple-300 font-semibold border border-purple-500/30">
                  Antigravity AI Suite
                </span>
                <span className="text-xs font-mono text-cyan-400">Gemini / Intelligent Deterministic Engine</span>
              </div>
              <h2 className="text-lg font-bold text-white mt-1">Smart Resource Matcher & Advisory</h2>
              <p className="text-xs text-slate-400">
                Natural-language matchmaking that analyzes project requirements, safety eligibility, and machine availability.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs text-slate-200">
          {/* Preset Prompts */}
          <div>
            <div className="text-slate-400 mb-2 font-medium">Quick Project Prompts:</div>
            <div className="flex flex-wrap gap-2">
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleRunMatcher(p)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900/80 hover:bg-purple-950/60 border border-slate-800 hover:border-purple-500/30 text-slate-300 hover:text-purple-200 text-left transition line-clamp-1"
                >
                  "{p.slice(0, 48)}..."
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Input Form */}
          <div className="relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your research project, material requirements, deadlines, or desired specifications..."
              rows={3}
              className="glass-input w-full p-3.5 pr-24 rounded-2xl text-white text-xs"
            />
            <button
              onClick={() => handleRunMatcher(prompt)}
              disabled={isAnalyzing || !prompt.trim()}
              className="absolute right-3 bottom-3 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-semibold text-xs transition flex items-center space-x-1.5 shadow-sm disabled:opacity-50"
            >
              <span>{isAnalyzing ? 'Matching...' : 'Match'}</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Results Output */}
          {matchResult && (
            <div className="space-y-4 pt-2 animate-in fade-in">
              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-purple-500/30 space-y-1">
                <div className="text-purple-300 font-semibold flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-purple-400" />
                  <span>Suggested Reservation Window: {matchResult.suggestedTimeslot}</span>
                </div>
                <p className="text-[11px] text-slate-300">{matchResult.prerequisiteAdvice}</p>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold text-white uppercase font-mono text-[11px] tracking-wider">
                  Top Recommended Machinery Matches:
                </h4>

                {matchResult.recommendedResources.map(({ resource, matchScore, matchReason, suggestedDuration }) => (
                  <div
                    key={resource.id}
                    className="glass-panel p-4 rounded-2xl border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 hover:border-cyan-500/40 transition"
                  >
                    <div className="flex items-center space-x-3.5">
                      <img
                        src={resource.images[0]}
                        alt={resource.name}
                        className="w-16 h-16 rounded-xl object-cover border border-cyan-500/30 flex-shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                            {matchScore}% Match
                          </span>
                          <span className="text-[11px] text-slate-400">{suggestedDuration}</span>
                        </div>
                        <h5 className="font-bold text-white text-sm">{resource.name}</h5>
                        <p className="text-[11px] text-slate-300">{matchReason}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        onClose();
                        onRequestAccess(resource);
                      }}
                      className="w-full sm:w-auto px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center space-x-1.5 transition shadow flex-shrink-0"
                    >
                      <span>Reserve Slot</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

