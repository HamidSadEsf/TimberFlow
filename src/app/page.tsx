"use client";

import React, { useState, useEffect } from "react";
import { 
  mockTickets, 
  Ticket, 
  RouteOption 
} from "src/data/mock";
import { 
  Mail, 
  ArrowRight, 
  CheckCircle, 
  AlertTriangle, 
  TrendingUp, 
  ShieldCheck, 
  Calendar, 
  Package, 
  Layers, 
  ChevronRight, 
  RefreshCw, 
  Activity, 
  Sparkles, 
  DollarSign, 
  Truck, 
  Train, 
  Store, 
  Database 
} from "lucide-react";

export default function Home() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [activeTicketId, setActiveTicketId] = useState<string>("");
  const [selectedRouteId, setSelectedRouteId] = useState<string>("");
  const [costMitigated, setCostMitigated] = useState<number>(0);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initialize mock tickets on mount
  useEffect(() => {
    setTickets(JSON.parse(JSON.stringify(mockTickets)));
    if (mockTickets.length > 0) {
      setActiveTicketId(mockTickets[0].id);
    }
  }, []);

  const activeTicket = tickets.find(t => t.id === activeTicketId);
  const pendingTickets = tickets.filter(t => t.status === "pending");
  const resolvedTickets = tickets.filter(t => t.status === "resolved");

  // Selected route object
  const selectedRoute = activeTicket?.routeOptions.find(
    r => r.routeId === selectedRouteId
  );

  // Reset demo
  const handleReset = () => {
    setTickets(JSON.parse(JSON.stringify(mockTickets)));
    setActiveTicketId(mockTickets[0].id);
    setSelectedRouteId("");
    setCostMitigated(0);
    showToast("System reset! Triage queue re-populated.");
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Authorize a route option
  const handleAuthorize = () => {
    if (!activeTicket || !selectedRouteId || !selectedRoute) return;

    const currentTicketId = activeTicket.id;
    setResolvingId(currentTicketId);

    // Track statistics: We can calculate estimated savings based on delay costs
    // Nordic Rail case: idle time costs 12,000/day. The alternate route saves hours or draws stock.
    // Let's add a visual animation pause before resolving
    setTimeout(() => {
      // Calculate mitigated cost (arbitrary fun formula for simulation value)
      let savings = 0;
      if (currentTicketId === "TKT-2041") {
        // Delay is 72h (3 days) costing 12,000/day = 36,000. 
        // Route B costs 8,500 but saves 60h, meaning we idle only 12h (0.5 days = 6,000 cost). Total cost: 14,500. Total savings: 21,500
        // Route C costs 0 but saves all time. Total savings: 36,000
        // Route A costs 1,500 but saves 48h (idles 24h = 12,000 cost). Total cost: 13,500. Total savings: 22,500
        if (selectedRoute.method === "Inventory Drawdown") savings = 36000;
        else if (selectedRoute.method === "Diverted Rail") savings = 22500;
        else if (selectedRoute.method === "Heavy Haul Truck") savings = 21500;
      } else if (currentTicketId === "TKT-3022") {
        // Pulpwood delay is 48h. Paper Mill closure risk. Let's assume delay cost is €15,000.
        // Route A costs 4,200, saves 40h. Total savings: 10,800.
        // Route B costs 3,100, saves 32h. Total savings: 8,900.
        // Route C costs 1,200 internal fee, internal transfer drawdown. Savings: 13,800.
        if (selectedRoute.method === "Inventory Drawdown") savings = 13800;
        else if (selectedRoute.method === "Spot Market Purchase") savings = 10800;
        else if (selectedRoute.method === "Heavy Haul Truck") savings = 8900;
      } else if (currentTicketId === "TKT-4105") {
        // Wildfire closure: delay is 5 days (120h). Veneer plant idles on day 2. Assume €25,000 delay cost.
        // Route A costs 5,400, saves 96h. Savings: 19,600.
        // Route B costs 2,900, saves 72h. Savings: 12,100.
        // Route C costs 11,500, saves 24h. Savings: 8,500. (high premium)
        if (selectedRoute.method === "Heavy Haul Truck") savings = 19600;
        else if (selectedRoute.method === "Diverted Rail") savings = 12100;
        else if (selectedRoute.method === "Spot Market Purchase") savings = 8500;
      }

      setCostMitigated(prev => prev + savings);

      setTickets(prev => 
        prev.map(t => 
          t.id === currentTicketId 
            ? { ...t, status: "resolved", authorizedRouteId: selectedRouteId } 
            : t
        )
      );

      showToast(`Successfully authorized ${selectedRoute.method} for shipment ${activeTicket.extractedData.impactedShipmentId}! €${savings.toLocaleString()} saved.`);
      
      // Auto-select next pending ticket
      const remainingPending = tickets.filter(t => t.id !== currentTicketId && t.status === "pending");
      if (remainingPending.length > 0) {
        setActiveTicketId(remainingPending[0].id);
      } else {
        setActiveTicketId("");
      }
      
      setSelectedRouteId("");
      setResolvingId(null);
    }, 1200);
  };

  // Helper for rendering route icons
  const getRouteIcon = (method: string) => {
    switch (method) {
      case "Heavy Haul Truck":
        return <Truck className="w-5 h-5" />;
      case "Diverted Rail":
        return <Train className="w-5 h-5" />;
      case "Spot Market Purchase":
        return <Store className="w-5 h-5" />;
      case "Inventory Drawdown":
        return <Database className="w-5 h-5" />;
      default:
        return <Truck className="w-5 h-5" />;
    }
  };

  // Highlight helper for email body text
  const highlightEmailText = (body: string, extracted: any) => {
    let highlighted = body;
    
    // Highlight keys
    const toHighlight = [
      extracted.impactedShipmentId,
      extracted.materialType,
      extracted.volume,
      extracted.delayReason
    ];

    // Escape regex characters
    const escapeRegExp = (string: string) => {
      return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    };

    // Render markdown or html style highlights
    return (
      <span className="whitespace-pre-wrap leading-relaxed block text-emerald-100/90 font-mono text-sm">
        {body.split('\n').map((line, idx) => {
          let elements: React.ReactNode[] = [line];
          
          toHighlight.forEach(term => {
            if (!term) return;
            const newElements: React.ReactNode[] = [];
            
            elements.forEach(el => {
              if (typeof el === 'string') {
                const parts = el.split(new RegExp(`(${escapeRegExp(term)})`, 'gi'));
                parts.forEach((part, index) => {
                  if (part.toLowerCase() === term.toLowerCase()) {
                    newElements.push(
                      <mark key={`${idx}-${index}-${term}`} className="bg-amber-500/25 border-b border-amber-400 text-amber-200 px-1 py-0.5 rounded font-semibold">
                        {part}
                      </mark>
                    );
                  } else {
                    newElements.push(part);
                  }
                });
              } else {
                newElements.push(el);
              }
            });
            elements = newElements;
          });

          return (
            <span key={idx} className="block mb-2">
              {elements}
            </span>
          );
        })}
      </span>
    );
  };

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-slate-950 text-slate-100 font-sans antialiased select-none">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 bg-emerald-900/90 border border-emerald-500/50 text-emerald-100 px-5 py-4 rounded-xl shadow-2xl backdrop-blur-md animate-bounce">
          <CheckCircle className="w-6 h-6 text-emerald-400 shrink-0" />
          <span className="font-medium text-sm">{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur-md sticky top-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600/20 border border-emerald-500/30 p-2 rounded-lg text-emerald-400 shadow-inner">
              <Layers className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                TimberFlow Triage <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/30 text-emerald-400">PROTOTYPE</span>
              </h1>
              <p className="text-xs text-slate-400">Heavy Raw Material Delay Mitigation Platform</p>
            </div>
          </div>

          {/* Queue Statistics */}
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <div className="flex items-center gap-2 bg-slate-800/40 border border-slate-700/50 px-3.5 py-1.5 rounded-lg">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-400">Queue:</span>
              <span className="font-bold text-white">{pendingTickets.length} Pending</span>
            </div>
            <div className="flex items-center gap-2 bg-slate-800/40 border border-slate-700/50 px-3.5 py-1.5 rounded-lg">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-400">Resolved:</span>
              <span className="font-bold text-white">{resolvedTickets.length}</span>
            </div>
            <div className="flex items-center gap-2 bg-emerald-900/20 border border-emerald-500/25 px-3.5 py-1.5 rounded-lg">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-300">Savings:</span>
              <span className="font-bold text-emerald-400">€{costMitigated.toLocaleString()}</span>
            </div>
            
            {resolvedTickets.length > 0 || pendingTickets.length === 0 ? (
              <button 
                onClick={handleReset}
                className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-lg border border-slate-700/50 transition duration-200 text-xs cursor-pointer active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reset Queue
              </button>
            ) : null}
          </div>
        </div>
      </header>

      {/* Main Dashboard Layout */}
      <main className="max-w-7xl w-full mx-auto p-4 lg:p-6 flex-1 flex flex-col min-h-0">
        
        {pendingTickets.length === 0 ? (
          /* Empty Queue State */
          <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-slate-800 rounded-2xl bg-slate-900/25 p-12 text-center my-8">
            <div className="bg-emerald-950/60 p-5 rounded-full border border-emerald-500/20 text-emerald-400 mb-4">
              <ShieldCheck className="w-12 h-12" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Triage Queue Cleared</h2>
            <p className="text-slate-400 max-w-md mb-6">
              All incoming B2B supplier delay tickets have been resolved, and logistics reroutes are authorized.
            </p>
            <div className="flex items-center gap-4">
              <div className="bg-slate-850 px-4 py-2 rounded-lg text-slate-300 text-sm border border-slate-800">
                Total Mitigated Idle Costs: <span className="font-bold text-emerald-400">€{costMitigated.toLocaleString()}</span>
              </div>
              <button 
                onClick={handleReset}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-5 py-2.5 rounded-xl transition duration-200 cursor-pointer shadow-lg shadow-emerald-900/30"
              >
                <RefreshCw className="w-4 h-4" />
                Re-populate Simulation Queue
              </button>
            </div>
          </div>
        ) : (
          /* Split Screen Active View */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0 items-stretch">
            
            {/* LEFT COLUMN: Queue & Unstructured Email Viewer (lg:col-span-5) */}
            <section className="lg:col-span-5 flex flex-col gap-4 min-h-0">
              
              {/* Ticket List Sidebar (Minified queue selection) */}
              <div className="bg-slate-900/40 border border-slate-800/80 rounded-xl p-3 flex gap-2.5 overflow-x-auto shrink-0 scrollbar-thin">
                {tickets.map(t => {
                  const isSelected = t.id === activeTicketId;
                  const isResolved = t.status === "resolved";
                  
                  return (
                    <button
                      key={t.id}
                      onClick={() => {
                        if (!isResolved) {
                          setActiveTicketId(t.id);
                          setSelectedRouteId("");
                        }
                      }}
                      disabled={isResolved}
                      className={`flex flex-col text-left p-2.5 rounded-lg border text-xs min-w-[140px] shrink-0 transition-all cursor-pointer relative ${
                        isResolved 
                          ? "opacity-50 border-slate-900 bg-slate-950/40 cursor-not-allowed" 
                          : isSelected
                            ? "bg-slate-800/80 border-emerald-500/50 shadow-md ring-1 ring-emerald-500/20"
                            : "bg-slate-900/70 border-slate-800 hover:bg-slate-850 hover:border-slate-700"
                      }`}
                    >
                      {isResolved && (
                        <span className="absolute top-1.5 right-1.5 bg-emerald-950 text-emerald-400 px-1 py-0.5 rounded text-[8px] font-bold border border-emerald-500/30">
                          RESOLVED
                        </span>
                      )}
                      
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          t.extractedData.priority === "High" ? "bg-rose-500" : "bg-amber-500"
                        }`} />
                        <span className="font-semibold text-slate-300">{t.id}</span>
                      </div>
                      
                      <span className="font-bold text-white truncate max-w-[120px]">{t.extractedData.materialType}</span>
                      <span className="text-[10px] text-slate-400 mt-0.5 truncate">{t.extractedData.volume} • {t.extractedData.impactedShipmentId}</span>
                    </button>
                  );
                })}
              </div>

              {/* Email Client Container */}
              <div className="flex-1 bg-slate-900/60 border border-slate-800 rounded-2xl flex flex-col min-h-[400px] lg:min-h-0 overflow-hidden shadow-xl">
                
                {/* Email Header */}
                <div className="p-4 border-b border-slate-800/80 bg-slate-900/30 shrink-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-slate-850 border border-slate-800 p-2.5 rounded-xl text-slate-400">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-400 flex items-center gap-2">
                          From: <span className="font-mono text-emerald-400">{activeTicket?.email.sender}</span>
                        </div>
                        <h3 className="text-sm font-semibold text-white mt-1">
                          {activeTicket?.email.subject}
                        </h3>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 shrink-0 bg-slate-950 px-2 py-0.5 rounded border border-slate-900">
                      {activeTicket ? new Date(activeTicket.email.timestamp).toLocaleTimeString() : ""}
                    </span>
                  </div>
                </div>

                {/* Email Body */}
                <div className="flex-1 p-5 overflow-y-auto bg-slate-950/60 relative">
                  {/* Subtle watermarked background visual */}
                  <div className="absolute inset-0 bg-radial-gradient from-emerald-500/5 to-transparent pointer-events-none" />
                  
                  <div className="relative z-10">
                    <div className="mb-4 text-[10px] text-amber-500/80 font-bold tracking-wider flex items-center gap-1.5 uppercase shrink-0">
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      AI Pipeline Highlighted Unstructured Variables:
                    </div>
                    
                    {activeTicket && highlightEmailText(activeTicket.email.body, activeTicket.extractedData)}
                  </div>
                </div>
              </div>
            </section>

            {/* RIGHT COLUMN: AI Parsed Parameters & Routing Options (lg:col-span-7) */}
            <section className="lg:col-span-7 flex flex-col gap-6 min-h-0">
              
              {/* Box 1: Extracted Variables Card */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl shrink-0">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-white tracking-wide uppercase flex items-center gap-2">
                    <ShieldCheck className="w-4.5 h-4.5 text-emerald-400" />
                    AI Structuring Analysis
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    <Sparkles className="w-3.5 h-3.5" />
                    Confidence: 98%
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="bg-slate-950/65 border border-slate-800/80 p-3 rounded-xl flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Package className="w-3 h-3 text-emerald-500" /> Material
                    </span>
                    <span className="text-sm font-bold text-white truncate">{activeTicket?.extractedData.materialType}</span>
                  </div>

                  <div className="bg-slate-950/65 border border-slate-800/80 p-3 rounded-xl flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Layers className="w-3 h-3 text-emerald-500" /> Volume
                    </span>
                    <span className="text-sm font-bold text-white">{activeTicket?.extractedData.volume}</span>
                  </div>

                  <div className="bg-slate-950/65 border border-slate-800/80 p-3 rounded-xl flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-rose-500" /> Ship ID
                    </span>
                    <span className="text-sm font-bold text-slate-200">{activeTicket?.extractedData.impactedShipmentId}</span>
                  </div>

                  <div className="bg-slate-950/65 border border-slate-800/80 p-3 rounded-xl flex flex-col col-span-2 sm:col-span-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-500" /> AI-Parsed Delay Reason
                    </span>
                    <span className="text-xs font-bold text-amber-300 truncate">{activeTicket?.extractedData.delayReason}</span>
                  </div>

                  <div className="bg-slate-950/65 border border-slate-800/80 p-3 rounded-xl flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400" /> Original ETA
                    </span>
                    <span className="text-[11px] font-mono text-slate-300">
                      {activeTicket ? new Date(activeTicket.extractedData.originalETA).toLocaleDateString() : ""}{" "}
                      {activeTicket ? new Date(activeTicket.extractedData.originalETA).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ""}
                    </span>
                  </div>

                  <div className="bg-slate-950/65 border border-slate-800/80 p-3 rounded-xl flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-rose-400" /> Revised ETA (Delayed)
                    </span>
                    <span className="text-[11px] font-mono text-rose-400 font-semibold">
                      {activeTicket ? new Date(activeTicket.extractedData.newETA).toLocaleDateString() : ""}{" "}
                      {activeTicket ? new Date(activeTicket.extractedData.newETA).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : ""}
                    </span>
                  </div>
                </div>
              </div>

              {/* Box 2: Reroute Options Selectable Cards */}
              <div className="flex-1 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col min-h-0">
                <div className="mb-3 shrink-0">
                  <h3 className="text-sm font-bold text-white tracking-wide uppercase flex items-center gap-2">
                    <Activity className="w-4.5 h-4.5 text-emerald-400" />
                    AI Recommended Transport Solutions
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Select an optimized option to override the delay pipeline.</p>
                </div>

                {/* Grid of 3 route options */}
                <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 min-h-[220px]">
                  {activeTicket?.routeOptions.map((opt) => {
                    const isSelected = opt.routeId === selectedRouteId;
                    const confidenceColor = 
                      opt.confidenceScore >= 90 
                        ? "text-emerald-400 border-emerald-500/20 bg-emerald-950/30" 
                        : opt.confidenceScore >= 80 
                          ? "text-amber-400 border-amber-500/20 bg-amber-950/30" 
                          : "text-slate-400 border-slate-800 bg-slate-950/30";

                    return (
                      <div
                        key={opt.routeId}
                        onClick={() => setSelectedRouteId(opt.routeId)}
                        className={`p-4 rounded-xl border transition-all duration-300 cursor-pointer relative group flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                          isSelected
                            ? "bg-emerald-950/35 border-emerald-500 ring-2 ring-emerald-500/10 shadow-lg shadow-emerald-950/20 scale-[1.01]"
                            : "bg-slate-950/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80 hover:scale-[1.005]"
                        }`}
                      >
                        {/* Selector indicator */}
                        <div className={`absolute top-4 left-4 w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                          isSelected ? "border-emerald-500 bg-emerald-500 text-slate-950" : "border-slate-700 group-hover:border-slate-500"
                        }`}>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-slate-950" />}
                        </div>

                        {/* Route details */}
                        <div className="pl-6 flex-1 flex flex-col">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="bg-slate-850 text-slate-200 px-2 py-0.5 rounded text-xs font-semibold flex items-center gap-1.5 border border-slate-800">
                              {getRouteIcon(opt.method)}
                              {opt.method}
                            </span>
                            
                            <span className={`text-[10px] px-2 py-0.5 rounded font-mono border ${confidenceColor}`}>
                              Match Confidence: {opt.confidenceScore}%
                            </span>
                          </div>

                          {/* Reasoning Field (Forestry Context requirement) */}
                          <p className="text-xs text-slate-300 leading-relaxed mt-2.5 bg-slate-900/50 p-2.5 rounded-lg border border-slate-850/60 font-medium">
                            {opt.reasoning}
                          </p>
                        </div>

                        {/* Route cost and timing stats */}
                        <div className="flex sm:flex-col items-end justify-between sm:justify-start gap-1 shrink-0 text-right min-w-[110px] pt-1">
                          <div>
                            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Est. Arrival</div>
                            <div className="text-xs font-bold text-white">{opt.timeRecovered.split(' (')[0]}</div>
                            <div className="text-[9px] text-slate-400">{opt.timeRecovered.includes('(') ? `(${opt.timeRecovered.split(' (')[1]}` : ''}</div>
                          </div>

                          <div className="sm:mt-3">
                            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Cost Impact</div>
                            <div className={`text-sm font-bold ${
                              opt.costImpact === 0 ? "text-emerald-400" : "text-amber-400"
                            }`}>
                              {opt.costImpact === 0 ? "€0 (Stock)" : `+€${opt.costImpact.toLocaleString()}`}
                            </div>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>

                {/* Footer Action Approval */}
                <div className="mt-4 pt-4 border-t border-slate-800 shrink-0">
                  {selectedRoute ? (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-emerald-950/20 border border-emerald-500/20 p-4 rounded-xl">
                      <div className="flex-1">
                        <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-emerald-400 animate-spin" />
                          Reroute Parameters Confirmed
                        </div>
                        <p className="text-xs text-slate-300 mt-1">
                          Authorizing <span className="font-bold text-white">{selectedRoute.method}</span>. Cost Impact:{" "}
                          <span className="font-bold text-amber-400">€{selectedRoute.costImpact.toLocaleString()}</span>. Est. recovery:{" "}
                          <span className="font-bold text-emerald-400">{selectedRoute.timeRecovered.split(' (')[0]}</span>.
                        </p>
                      </div>

                      <button
                        onClick={handleAuthorize}
                        disabled={resolvingId !== null}
                        className={`bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3 rounded-xl transition duration-200 shadow-lg shadow-emerald-900/40 flex items-center justify-center gap-2 cursor-pointer active:scale-95 shrink-0 ${
                          resolvingId !== null ? "opacity-75 cursor-wait" : ""
                        }`}
                      >
                        {resolvingId !== null ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Dispatching...
                          </>
                        ) : (
                          <>
                            Authorize Action
                            <ArrowRight className="w-4.5 h-4.5" />
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl text-center">
                      <p className="text-xs text-slate-400">
                        Please select one of the AI recommended transport solutions above to authorize the triage override.
                      </p>
                    </div>
                  )}
                </div>

              </div>
            </section>

          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-900/80 bg-slate-950 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
          <span>&copy; 2026 TimberFlow Systems. All mock telemetry simulated locally.</span>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-500">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" /> Sandbox Environment
            </span>
            <span className="text-slate-500">Version 2.4.0-triage</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
