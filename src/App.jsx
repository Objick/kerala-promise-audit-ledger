import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { promises as initialPromises } from './data/promises';
import { db } from './services/db';

// Custom SVG Alliance symbols (LDF, UDF, NDA)
function AllianceSymbol({ party, size = 20, showLabel = true }) {
  const isLDF = party === 'LDF';
  const isUDF = party === 'UDF';
  const isNDA = party === 'NDA';

  const renderSVG = () => {
    if (isLDF) {
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="filter drop-shadow-[0_0_4px_rgba(239,68,68,0.3)]">
          <circle cx="20" cy="20" r="20" fill="#ef4444" />
          <path d="M20 6 L24.5 16 H35 L26.5 22.5 L30 33 L20 26.5 L10 33 L13.5 22.5 L5 16 H15.5 Z" fill="white" />
        </svg>
      );
    }
    if (isUDF) {
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="filter drop-shadow-[0_0_4px_rgba(37,99,235,0.3)]">
          <path d="M20 2 L4 7 V 20 C 4 30 11 37 20 40 C 29 37 36 30 36 20 V 7 Z" fill="#2563eb" />
          <path d="M20 10 C18.5 10 18 11.5 18 13 V24 H15 V19 C15 17.5 14 17 13.5 17 C13 17 12 17.5 12 19 V28 C12 32 15 35 19 35 H21 C25 35 28 32 28 28 V16 C28 14.5 27 14 26.5 14 C26 14 25 14.5 25 16 V24 H24 V13 C24 11.5 23.5 10 22 10 C21 10 20.5 10.5 20.5 11.5 V21 H19.5 V11.5 C19.5 10.5 19 10 18 10 Z" fill="white" />
        </svg>
      );
    }
    if (isNDA) {
      return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="filter drop-shadow-[0_0_4px_rgba(234,88,12,0.3)]">
          <path d="M20 2 L38 20 L20 38 L2 20 Z" fill="#ea580c" />
          <path d="M20 11 C20 16 16 20 11 20 C16 20 20 24 20 29 C20 24 24 20 29 20 C24 20 20 16 20 11 Z" fill="white" />
        </svg>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col items-center select-none shrink-0">
      {renderSVG()}
      {showLabel && (
        <span className="font-mono text-[9px] uppercase text-slate-400 mt-1.5 tracking-wider leading-none font-bold">
          {party}
        </span>
      )}
    </div>
  );
}

// Glowing background graphic watermark (Disabled to protect neutrality and maintain flat matte charcoal aesthetics)
const GlowingGlobe = () => null;

// Count-up stats widget helper
function CountUp({ end, duration = 1200 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [end, duration]);

  return <span className="font-display text-4xl font-extrabold text-white leading-none tracking-tight">{count}</span>;
}

// Interactive Niyamasabha seating chart (Dynamic Seats)
function AssemblyChamber({ selectedParties, setSelectedParties, onReset, setToastMessage, udfSeats = 102, ldfSeats = 35, ndaSeats = 3 }) {
  const rows = [
    { radius: 55, count: 22 },
    { radius: 85, count: 30 },
    { radius: 115, count: 40 },
    { radius: 145, count: 48 },
  ];

  let seatIndex = 0;
  const seats = [];

  rows.forEach((row, rowIndex) => {
    const { radius, count } = row;
    for (let i = 0; i < count; i++) {
      // Angle from 190 deg to 350 deg (semi-circle curving up)
      const angleDeg = 190 + (i / (count - 1)) * 160;
      const angleRad = (angleDeg * Math.PI) / 180;
      
      const cx = 200;
      const cy = 175;
      const x = cx + radius * Math.cos(angleRad);
      const y = cy + radius * Math.sin(angleRad);
      
      let party = 'UDF';
      let color = '#2563eb'; // UDF blue
      
      if (seatIndex < ldfSeats) { // LDF seats
        party = 'LDF';
        color = '#ef4444'; // LDF red
      } else if (seatIndex >= 140 - ndaSeats) { // NDA seats
        party = 'NDA';
        color = '#ea580c'; // NDA orange
      }
      
      seats.push({
        id: seatIndex,
        x,
        y,
        party,
        color,
        row: rowIndex + 1,
        seatNum: i + 1
      });
      
      seatIndex++;
    }
  });

  const handleSeatClick = (party) => {
    if (party === 'NDA') {
      setToastMessage("NDA holds no ruling promises in this ledger.");
      return;
    }
    
    if (selectedParties.includes(party) && selectedParties.length === 1) {
      setSelectedParties([]);
    } else {
      setSelectedParties([party]);
    }
  };

  return (
    <div className="assembly-chamber-container p-6 rounded-2xl flex flex-col items-center gap-4 relative overflow-hidden select-none w-full max-w-lg mx-auto">
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(to_right,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
      
      <div className="flex items-center justify-between w-full border-b border-white/[0.06] pb-3 z-10">
        <div className="space-y-0.5">
          <span className="text-[9px] font-mono uppercase tracking-widest text-slate-500 font-bold block">Niyamasabha Chamber</span>
          <h4 className="text-[11px] font-display font-extrabold text-white uppercase tracking-wide">Interactive Legislative Benchmap</h4>
        </div>
        <button 
          onClick={onReset}
          className="text-[9px] font-mono uppercase tracking-wider text-slate-400 hover:text-white bg-slate-900 border border-white/[0.08] hover:border-indigo-500/30 px-2.5 py-1 rounded transition-colors cursor-pointer"
        >
          Reset View
        </button>
      </div>

      <div className="w-full flex justify-center py-2">
        <svg viewBox="0 0 400 200" className="z-10 relative w-full h-auto max-w-[400px] shrink-0">
          {/* Speaker Platform */}
          <path d="M170 190 L230 190 L220 165 L180 165 Z" fill="#0f172a" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
          <text x="200" y="181" textAnchor="middle" className="font-mono text-[8px] fill-slate-400 font-bold uppercase tracking-wider">Speaker</text>
          
          {/* Concentric seat dots */}
          {seats.map((seat) => {
            const isSelected = selectedParties.includes(seat.party);
            const isAnySelected = selectedParties.length > 0;
            
            let opacity = 1;
            if (isAnySelected && !isSelected) {
              opacity = 0.2;
            }
            
            return (
              <circle
                key={seat.id}
                cx={seat.x}
                cy={seat.y}
                r="4.5"
                fill={seat.color}
                style={{ '--seat-color': seat.color }}
                className="assembly-seat-dot"
                opacity={opacity}
                onClick={() => handleSeatClick(seat.party)}
              >
                <title>{`${seat.party} Bench - Row ${seat.row}, Seat ${seat.seatNum}`}</title>
              </circle>
            );
          })}
        </svg>
      </div>
      
      {/* Legend Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-[9px] font-mono mt-1 z-10">
        <button 
          onClick={() => handleSeatClick('LDF')}
          className={`flex items-center gap-1.5 transition-colors cursor-pointer px-2 py-1 rounded bg-slate-950/40 border border-white/[0.04] ${selectedParties.includes('LDF') ? 'text-red-400 border-red-500/20' : 'text-slate-400 hover:text-white'}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#ef4444] shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
          <span>LDF Opposition ({ldfSeats})</span>
        </button>
        
        <button 
          onClick={() => handleSeatClick('UDF')}
          className={`flex items-center gap-1.5 transition-colors cursor-pointer px-2 py-1 rounded bg-slate-950/40 border border-white/[0.04] ${selectedParties.includes('UDF') ? 'text-blue-400 border-blue-500/20' : 'text-slate-400 hover:text-white'}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#2563eb] shadow-[0_0_8px_rgba(37,99,235,0.5)]" />
          <span>UDF Government ({udfSeats})</span>
        </button>

        <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-slate-950/40 border border-white/[0.04] text-slate-500">
          <span className="w-1.5 h-1.5 rounded-full bg-[#ea580c]" />
          <span>NDA ({ndaSeats})</span>
        </div>
      </div>
    </div>
  );
}

// Helper resolver for verification steps
function getVerificationStages(row) {
  if (row.timelineEvents) {
    return row.timelineEvents;
  }
  
  const stages = [
    { text: "Political Announcement", status: "Verified" },
    { text: "Administrative Process Initiation", status: "Pending" },
    { text: "Official Approval", status: "Pending" },
    { text: "Ground-Level Implementation", status: "Pending" },
    { text: "Independent Verification", status: "Pending" }
  ];

  if (row.status === 'Fulfilled') {
    stages[1].status = 'Verified';
    stages[2].status = 'Verified';
    stages[3].status = 'Verified';
    stages[4].status = 'Verified';
  } else if (row.status === 'Partial') {
    stages[1].status = 'Verified';
    stages[2].status = 'Verified';
    stages[3].status = 'Initiated';
    stages[4].status = 'Pending';
  } else if (row.status === 'In Progress') {
    stages[1].status = 'Initiated';
    stages[2].status = 'Pending';
    stages[3].status = 'Pending';
    stages[4].status = 'Pending';
  } else if (row.status === 'Broken') {
    stages[1].status = 'Failed';
    stages[2].status = 'Failed';
    stages[3].status = 'Failed';
    stages[4].status = 'Failed';
  } else if (row.status === 'Disputed') {
    stages[1].status = 'Verified';
    stages[2].status = 'Verified';
    stages[3].status = 'Disputed';
    stages[4].status = 'Disputed';
  } else if (row.status === 'Unverifiable') {
    stages[1].status = 'Unverifiable';
    stages[2].status = 'Unverifiable';
    stages[3].status = 'Unverifiable';
    stages[4].status = 'Unverifiable';
  } else {
    stages[1].status = 'Pending';
  }
  
  return stages;
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  // Site settings state (fully configurable copy, disclaimer, methodology, seats)
  const [siteSettings, setSiteSettings] = useState(() => {
    const cached = localStorage.getItem('kl_site_settings');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error(e);
      }
    }
    return {
      siteName: "Kerala Politics Audit System",
      footerCredit: "Developed by Nadeem Nazar",
      heroHeadline: "Kerala Politics Audit System",
      heroDescription: "An independent civic audit registry tracking manifesto commitments, cabinet decisions, departmental orders, and implementation claims using publicly accessible documentary evidence.",
      disclaimer: "This platform is maintained independently and is not affiliated with any political party, election campaign, ministry, or state institution.",
      notice: "Audit labels reflect currently available documentation and may change when new primary evidence emerges. Classification does not represent political endorsement or opposition.",
      methodology1Title: "Manifesto Extraction",
      methodology1Desc: "Extract commitments directly from officially published manifesto documents.",
      methodology2Title: "Administrative Verification",
      methodology2Desc: "Cross-reference promises against cabinet decisions, assembly proceedings, government orders, tenders, and departmental records.",
      methodology3Title: "Documentary Evidence Review",
      methodology3Desc: "Review implementation claims using publicly accessible reports, project bulletins, budget records, and document-supported journalism.",
      methodology4Title: "Ledger Classification",
      methodology4Desc: "Assign audit status labels based on verifiable implementation evidence available at the time of review.",
      udfSeats: 102,
      ldfSeats: 35,
      ndaSeats: 3,
      contactEmail: "nadeemnazar@example.com",
    };
  });

  // Sync settings to localStorage
  useEffect(() => {
    localStorage.setItem('kl_site_settings', JSON.stringify(siteSettings));
  }, [siteSettings]);

  // Fetch promises from database on mount
  useEffect(() => {
    async function loadData() {
      try {
        const data = await db.fetchPromises();
        if (data && data.length > 0) {
          setPromises(data);
        }
      } catch (e) {
        console.error("Database loading error:", e);
      }
    }
    loadData();
  }, []);

  // Promises State (Initialized from LocalStorage for complete administrative control)
  const [promises, setPromises] = useState(() => {
    const cached = localStorage.getItem('kl_politics_promises');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error(e);
      }
    }
    return initialPromises;
  });

  const [toastMessage, setToastMessage] = useState("");
  const [showResultModal, setShowResultModal] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Administrative Control Center States (Enforcing build-time isolation for public vs admin sites)
  const [isAdminView, setIsAdminView] = useState(() => {
    const mode = import.meta.env.VITE_APP_MODE;
    if (mode === 'admin') {
      return true;
    }
    if (mode === 'public') {
      return false;
    }
    // Allow URL toggle in local development fallback
    if (import.meta.env.DEV) {
      const params = new URLSearchParams(window.location.search);
      return params.get('admin') === 'true' || window.location.hash === '#admin';
    }
    return false;
  });

  const [adminPassword, setAdminPassword] = useState("");
  const [isAdminAuthorized, setIsAdminAuthorized] = useState(() => {
    return !!sessionStorage.getItem('kl_admin_session');
  });
  
  const [adminPasswordDb, setAdminPasswordDb] = useState(() => {
    return localStorage.getItem('kl_admin_password') || 'admin';
  });

  const [adminSubTab, setAdminSubTab] = useState("add"); // 'add', 'manage', 'audits', 'settings', 'security'
  const [editingPromise, setEditingPromise] = useState(null);
  const [editingAudit, setEditingAudit] = useState(null);

  // New Promise creation form state
  const [newPromiseForm, setNewPromiseForm] = useState({
    party: "UDF",
    term: "2026-31",
    category: "Welfare",
    title: "",
    description: "",
    status: "Pending",
    progress: 0,
    auditNote: "",
    sourceType: "Official UDF Manifesto 2026 PDF",
    verificationMethod: "Subsidies allocation audit pending",
    evidenceName: "Manifesto Reference Link",
    evidenceUrl: "",
    requiredSources: "",
    sourceConfidenceScore: "High (95%)"
  });

  // Filter states
  const [selectedParties, setSelectedParties] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [selectedTerms, setSelectedTerms] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Accordion state
  const [expandedRows, setExpandedRows] = useState({});

  // Citizen Audits State (moderated by admin)
  const [citizenAudits, setCitizenAudits] = useState(() => {
    const cached = localStorage.getItem('kl_citizen_audits');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error(e);
      }
    }
    
    // Seed mock data for a live-feeling ledger
    return [
      {
        id: "seed-ca-1",
        promiseId: "udf-u1",
        name: "Hrishikesh K. (Ernakulam District)",
        action: "Report Ground Progress",
        url: "https://www.thehindu.com/news/national/kerala/ksrtc-begins-preparations-for-free-travel-scheme/article68221041.ece",
        notes: "Spoke with KSRTC Depot manager in Ernakulam. They received preliminary survey forms from the Transport Department to estimate female passenger load on fast-passenger and ordinary services. Circular has not been officially released to conductors yet.",
        timestamp: "May 25, 2026 at 10:15 AM",
        isApproved: true
      },
      {
        id: "seed-ca-2",
        promiseId: "ldf-l8",
        name: "Adv. S. Madhavan (Thiruvananthapuram)",
        action: "Submit Primary Source Link",
        url: "https://www.livelaw.in/news-updates/kerala-high-court-krail-silverline-land-acquisition-notification-withdrawn-221098",
        notes: "High Court order in early 2023 recorded the Revenue Department's withdrawal of the special officers appointed for land acquisition. This confirms the project was shelved at the administrative level before the election.",
        timestamp: "May 24, 2026 at 4:30 PM",
        isApproved: true
      }
    ];
  });

  // Track popstate to support browser back button navigating out of admin panel
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      setIsAdminView(params.get('admin') === 'true' || window.location.hash === '#admin');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateToAdminView = () => {
    window.history.pushState({}, '', '?admin=true');
    setIsAdminView(true);
  };

  const navigateToUserView = () => {
    window.history.pushState({}, '', window.location.pathname);
    setIsAdminView(false);
  };

  // Sync promises to LocalStorage
  useEffect(() => {
    localStorage.setItem('kl_politics_promises', JSON.stringify(promises));
  }, [promises]);

  // Sync audits to LocalStorage
  useEffect(() => {
    localStorage.setItem('kl_citizen_audits', JSON.stringify(citizenAudits));
  }, [citizenAudits]);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const toggleRow = (id) => {
    setExpandedRows(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleShare = (id, e) => {
    e.stopPropagation();
    const shareUrl = `${window.location.origin}${window.location.pathname}#promise-${id}`;
    navigator.clipboard.writeText(shareUrl);
    setToastMessage("Audit reference link copied");
  };

  const handlePrint = () => {
    window.print();
  };

  const toggleParty = (party) => {
    if (party === 'All') {
      setSelectedParties([]);
    } else {
      setSelectedParties(prev => 
        prev.includes(party) ? prev.filter(p => p !== party) : [...prev, party]
      );
    }
  };

  const toggleStatus = (status) => {
    if (status === 'All') {
      setSelectedStatuses([]);
    } else {
      setSelectedStatuses(prev => 
        prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]
      );
    }
  };

  const toggleTerm = (term) => {
    if (term === 'All') {
      setSelectedTerms([]);
    } else {
      setSelectedTerms(prev => 
        prev.includes(term) ? prev.filter(t => t !== term) : [...prev, term]
      );
    }
  };

  const handleTabClick = (party, term) => {
    if (selectedParties.length === 1 && selectedParties[0] === party && selectedTerms.length === 1 && selectedTerms[0] === term) {
      setSelectedParties([]);
      setSelectedTerms([]);
    } else {
      setSelectedParties([party]);
      setSelectedTerms([term]);
    }
  };

  const isTabActive = (party, term) => {
    return selectedParties.length === 1 && selectedParties[0] === party && selectedTerms.length === 1 && selectedTerms[0] === term;
  };

  const resetAllFilters = () => {
    setSelectedParties([]);
    setSelectedStatuses([]);
    setSelectedTerms([]);
    setSearchQuery("");
  };

  // Administrative handlers
  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminPassword === adminPasswordDb) {
      setIsAdminAuthorized(true);
      sessionStorage.setItem('kl_admin_session', 'true');
      setToastMessage("Authentication successful.");
    } else {
      setToastMessage("Invalid credentials.");
    }
  };

  const handleLogout = () => {
    setIsAdminAuthorized(false);
    sessionStorage.removeItem('kl_admin_session');
    setAdminPassword("");
    setToastMessage("Signed out of session.");
  };

  const handleAddPromise = (e) => {
    e.preventDefault();
    if (!newPromiseForm.title.trim() || !newPromiseForm.description.trim()) {
      setToastMessage("Please enter title and description.");
      return;
    }

    const id = `${newPromiseForm.party.toLowerCase()}-new-${Date.now()}`;
    const newRecord = {
      id,
      party: newPromiseForm.party,
      term: newPromiseForm.term,
      category: newPromiseForm.category,
      title: newPromiseForm.title,
      description: newPromiseForm.description,
      status: newPromiseForm.status,
      progress: newPromiseForm.status === 'Fulfilled' ? 100 : (newPromiseForm.status === 'Pending' ? 0 : parseInt(newPromiseForm.progress || 0)),
      auditNote: newPromiseForm.auditNote || "Policy commitment published to tracking ledger.",
      sourceType: newPromiseForm.sourceType,
      verificationMethod: newPromiseForm.verificationMethod,
      dateVerified: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      lastUpdated: new Date().toISOString().split('T')[0],
      evidenceLinks: newPromiseForm.evidenceUrl ? [{ name: newPromiseForm.evidenceName || "Verification Reference", url: newPromiseForm.evidenceUrl }] : [],
      requiredSources: newPromiseForm.requiredSources ? newPromiseForm.requiredSources.split(',').map(s => s.trim()) : [],
      fakeFlag: false,
      fakeReason: "",
      sourceConfidenceScore: newPromiseForm.sourceConfidenceScore || "High (95%)"
    };

    setPromises(prev => [newRecord, ...prev]);
    db.savePromise(newRecord);
    setNewPromiseForm({
      party: "UDF",
      term: "2026-31",
      category: "Welfare",
      title: "",
      description: "",
      status: "Pending",
      progress: 0,
      auditNote: "",
      sourceType: "Official UDF Manifesto 2026 PDF",
      verificationMethod: "Subsidies allocation audit pending",
      evidenceName: "Manifesto Reference Link",
      evidenceUrl: "",
      requiredSources: "",
      sourceConfidenceScore: "High (95%)"
    });
    setToastMessage("Record published successfully!");
  };

  const handleDeletePromise = (id) => {
    if (window.confirm("Are you sure you want to permanently delete this promise record from the registry?")) {
      setPromises(prev => prev.filter(p => p.id !== id));
      db.deletePromise(id);
      setToastMessage("Record deleted.");
    }
  };

  const handleUpdatePromiseStatus = (id, newStatus, newProgress) => {
    const updatedList = promises.map(p => {
      if (p.id === id) {
        const updated = {
          ...p,
          status: newStatus,
          progress: newStatus === 'Fulfilled' ? 100 : (newStatus === 'Pending' ? 0 : newProgress),
          lastUpdated: new Date().toISOString().split('T')[0]
        };
        db.savePromise(updated);
        return updated;
      }
      return p;
    });
    setPromises(updatedList);
    setToastMessage("Status revised successfully.");
  };

  const handleUpdatePromise = (updatedPromise) => {
    setPromises(prev => prev.map(p => p.id === updatedPromise.id ? updatedPromise : p));
    db.savePromise(updatedPromise);
    setEditingPromise(null);
    setToastMessage("Promise updated successfully.");
  };

  const handleDeleteCitizenAudit = (id) => {
    if (window.confirm("Delete this citizen audit entry?")) {
      setCitizenAudits(prev => prev.filter(a => a.id !== id));
      setToastMessage("Citizen audit entry deleted.");
    }
  };

  const handleToggleCitizenAuditApproval = (id) => {
    setCitizenAudits(prev => prev.map(a => {
      if (a.id === id) {
        const nextStatus = !a.isApproved;
        setToastMessage(nextStatus ? "Report approved for public view." : "Report approval revoked.");
        return { ...a, isApproved: nextStatus };
      }
      return a;
    }));
  };

  const handleUpdateCitizenAudit = (updatedAudit) => {
    setCitizenAudits(prev => prev.map(a => a.id === updatedAudit.id ? updatedAudit : a));
    setEditingAudit(null);
    setToastMessage("Citizen audit entry modified.");
  };

  const handleResetDatabase = () => {
    if (window.confirm("WARNING: This will reset the ledger database back to factory defaults. All custom additions and edits will be lost. Proceed?")) {
      setPromises(initialPromises);
      localStorage.removeItem('kl_politics_promises');
      localStorage.removeItem('kl_citizen_audits');
      localStorage.removeItem('kl_site_settings');
      localStorage.removeItem('kl_admin_password');
      setAdminPasswordDb('admin');
      setSiteSettings({
        siteName: "Kerala Politics Audit System",
        footerCredit: "Developed by Nadeem Nazar",
        heroHeadline: "Kerala Politics Audit System",
        heroDescription: "An independent civic audit registry tracking manifesto commitments, cabinet decisions, departmental orders, and implementation claims using publicly accessible documentary evidence.",
        disclaimer: "This platform is maintained independently and is not affiliated with any political party, election campaign, ministry, or state institution.",
        notice: "Audit labels reflect currently available documentation and may change when new primary evidence emerges. Classification does not represent political endorsement or opposition.",
        methodology1Title: "Manifesto Extraction",
        methodology1Desc: "Extract commitments directly from officially published manifesto documents.",
        methodology2Title: "Administrative Verification",
        methodology2Desc: "Cross-reference promises against cabinet decisions, assembly proceedings, government orders, tenders, and departmental records.",
        methodology3Title: "Documentary Evidence Review",
        methodology3Desc: "Review implementation claims using publicly accessible reports, project bulletins, budget records, and document-supported journalism.",
        methodology4Title: "Ledger Classification",
        methodology4Desc: "Assign audit status labels based on verifiable implementation evidence available at the time of review.",
        udfSeats: 102,
        ldfSeats: 35,
        ndaSeats: 3,
        contactEmail: "nadeemnazar@example.com",
      });
      setToastMessage("Ledger and settings reset to factory defaults.");
    }
  };

  const handleAddCitizenAudit = (promiseId, auditRecord) => {
    const newAudit = {
      id: `ca-${Date.now()}`,
      promiseId,
      name: auditRecord.name || "Anonymous Citizen",
      action: auditRecord.action || "Report Ground Progress",
      url: auditRecord.url || "",
      notes: auditRecord.notes || "",
      timestamp: new Date().toLocaleString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric', 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      }),
      isApproved: false // Admin must review and approve!
    };
    setCitizenAudits(prev => [newAudit, ...prev]);
    setToastMessage("Citizen audit submitted! Awaiting administrative verification review.");
  };

  const handleExportDatabase = () => {
    const dataStr = JSON.stringify({
      promises,
      citizenAudits,
      siteSettings,
      adminPasswordDb
    }, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `kerala_politics_audit_db_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    setToastMessage("Database backup exported successfully!");
  };

  const handleImportDatabase = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fileReader = new FileReader();
    fileReader.readAsText(file, "UTF-8");
    fileReader.onload = evt => {
      try {
        const target = JSON.parse(evt.target.result);
        if (target.promises) setPromises(target.promises);
        if (target.citizenAudits) setCitizenAudits(target.citizenAudits);
        if (target.siteSettings) setSiteSettings(target.siteSettings);
        if (target.adminPasswordDb) {
          localStorage.setItem('kl_admin_password', target.adminPasswordDb);
          setAdminPasswordDb(target.adminPasswordDb);
        }
        setToastMessage("Database backup restored successfully!");
      } catch (err) {
        setToastMessage("Error parsing JSON backup file.");
      }
    };
  };

  // Filter logic
  const filteredPromises = promises.filter(p => {
    const matchesSearch = 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.auditNote.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesParty = selectedParties.length === 0 || selectedParties.includes(p.party);
    const matchesStatus = selectedStatuses.length === 0 || selectedStatuses.includes(p.status);
    const matchesTerm = selectedTerms.length === 0 || selectedTerms.includes(p.term);

    return matchesSearch && matchesParty && matchesStatus && matchesTerm;
  });

  // Organize timeline rows with term dividers
  const timelineRows = [];
  let lastSection = null;
  
  filteredPromises.forEach(p => {
    const currentSection = `${p.party}-${p.term}`;
    if (currentSection !== lastSection) {
      lastSection = currentSection;
      timelineRows.push({
        isDivider: true,
        party: p.party,
        term: p.term,
        id: `divider-${currentSection}`
      });
    }
    timelineRows.push(p);
  });

  const getTabStats = (party, term) => {
    const termPromises = promises.filter(p => p.party === party && p.term === term);
    const fulfilled = termPromises.filter(p => p.status === 'Fulfilled').length;
    const partial = termPromises.filter(p => p.status === 'Partial').length;
    const broken = termPromises.filter(p => p.status === 'Broken').length;
    const pending = termPromises.filter(p => p.status === 'Pending').length;
    return { fulfilled, partial, broken, pending };
  };

  const ldf1Stats = getTabStats('LDF', '2016-2021');
  const ldf2Stats = getTabStats('LDF', '2021-2026');

  const getChipStyle = (isSelected, color) => {
    if (isSelected) {
      return {
        backgroundColor: `${color}1A`,
        borderColor: color,
        color: '#ffffff',
        textShadow: `0 0 10px ${color}30`
      };
    }
    return {};
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Fulfilled': return '#10b981';
      case 'Partial': return '#f59e0b';
      case 'Broken': return '#f43f5e';
      case 'In Progress': return '#f97316';
      case 'Pending': return '#3b82f6';
      case 'Unverifiable': return '#a855f7';
      case 'Disputed': return '#64748b';
      default: return '#94a3b8';
    }
  };

  const getStatusStampClass = (status) => {
    switch (status) {
      case 'Fulfilled': return 'ink-stamp ink-stamp-fulfilled';
      case 'Broken': return 'ink-stamp ink-stamp-broken';
      case 'Partial': return 'ink-stamp ink-stamp-partial';
      case 'In Progress': return 'ink-stamp ink-stamp-inprogress';
      case 'Pending': return 'ink-stamp ink-stamp-pending';
      case 'Disputed': return 'ink-stamp ink-stamp-disputed';
      case 'Unverifiable': return 'ink-stamp ink-stamp-unverifiable';
      default: return 'ink-stamp';
    }
  };

  const getStatusStampLabel = (status) => {
    switch (status) {
      case 'Fulfilled': return 'IMPLEMENTED ON GROUND';
      case 'Broken': return 'ABANDONED';
      case 'Partial': return 'PARTIALLY VERIFIED';
      case 'In Progress': return 'IN PROGRESS';
      case 'Pending': return 'POLICY ANNOUNCED';
      case 'Disputed': return 'DISPUTED';
      case 'Unverifiable': return 'UNVERIFIABLE';
      default: return 'POLICY ANNOUNCED';
    }
  };

  const getPartyColor = (party) => {
    if (party === 'LDF') return '#ef4444';
    if (party === 'UDF') return '#2563eb';
    if (party === 'NDA') return '#ea580c';
    return '#1e293b';
  };

  const activeFiltersCount = selectedParties.length + selectedStatuses.length + selectedTerms.length;

  // Resolve active theme class
  let activeTheme = 'mixed';
  if (selectedParties.length === 1) {
    activeTheme = selectedParties[0];
  }

  // State to track settings edit form
  const [settingsForm, setSettingsForm] = useState({ ...siteSettings });
  useEffect(() => {
    setSettingsForm({ ...siteSettings });
  }, [siteSettings]);

  // Edit promise form states
  const [editPromiseForm, setEditPromiseForm] = useState(null);
  // Edit citizen audit form states
  const [editAuditForm, setEditAuditForm] = useState(null);

  const startEditingPromise = (p) => {
    const defaultStages = getVerificationStages(p);
    setEditPromiseForm({
      ...p,
      evidenceLinks: p.evidenceLinks || [],
      requiredSources: p.requiredSources || [],
      timelineEvents: p.timelineEvents || defaultStages
    });
  };

  const startEditingAudit = (aud) => {
    setEditAuditForm({ ...aud });
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSiteSettings({ ...settingsForm });
    setToastMessage("Site configuration updated successfully!");
  };

  const handleUpdatePassword = (e) => {
    e.preventDefault();
    const newPass = e.target.newPassword.value;
    if (!newPass) return;
    localStorage.setItem('kl_admin_password', newPass);
    setAdminPasswordDb(newPass);
    e.target.reset();
    setToastMessage("Admin security password key changed.");
  };


  // --- RENDER DEDICATED SEPARATE ADMIN VIEW ---
  if (isAdminView) {
    return (
      <div className="min-h-screen mesh-bg text-[#f1f5f9] flex flex-col justify-between relative pb-16 theme-mixed">
        <GlowingGlobe />
        
        {/* Admin Header */}
        <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-[#08090f]/75 border-b border-white/[0.05] h-[58px] px-4 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-5.5 h-5.5 rounded bg-gradient-to-tr from-slate-700 to-slate-900 border border-white/10 flex items-center justify-center shadow-md">
              <span className="font-display font-black text-white text-[10px] select-none">AD</span>
            </div>
            <span className="font-display text-[13px] font-bold uppercase tracking-widest text-white">
              {siteSettings.siteName} • Admin Workspace
            </span>
          </div>

          <button 
            onClick={navigateToUserView}
            className="bg-slate-900 hover:bg-slate-850 border border-white/[0.08] text-slate-350 hover:text-white px-3.5 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-widest font-extrabold cursor-pointer transition-colors shadow-sm"
          >
            View Public Website
          </button>
        </header>

        {/* Admin Contents */}
        <main className="flex-grow w-full max-w-6xl mx-auto px-4 sm:px-6 relative py-12">
          {!isAdminAuthorized ? (
            /* Login Lock Screen */
            <div className="max-w-md mx-auto my-12 glass-card p-8 rounded-2xl space-y-6">
              <h3 className="font-bold text-white text-[16px] font-display uppercase tracking-wider text-center border-b border-white/[0.06] pb-3">
                Administrative Security Access
              </h3>
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider font-bold">
                    Security Access Key
                  </label>
                  <input 
                    type="password"
                    required
                    placeholder="Enter security password key..."
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full bg-slate-950 border border-white/[0.06] focus:border-indigo-500/50 rounded-lg p-2.5 text-xs text-white focus:outline-none font-mono"
                  />
                  <span className="block text-[8px] font-mono text-slate-500 italic mt-1.5">
                    Hint: Use password "admin"
                  </span>
                </div>
                <button 
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[10px] font-mono uppercase tracking-wider font-extrabold cursor-pointer transition-all shadow-md"
                >
                  Verify Access Rights
                </button>
              </form>
            </div>
          ) : (
            /* Main Dashboard Panel */
            <div className="space-y-6">
              {/* Tab Selector */}
              <div className="flex flex-wrap bg-slate-950/80 border border-white/[0.06] rounded-xl p-0.5 text-[9px] font-mono uppercase tracking-wider font-bold shadow-inner">
                <button 
                  onClick={() => setAdminSubTab("add")}
                  className={`flex-1 min-w-[80px] py-2 rounded-lg transition-all cursor-pointer ${adminSubTab === 'add' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                >
                  Add Promise
                </button>
                <button 
                  onClick={() => setAdminSubTab("manage")}
                  className={`flex-1 min-w-[80px] py-2 rounded-lg transition-all cursor-pointer ${adminSubTab === 'manage' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                >
                  Manage Promises ({promises.length})
                </button>
                <button 
                  onClick={() => setAdminSubTab("audits")}
                  className={`flex-1 min-w-[80px] py-2 rounded-lg transition-all cursor-pointer ${adminSubTab === 'audits' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                >
                  Citizen Reports ({citizenAudits.length})
                </button>
                <button 
                  onClick={() => setAdminSubTab("settings")}
                  className={`flex-1 min-w-[80px] py-2 rounded-lg transition-all cursor-pointer ${adminSubTab === 'settings' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                >
                  Site Settings
                </button>
                <button 
                  onClick={() => setAdminSubTab("security")}
                  className={`flex-1 min-w-[80px] py-2 rounded-lg transition-all cursor-pointer ${adminSubTab === 'security' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
                >
                  Data & Security
                </button>
              </div>

              {/* Subtab 1: Add Promise */}
              {adminSubTab === 'add' && (
                <div className="glass-card p-6 rounded-2xl space-y-6">
                  <h4 className="text-[12px] font-mono font-bold uppercase tracking-wider text-indigo-400">Add New Promise Record</h4>
                  <form onSubmit={handleAddPromise} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Alliance</label>
                        <select 
                          value={newPromiseForm.party}
                          onChange={(e) => setNewPromiseForm(prev => ({ ...prev, party: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2.5 text-[10px] font-mono text-white focus:outline-none"
                        >
                          <option value="UDF">UDF (Ruling)</option>
                          <option value="LDF">LDF (Opposition)</option>
                          <option value="NDA">NDA</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Government Term</label>
                        <select 
                          value={newPromiseForm.term}
                          onChange={(e) => setNewPromiseForm(prev => ({ ...prev, term: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2.5 text-[10px] font-mono text-white focus:outline-none"
                        >
                          <option value="2026-31">2026-2031 (UDF)</option>
                          <option value="2021-2026">2021-2026 (LDF)</option>
                          <option value="2016-2021">2016-2021 (LDF)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Status Label</label>
                        <select 
                          value={newPromiseForm.status}
                          onChange={(e) => setNewPromiseForm(prev => ({ ...prev, status: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2.5 text-[10px] font-mono text-white focus:outline-none"
                        >
                          <option value="Pending">Pending (announced)</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Partial">Partial</option>
                          <option value="Fulfilled">Fulfilled (enforced)</option>
                          <option value="Broken">Broken (abandoned)</option>
                          <option value="Disputed">Disputed</option>
                          <option value="Unverifiable">Unverifiable</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div className="space-y-1 sm:col-span-2">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Promise Title</label>
                        <input 
                          type="text"
                          required
                          placeholder="e.g. Free Dialysis for BPL Families"
                          value={newPromiseForm.title}
                          onChange={(e) => setNewPromiseForm(prev => ({ ...prev, title: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] font-sans text-white focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Category</label>
                        <input 
                          type="text"
                          placeholder="e.g. Healthcare"
                          value={newPromiseForm.category}
                          onChange={(e) => setNewPromiseForm(prev => ({ ...prev, category: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] font-sans text-white focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Progress Track (%)</label>
                        <input 
                          type="number"
                          min="0"
                          max="100"
                          value={newPromiseForm.progress}
                          onChange={(e) => setNewPromiseForm(prev => ({ ...prev, progress: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] font-mono text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Source Type</label>
                        <input 
                          type="text"
                          placeholder="e.g. Official UDF Manifesto 2026 PDF"
                          value={newPromiseForm.sourceType}
                          onChange={(e) => setNewPromiseForm(prev => ({ ...prev, sourceType: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] font-sans text-white focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Confidence Score</label>
                        <input 
                          type="text"
                          placeholder="e.g. High (95%)"
                          value={newPromiseForm.sourceConfidenceScore}
                          onChange={(e) => setNewPromiseForm(prev => ({ ...prev, sourceConfidenceScore: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] font-sans text-white focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Verification Method</label>
                        <input 
                          type="text"
                          placeholder="e.g. Subsidies allocation audit pending"
                          value={newPromiseForm.verificationMethod}
                          onChange={(e) => setNewPromiseForm(prev => ({ ...prev, verificationMethod: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] font-sans text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Promise Description Statement</label>
                      <textarea 
                        rows="2"
                        required
                        placeholder="Copy exact promise text statement..."
                        value={newPromiseForm.description}
                        onChange={(e) => setNewPromiseForm(prev => ({ ...prev, description: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] font-sans text-white focus:outline-none resize-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Audit Narrative & Findings</label>
                      <textarea 
                        rows="2"
                        placeholder="Describe status notes, cabinet verification actions..."
                        value={newPromiseForm.auditNote}
                        onChange={(e) => setNewPromiseForm(prev => ({ ...prev, auditNote: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] font-sans text-white focus:outline-none resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Evidence Link URL (Optional)</label>
                        <input 
                          type="url"
                          placeholder="e.g. https://kerala.gov.in/order-xyz..."
                          value={newPromiseForm.evidenceUrl}
                          onChange={(e) => setNewPromiseForm(prev => ({ ...prev, evidenceUrl: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] font-sans text-white focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Required Auditing Circulars (comma-separated)</label>
                        <input 
                          type="text"
                          placeholder="e.g. NHM Order, Health Dept Circular"
                          value={newPromiseForm.requiredSources}
                          onChange={(e) => setNewPromiseForm(prev => ({ ...prev, requiredSources: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] font-sans text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-mono uppercase tracking-wider font-extrabold cursor-pointer transition-all shadow-md"
                    >
                      Publish Record to Public Ledger
                    </button>
                  </form>
                </div>
              )}

              {/* Subtab 2: Manage Promises */}
              {adminSubTab === 'manage' && (
                <div className="glass-card p-6 rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-3">
                    <h4 className="text-[12px] font-mono font-bold uppercase tracking-wider text-indigo-400">Active Promises Registry Database</h4>
                    <input 
                      type="text"
                      placeholder="Filter database list by title/keyword..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-slate-950 border border-white/[0.06] rounded px-3 py-1.5 text-[10px] font-mono text-white focus:outline-none w-full sm:max-w-xs"
                    />
                  </div>

                  <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
                    {filteredPromises.length > 0 ? (
                      filteredPromises.map((p) => (
                        <div key={p.id} className="bg-slate-950/70 border border-white/[0.04] p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <span className="font-mono text-[9px] text-slate-500 font-bold uppercase">{p.party} • {p.term} • {p.id.toUpperCase()}</span>
                            <h4 className="text-[12px] font-display font-extrabold text-white">{p.title}</h4>
                            <p className="text-[10px] text-slate-400 font-sans line-clamp-1">{p.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`text-[8px] font-mono px-1.5 py-0.5 rounded ${
                                p.status === 'Fulfilled' ? 'bg-emerald-500/10 text-emerald-400' :
                                p.status === 'Broken' ? 'bg-rose-500/10 text-rose-400' :
                                'bg-amber-500/10 text-amber-400'
                              }`}>
                                {p.status}
                              </span>
                              <span className="text-[8px] font-mono text-slate-500">Progress: {p.progress}%</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            <button 
                              onClick={() => startEditingPromise(p)}
                              className="px-3 py-1.5 bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 hover:text-indigo-300 rounded border border-indigo-500/20 text-[9px] font-mono uppercase font-bold cursor-pointer transition-colors"
                            >
                              Edit All Fields
                            </button>
                            <button 
                              onClick={() => handleDeletePromise(p.id)}
                              className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 rounded border border-rose-500/20 hover:border-rose-500/40 cursor-pointer transition-colors"
                              title="Delete Promise"
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                <line x1="10" y1="11" x2="10" y2="17" />
                                <line x1="14" y1="11" x2="14" y2="17" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12 text-slate-500 text-[10px] font-mono">
                        No records match the database search filter.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Subtab 3: Citizen Reports */}
              {adminSubTab === 'audits' && (
                <div className="glass-card p-6 rounded-2xl space-y-4">
                  <h4 className="text-[12px] font-mono font-bold uppercase tracking-wider text-indigo-400">Moderated Citizen Verification Submissions</h4>
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                    {citizenAudits.length > 0 ? (
                      citizenAudits.map((aud) => (
                        <div key={aud.id} className="bg-slate-950/70 border border-white/[0.04] p-4 rounded-xl space-y-2 relative">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] font-mono">
                            <div className="flex items-center gap-1.5">
                              <span className="text-white font-bold">{aud.name}</span>
                              <span className="text-slate-650">•</span>
                              <span className="text-slate-450 uppercase bg-slate-900 px-1.5 py-0.5 rounded border border-white/[0.04] text-[8px]">{aud.action}</span>
                              <span className="text-slate-650">•</span>
                              <span className={`px-1.5 py-0.5 rounded text-[8px] ${aud.isApproved ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                                {aud.isApproved ? 'Approved & Public' : 'Pending Verification'}
                              </span>
                            </div>
                            <span className="text-slate-500 text-[8px]">{aud.timestamp}</span>
                          </div>
                          
                          <div className="text-[9px] font-mono text-slate-450">
                            Target Promise ID: <span className="text-white font-bold">{aud.promiseId}</span> (
                            {promises.find(p => p.id === aud.promiseId)?.title || "Unknown Promise"}
                            )
                          </div>
                          
                          <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{aud.notes}</p>
                          
                          <div className="flex items-center justify-between border-t border-white/[0.04] pt-2.5 mt-2">
                            {aud.url ? (
                              <a 
                                href={aud.url} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="inline-flex items-center gap-1 text-[9px] font-mono text-indigo-400 hover:text-white transition-colors"
                              >
                                <span>View Attached Document Link</span>
                              </a>
                            ) : <span />}
                            
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => handleToggleCitizenAuditApproval(aud.id)}
                                className={`px-2 py-1 rounded text-[8px] font-mono uppercase font-bold cursor-pointer transition-colors ${
                                  aud.isApproved 
                                    ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20' 
                                    : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20'
                                }`}
                              >
                                {aud.isApproved ? 'Revoke Approval' : 'Approve & Publish'}
                              </button>
                              <button 
                                onClick={() => startEditingAudit(aud)}
                                className="px-2 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 rounded text-[8px] font-mono uppercase font-bold cursor-pointer transition-colors"
                              >
                                Edit Text
                              </button>
                              <button 
                                onClick={() => handleDeleteCitizenAudit(aud.id)}
                                className="px-2 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-450 border border-rose-500/20 rounded text-[8px] font-mono uppercase font-bold cursor-pointer transition-colors"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12 bg-slate-950/20 border border-dashed border-white/5 rounded-xl text-slate-500 text-[10px] font-mono">
                        No citizen audit reports have been submitted to the registry database.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Subtab 4: Site Settings Tab */}
              {adminSubTab === 'settings' && (
                <div className="glass-card p-6 rounded-2xl space-y-6">
                  <h4 className="text-[12px] font-mono font-bold uppercase tracking-wider text-indigo-400">Site Copy & Seating Configuration Settings</h4>
                  <form onSubmit={handleSaveSettings} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Website Portal Title</label>
                        <input 
                          type="text"
                          required
                          value={settingsForm.siteName}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, siteName: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2.5 text-[10px] font-sans text-white focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Footer Publisher Name</label>
                        <input 
                          type="text"
                          required
                          value={settingsForm.footerCredit}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, footerCredit: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2.5 text-[10px] font-sans text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Hero Headline Title</label>
                        <input 
                          type="text"
                          required
                          value={settingsForm.heroHeadline}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, heroHeadline: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2.5 text-[10px] font-sans text-white focus:outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Developer Contact Email</label>
                        <input 
                          type="email"
                          required
                          value={settingsForm.contactEmail}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, contactEmail: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2.5 text-[10px] font-sans text-white focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Hero Sub-headline description</label>
                      <textarea 
                        rows="2"
                        required
                        value={settingsForm.heroDescription}
                        onChange={(e) => setSettingsForm(prev => ({ ...prev, heroDescription: e.target.value }))}
                        className="w-full bg-slate-950 border border-white/[0.06] rounded p-2.5 text-[10px] font-sans text-white focus:outline-none resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Independent Platform Disclaimer Copy</label>
                        <textarea 
                          rows="3"
                          required
                          value={settingsForm.disclaimer}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, disclaimer: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2.5 text-[10px] font-sans text-white focus:outline-none resize-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Important Audit Notice Copy</label>
                        <textarea 
                          rows="3"
                          required
                          value={settingsForm.notice}
                          onChange={(e) => setSettingsForm(prev => ({ ...prev, notice: e.target.value }))}
                          className="w-full bg-slate-950 border border-white/[0.06] rounded p-2.5 text-[10px] font-sans text-white focus:outline-none resize-none"
                        />
                      </div>
                    </div>

                    <div className="border-t border-white/[0.05] pt-4 space-y-2">
                      <span className="block text-[9px] font-mono uppercase text-slate-400 font-bold">Interactive Legislative Benchmap Seats (Total: 140)</span>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">UDF Seats</label>
                          <input 
                            type="number"
                            required
                            min="0"
                            max="140"
                            value={settingsForm.udfSeats}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, udfSeats: parseInt(e.target.value || 0) }))}
                            className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] font-mono text-white focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">LDF Seats</label>
                          <input 
                            type="number"
                            required
                            min="0"
                            max="140"
                            value={settingsForm.ldfSeats}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, ldfSeats: parseInt(e.target.value || 0) }))}
                            className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] font-mono text-white focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">NDA Seats</label>
                          <input 
                            type="number"
                            required
                            min="0"
                            max="140"
                            value={settingsForm.ndaSeats}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, ndaSeats: parseInt(e.target.value || 0) }))}
                            className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] font-mono text-white focus:outline-none"
                          />
                        </div>
                      </div>
                      <span className="block text-[8px] font-mono text-slate-500 italic mt-1">
                        Current Seat Sum: {settingsForm.udfSeats + settingsForm.ldfSeats + settingsForm.ndaSeats} (Should equal 140 for accurate Niyamasabha rendering)
                      </span>
                    </div>

                    <div className="border-t border-white/[0.05] pt-4 space-y-4">
                      <span className="block text-[9px] font-mono uppercase text-slate-400 font-bold">Verification Methodology Step Copies</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2 bg-slate-950/40 p-4 rounded-xl border border-white/5">
                          <span className="text-[8px] font-mono text-indigo-400 font-bold block">01 • Step Title & Detail</span>
                          <input 
                            type="text"
                            required
                            value={settingsForm.methodology1Title}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, methodology1Title: e.target.value }))}
                            className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] text-white focus:outline-none mb-1.5 font-bold"
                          />
                          <textarea 
                            rows="2"
                            required
                            value={settingsForm.methodology1Desc}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, methodology1Desc: e.target.value }))}
                            className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] text-white focus:outline-none resize-none"
                          />
                        </div>

                        <div className="space-y-2 bg-slate-950/40 p-4 rounded-xl border border-white/5">
                          <span className="text-[8px] font-mono text-indigo-400 font-bold block">02 • Step Title & Detail</span>
                          <input 
                            type="text"
                            required
                            value={settingsForm.methodology2Title}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, methodology2Title: e.target.value }))}
                            className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] text-white focus:outline-none mb-1.5 font-bold"
                          />
                          <textarea 
                            rows="2"
                            required
                            value={settingsForm.methodology2Desc}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, methodology2Desc: e.target.value }))}
                            className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] text-white focus:outline-none resize-none"
                          />
                        </div>

                        <div className="space-y-2 bg-slate-950/40 p-4 rounded-xl border border-white/5">
                          <span className="text-[8px] font-mono text-indigo-400 font-bold block">03 • Step Title & Detail</span>
                          <input 
                            type="text"
                            required
                            value={settingsForm.methodology3Title}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, methodology3Title: e.target.value }))}
                            className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] text-white focus:outline-none mb-1.5 font-bold"
                          />
                          <textarea 
                            rows="2"
                            required
                            value={settingsForm.methodology3Desc}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, methodology3Desc: e.target.value }))}
                            className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] text-white focus:outline-none resize-none"
                          />
                        </div>

                        <div className="space-y-2 bg-slate-950/40 p-4 rounded-xl border border-white/5">
                          <span className="text-[8px] font-mono text-indigo-400 font-bold block">04 • Step Title & Detail</span>
                          <input 
                            type="text"
                            required
                            value={settingsForm.methodology4Title}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, methodology4Title: e.target.value }))}
                            className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] text-white focus:outline-none mb-1.5 font-bold"
                          />
                          <textarea 
                            rows="2"
                            required
                            value={settingsForm.methodology4Desc}
                            onChange={(e) => setSettingsForm(prev => ({ ...prev, methodology4Desc: e.target.value }))}
                            className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-[10px] text-white focus:outline-none resize-none"
                          />
                        </div>
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-600 text-white rounded-lg text-[10px] font-mono uppercase tracking-wider font-extrabold cursor-pointer transition-all shadow-md"
                    >
                      Save Configuration Settings
                    </button>
                  </form>
                </div>
              )}

              {/* Subtab 5: Data & Security Tab */}
              {adminSubTab === 'security' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Password Update Card */}
                  <div className="glass-card p-6 rounded-2xl space-y-4">
                    <h4 className="text-[12px] font-mono font-bold uppercase tracking-wider text-indigo-400">Change Admin Access Key</h4>
                    <form onSubmit={handleUpdatePassword} className="space-y-4">
                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">New Security Password</label>
                        <input 
                          type="password"
                          name="newPassword"
                          required
                          placeholder="Type new administrative key..."
                          className="w-full bg-slate-950 border border-white/[0.06] focus:border-indigo-500/50 rounded p-2 text-[10px] text-white focus:outline-none font-mono"
                        />
                      </div>
                      <button 
                        type="submit"
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-550 text-white rounded text-[10px] font-mono uppercase tracking-wider font-bold cursor-pointer transition-colors"
                      >
                        Update Credentials
                      </button>
                    </form>
                  </div>

                  {/* Database Management Card */}
                  <div className="glass-card p-6 rounded-2xl space-y-4">
                    <h4 className="text-[12px] font-mono font-bold uppercase tracking-wider text-indigo-400">Database Backup & Restores</h4>
                    
                    <div className="space-y-3 pt-2">
                      <button 
                        onClick={handleExportDatabase}
                        className="w-full py-2 bg-slate-900 border border-white/[0.08] hover:border-slate-700 text-white rounded text-[10px] font-mono uppercase tracking-wider font-bold cursor-pointer transition-colors flex items-center justify-center gap-2"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="7 10 12 15 17 10" />
                          <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        Export Database Backup (JSON)
                      </button>
                      
                      <div className="border border-dashed border-white/5 p-4 rounded-xl space-y-2 text-center">
                        <span className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Import JSON Ledger File</span>
                        <input 
                          type="file" 
                          accept=".json"
                          onChange={handleImportDatabase}
                          className="text-[10px] text-slate-400 cursor-pointer block mx-auto font-mono"
                        />
                      </div>

                      <div className="border-t border-white/[0.06] pt-3">
                        <button 
                          onClick={handleResetDatabase}
                          className="w-full py-2 bg-rose-950/30 border border-rose-500/20 hover:border-rose-500/40 text-rose-400 hover:text-rose-300 rounded text-[10px] font-mono uppercase tracking-wider font-bold cursor-pointer transition-colors text-center"
                        >
                          Reset Database Factory Defaults
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Sign out */}
                  <div className="col-span-full flex justify-end">
                    <button 
                      onClick={handleLogout}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-white/[0.06] text-slate-350 hover:text-white rounded-lg text-[10px] font-mono uppercase tracking-wider font-bold transition-colors cursor-pointer"
                    >
                      Sign Out Admin Session
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        {/* Dynamic footer copyright */}
        <footer className="w-full bg-[#040508] border-t border-white/[0.05] py-8 text-center text-[9px] font-mono text-slate-500">
          <span>{siteSettings.siteName} Workspace • {siteSettings.footerCredit}</span>
        </footer>

        {/* FLOATING TOAST BAR */}
        {toastMessage && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-950 border border-indigo-500/30 text-white text-[10px] px-4 py-2.5 rounded-lg shadow-2xl font-mono uppercase tracking-widest">
            {toastMessage}
          </div>
        )}

        {/* EDIT PROMISE OVERLAY MODAL */}
        {editPromiseForm && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#090a12]/95 border border-white/[0.08] rounded-2xl max-w-[800px] w-full p-8 relative space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
              <button 
                onClick={() => setEditPromiseForm(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer p-1"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>

              <h3 className="font-bold text-white text-[16px] font-display uppercase tracking-wider border-b border-white/[0.06] pb-3">
                Edit Promise: {editPromiseForm.id.toUpperCase()}
              </h3>

              <div className="space-y-4 text-[11px]">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Alliance</label>
                    <select 
                      value={editPromiseForm.party}
                      onChange={(e) => setEditPromiseForm(prev => ({ ...prev, party: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none"
                    >
                      <option value="UDF">UDF</option>
                      <option value="LDF">LDF</option>
                      <option value="NDA">NDA</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Term</label>
                    <select 
                      value={editPromiseForm.term}
                      onChange={(e) => setEditPromiseForm(prev => ({ ...prev, term: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none"
                    >
                      <option value="2026-31">2026-2031</option>
                      <option value="2021-2026">2021-2026</option>
                      <option value="2016-2021">2016-2021</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Category</label>
                    <input 
                      type="text"
                      value={editPromiseForm.category}
                      onChange={(e) => setEditPromiseForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Title</label>
                    <input 
                      type="text"
                      value={editPromiseForm.title}
                      onChange={(e) => setEditPromiseForm(prev => ({ ...prev, title: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Status</label>
                    <select 
                      value={editPromiseForm.status}
                      onChange={(e) => setEditPromiseForm(prev => ({ ...prev, status: e.target.value, progress: e.target.value === 'Fulfilled' ? 100 : (e.target.value === 'Pending' ? 0 : prev.progress) }))}
                      className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none"
                    >
                      <option value="Pending">Pending (announced)</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Partial">Partial</option>
                      <option value="Fulfilled">Fulfilled (enforced)</option>
                      <option value="Broken">Broken (abandoned)</option>
                      <option value="Disputed">Disputed</option>
                      <option value="Unverifiable">Unverifiable</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Progress (%)</label>
                    <input 
                      type="number"
                      min="0"
                      max="100"
                      value={editPromiseForm.progress}
                      onChange={(e) => setEditPromiseForm(prev => ({ ...prev, progress: parseInt(e.target.value || 0) }))}
                      className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Source Type</label>
                    <input 
                      type="text"
                      value={editPromiseForm.sourceType}
                      onChange={(e) => setEditPromiseForm(prev => ({ ...prev, sourceType: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Confidence Score</label>
                    <input 
                      type="text"
                      value={editPromiseForm.sourceConfidenceScore || "High (95%)"}
                      onChange={(e) => setEditPromiseForm(prev => ({ ...prev, sourceConfidenceScore: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Verification Method</label>
                    <input 
                      type="text"
                      value={editPromiseForm.verificationMethod}
                      onChange={(e) => setEditPromiseForm(prev => ({ ...prev, verificationMethod: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Description Statement</label>
                  <textarea 
                    rows="2"
                    value={editPromiseForm.description}
                    onChange={(e) => setEditPromiseForm(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Audit Narrative & Findings</label>
                  <textarea 
                    rows="3"
                    value={editPromiseForm.auditNote}
                    onChange={(e) => setEditPromiseForm(prev => ({ ...prev, auditNote: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Required Circulars */}
                  <div className="space-y-2">
                    <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Required Auditing Circulars</label>
                    <div className="space-y-1">
                      {editPromiseForm.requiredSources.map((src, idx) => (
                        <div key={idx} className="flex gap-2 items-center">
                          <input 
                            type="text"
                            value={src}
                            onChange={(e) => {
                              const next = [...editPromiseForm.requiredSources];
                              next[idx] = e.target.value;
                              setEditPromiseForm(prev => ({ ...prev, requiredSources: next }));
                            }}
                            className="bg-slate-950 border border-white/[0.06] rounded p-1.5 text-xs text-white w-full"
                          />
                          <button 
                            onClick={() => {
                              const next = editPromiseForm.requiredSources.filter((_, i) => i !== idx);
                              setEditPromiseForm(prev => ({ ...prev, requiredSources: next }));
                            }}
                            className="text-rose-400 hover:text-rose-300 font-bold text-xs"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                      <button 
                        type="button" 
                        onClick={() => setEditPromiseForm(prev => ({ ...prev, requiredSources: [...prev.requiredSources, ""] }))}
                        className="text-[9px] font-mono text-indigo-400 hover:text-white uppercase font-bold"
                      >
                        + Add Circular
                      </button>
                    </div>
                  </div>

                  {/* Evidence Links */}
                  <div className="space-y-2">
                    <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Evidence Links</label>
                    <div className="space-y-1.5">
                      {editPromiseForm.evidenceLinks.map((link, idx) => (
                        <div key={idx} className="flex gap-2 items-center">
                          <input 
                            type="text"
                            placeholder="Link Name"
                            value={link.name}
                            onChange={(e) => {
                              const next = [...editPromiseForm.evidenceLinks];
                              next[idx] = { ...next[idx], name: e.target.value };
                              setEditPromiseForm(prev => ({ ...prev, evidenceLinks: next }));
                            }}
                            className="bg-slate-950 border border-white/[0.06] rounded p-1.5 text-xs text-white w-1/3"
                          />
                          <input 
                            type="url"
                            placeholder="URL Link"
                            value={link.url}
                            onChange={(e) => {
                              const next = [...editPromiseForm.evidenceLinks];
                              next[idx] = { ...next[idx], url: e.target.value };
                              setEditPromiseForm(prev => ({ ...prev, evidenceLinks: next }));
                            }}
                            className="bg-slate-950 border border-white/[0.06] rounded p-1.5 text-xs text-white w-2/3"
                          />
                          <button 
                            onClick={() => {
                              const next = editPromiseForm.evidenceLinks.filter((_, i) => i !== idx);
                              setEditPromiseForm(prev => ({ ...prev, evidenceLinks: next }));
                            }}
                            className="text-rose-400 hover:text-rose-300 font-bold text-xs"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                      <button 
                        type="button" 
                        onClick={() => setEditPromiseForm(prev => ({ ...prev, evidenceLinks: [...prev.evidenceLinks, { name: "", url: "" }] }))}
                        className="text-[9px] font-mono text-indigo-400 hover:text-white uppercase font-bold"
                      >
                        + Add Evidence Link
                      </button>
                    </div>
                  </div>
                </div>

                {/* Custom Timeline Roadmap Stages */}
                <div className="border-t border-white/[0.06] pt-3 space-y-2">
                  <span className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Verification Timeline Stages (Custom Roadmap)</span>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                    {editPromiseForm.timelineEvents.map((stage, idx) => (
                      <div key={idx} className="bg-slate-950/50 p-2.5 rounded-xl border border-white/5 space-y-1.5">
                        <span className="text-[8px] font-mono text-slate-500 block">Stage {idx + 1}</span>
                        <input 
                          type="text"
                          value={stage.text}
                          onChange={(e) => {
                            const next = [...editPromiseForm.timelineEvents];
                            next[idx] = { ...next[idx], text: e.target.value };
                            setEditPromiseForm(prev => ({ ...prev, timelineEvents: next }));
                          }}
                          className="w-full bg-slate-950 border border-white/5 rounded px-1.5 py-1 text-[10px] text-white focus:outline-none font-bold"
                        />
                        <select 
                          value={stage.status}
                          onChange={(e) => {
                            const next = [...editPromiseForm.timelineEvents];
                            next[idx] = { ...next[idx], status: e.target.value };
                            setEditPromiseForm(prev => ({ ...prev, timelineEvents: next }));
                          }}
                          className="w-full bg-slate-950 border border-white/5 rounded px-1 py-1 text-[9px] text-slate-300 focus:outline-none"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Initiated">Initiated</option>
                          <option value="Verified">Verified</option>
                          <option value="Failed">Failed</option>
                          <option value="Disputed">Disputed</option>
                          <option value="Unverifiable">Unverifiable</option>
                        </select>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4 pt-2">
                  <button 
                    onClick={() => handleUpdatePromise(editPromiseForm)}
                    className="flex-1 py-2.5 bg-indigo-650 hover:bg-indigo-600 text-white rounded-lg text-[10px] font-mono uppercase tracking-wider font-extrabold cursor-pointer transition-colors shadow-md"
                  >
                    Save Changes
                  </button>
                  <button 
                    onClick={() => setEditPromiseForm(null)}
                    className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 border border-white/[0.08] text-slate-300 rounded-lg text-[10px] font-mono uppercase tracking-wider font-extrabold cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* EDIT AUDIT OVERLAY MODAL */}
        {editAuditForm && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-[#090a12]/95 border border-white/[0.08] rounded-2xl max-w-[480px] w-full p-8 relative space-y-6 shadow-2xl">
              <button 
                onClick={() => setEditAuditForm(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer p-1"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>

              <h3 className="font-bold text-white text-[16px] font-display uppercase tracking-wider border-b border-white/[0.06] pb-3">
                Edit Citizen Report
              </h3>

              <div className="space-y-4 text-[11px]">
                <div className="space-y-1">
                  <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Auditor Name</label>
                  <input 
                    type="text"
                    value={editAuditForm.name}
                    onChange={(e) => setEditAuditForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Action Type</label>
                  <select 
                    value={editAuditForm.action}
                    onChange={(e) => setEditAuditForm(prev => ({ ...prev, action: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none"
                  >
                    <option value="Report Ground Progress">Report Ground Progress</option>
                    <option value="Submit Primary Source Link">Submit Primary Source Link</option>
                    <option value="Dispute Audit Finding">Dispute Audit Finding</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Document Source URL</label>
                  <input 
                    type="url"
                    value={editAuditForm.url}
                    onChange={(e) => setEditAuditForm(prev => ({ ...prev, url: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Observation Notes</label>
                  <textarea 
                    rows="3"
                    value={editAuditForm.notes}
                    onChange={(e) => setEditAuditForm(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full bg-slate-950 border border-white/[0.06] rounded p-2 text-white focus:outline-none resize-none"
                  />
                </div>

                <div className="flex gap-4 pt-2">
                  <button 
                    onClick={() => handleUpdateCitizenAudit(editAuditForm)}
                    className="flex-1 py-2.5 bg-indigo-650 hover:bg-indigo-600 text-white rounded-lg text-[10px] font-mono uppercase tracking-wider font-extrabold cursor-pointer transition-colors shadow-md"
                  >
                    Save Report
                  </button>
                  <button 
                    onClick={() => setEditAuditForm(null)}
                    className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 border border-white/[0.08] text-slate-350 rounded-lg text-[10px] font-mono uppercase tracking-wider font-extrabold cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    );
  }

  // --- RENDER DEDICATED PUBLIC VIEW ---
  return (
    <AnimatePresence mode="wait">
      {showSplash ? (
        <SplashScreen 
          key="splash"
          onEnter={() => setShowSplash(false)} 
        />
      ) : (
        <motion.div 
          key="main"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className={`min-h-screen mesh-bg text-[#f1f5f9] flex flex-col justify-between relative theme-${activeTheme}`}
        >
          <GlowingGlobe />

          {/* Archival Atmosphere Layer (Subtle vignette, paper grain, projector flicker, dust drifts) */}
          <div className="archive-vignette" />
          <div className="archive-paper-texture" />
          <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
            <div className="dust-particle" style={{ top: '12%', left: '8%', animationDelay: '0s', animationDuration: '18s' }} />
            <div className="dust-particle" style={{ top: '35%', left: '82%', animationDelay: '3s', animationDuration: '22s' }} />
            <div className="dust-particle" style={{ top: '65%', left: '22%', animationDelay: '6s', animationDuration: '15s' }} />
            <div className="dust-particle" style={{ top: '22%', left: '52%', animationDelay: '1s', animationDuration: '20s' }} />
            <div className="dust-particle" style={{ top: '80%', left: '88%', animationDelay: '8s', animationDuration: '25s' }} />
          </div>
          <div className="absolute inset-0 bg-white/[0.02] pointer-events-none z-[1] animate-projector mix-blend-overlay" />
      
      {/* HEADER BAR */}
      <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-[#08090f]/75 border-b border-white/[0.05] h-[58px] px-4 sm:px-8 flex items-center justify-between no-print">
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-5.5 h-5.5 rounded bg-gradient-to-tr from-slate-700 to-slate-900 border border-white/10 flex items-center justify-center shadow-md">
            <span className="font-display font-black text-white text-[10px] select-none">KL</span>
          </div>
          <span className="font-display text-[13px] font-bold uppercase tracking-widest text-white">
            {siteSettings.siteName}
          </span>
        </div>

        {/* Navigation links (Desktop) */}
        <nav className="hidden lg:flex items-center gap-6 text-[10px] font-mono uppercase tracking-wider text-slate-400">
          <a href="#ledger-section" onClick={() => setViewMode('grid')} className="hover:text-white transition-colors">Audit Ledger</a>
          <a href="#ledger-section" onClick={() => setViewMode('timeline')} className="hover:text-white transition-colors">Timeline</a>
          <a href="#notices-section" className="hover:text-white transition-colors">Manifestos</a>
          <a href="#methodology-section" className="hover:text-white transition-colors">Verification Method</a>
          <a href="#archives-section" className="hover:text-white transition-colors">Archives</a>
          <a href="#submit-evidence-section" className="hover:text-white transition-colors">Submit Evidence</a>
        </nav>

        <div className="flex items-center gap-3">
          {/* Mobile menu toggle */}
          <button 
            onClick={() => setMobileMenuOpen(prev => !prev)}
            className="lg:hidden p-2 text-slate-400 hover:text-white cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              {mobileMenuOpen ? <line x1="18" y1="6" x2="6" y2="18" /> : <line x1="3" y1="12" x2="21" y2="12" />}
              {!mobileMenuOpen && <line x1="3" y1="6" x2="21" y2="6" />}
              {!mobileMenuOpen && <line x1="3" y1="18" x2="21" y2="18" />}
            </svg>
          </button>
          <button 
            onClick={() => setShowResultModal(true)}
            className="hidden sm:block bg-slate-950/80 border border-white/[0.06] hover:border-slate-700/60 hover:bg-slate-900 px-4 py-1.5 rounded-full text-[10px] font-mono text-slate-300 transition-all cursor-pointer shadow-sm hover:shadow-[0_0_12px_rgba(255,255,255,0.03)]"
          >
            Assembly Results: UDF {siteSettings.udfSeats} • LDF {siteSettings.ldfSeats} • NDA {siteSettings.ndaSeats}
          </button>

          <button 
            onClick={handlePrint}
            title="Export Report PDF"
            className="p-2 rounded-lg bg-slate-900/60 border border-white/[0.08] text-slate-300 hover:text-white hover:border-white/20 transition-all cursor-pointer"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9V2h12v7" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
          </button>
        </div>
      </header>

      {/* MOBILE MENU DROPDOWN */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden w-full bg-[#08090f] border-b border-white/[0.05] px-6 py-4 flex flex-col gap-3.5 text-[10px] font-mono uppercase tracking-widest text-slate-400 no-print"
          >
            <a href="#ledger-section" onClick={() => { setViewMode('grid'); setMobileMenuOpen(false); }} className="hover:text-white py-1">Audit Ledger</a>
            <a href="#ledger-section" onClick={() => { setViewMode('timeline'); setMobileMenuOpen(false); }} className="hover:text-white py-1">Timeline</a>
            <a href="#notices-section" onClick={() => setMobileMenuOpen(false)} className="hover:text-white py-1">Manifestos</a>
            <a href="#methodology-section" onClick={() => setMobileMenuOpen(false)} className="hover:text-white py-1">Verification Method</a>
            <a href="#archives-section" onClick={() => setMobileMenuOpen(false)} className="hover:text-white py-1">Archives</a>
            <a href="#submit-evidence-section" onClick={() => setMobileMenuOpen(false)} className="hover:text-white py-1">Submit Evidence</a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DASHBOARD HERO */}
      <section className="relative overflow-hidden w-full py-16 flex flex-col items-center justify-center border-b border-white/[0.05]">
        <div className="relative z-10 text-center space-y-6 max-w-4xl px-4 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/70 border border-white/[0.06] text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider shadow-inner">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            Policy Audit Registry & Archive
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white font-display leading-tight max-w-2xl">
            {siteSettings.siteName}
          </h1>

          <p className="text-slate-400 text-xs sm:text-sm font-serif max-w-xl mx-auto leading-relaxed italic">
            {siteSettings.heroDescription}
          </p>

          {/* Interactive Seating Chamber */}
          <div className="w-full pt-8 max-w-xl">
            <AssemblyChamber 
              selectedParties={selectedParties} 
              setSelectedParties={setSelectedParties} 
              onReset={resetAllFilters}
              setToastMessage={setToastMessage}
              udfSeats={siteSettings.udfSeats}
              ldfSeats={siteSettings.ldfSeats}
              ndaSeats={siteSettings.ndaSeats}
            />
          </div>

          {/* Dynamic statistics widgets */}
          <div className="grid grid-cols-3 gap-4 sm:gap-8 pt-8 max-w-xl w-full mx-auto border-t border-white/[0.06] mt-8">
            <div className="glass-card p-4 rounded-xl flex flex-col items-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />
              <CountUp end={promises.length} />
              <span className="text-[10px] font-sans text-slate-400 uppercase font-bold tracking-wider mt-2 group-hover:text-blue-400 transition-colors">Promises</span>
            </div>
            <div className="glass-card p-4 rounded-xl flex flex-col items-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent pointer-events-none" />
              <CountUp end={promises.filter(p => p.status === 'Fulfilled').length} />
              <span className="text-[10px] font-sans text-slate-400 uppercase font-bold tracking-wider mt-2 group-hover:text-emerald-400 transition-colors">Delivered</span>
            </div>
            <div className="glass-card p-4 rounded-xl flex flex-col items-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-b from-rose-500/5 to-transparent pointer-events-none" />
              <CountUp end={promises.filter(p => p.status === 'Broken').length} />
              <span className="text-[10px] font-sans text-slate-400 uppercase font-bold tracking-wider mt-2 group-hover:text-rose-400 transition-colors">Shelved</span>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE WORKSPACE TABS */}
      <section className="max-w-6xl w-full mx-auto px-4 sm:px-6 mt-10 space-y-6 no-print">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.05] pb-4">
          
          {/* Term Selector Tab Group */}
          <div className="flex overflow-x-auto scrollbar-none whitespace-nowrap bg-slate-950/90 border border-white/[0.08] rounded-xl p-1 shadow-inner w-full sm:w-fit shrink-0">
            <button 
              onClick={() => handleTabClick('LDF', '2016-2021')}
              className={`px-4 py-2 rounded-lg text-[10px] font-mono font-bold tracking-wider uppercase transition-all cursor-pointer shrink-0 ${
                isTabActive('LDF', '2016-2021') 
                  ? 'bg-red-500/10 text-red-400 border border-red-500/20 shadow-md font-extrabold' 
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              LDF 2016-21
            </button>
            <button 
              onClick={() => handleTabClick('LDF', '2021-2026')}
              className={`px-4 py-2 rounded-lg text-[10px] font-mono font-bold tracking-wider uppercase transition-all cursor-pointer shrink-0 ${
                isTabActive('LDF', '2021-2026') 
                  ? 'bg-red-500/10 text-red-400 border border-red-500/20 shadow-md font-extrabold' 
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              LDF 2021-26
            </button>
            <button 
              onClick={() => handleTabClick('UDF', '2026-31')}
              className={`px-4 py-2 rounded-lg text-[10px] font-mono font-bold tracking-wider uppercase transition-all cursor-pointer shrink-0 ${
                isTabActive('UDF', '2026-31') 
                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-md font-extrabold' 
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              UDF 2026-31
            </button>
          </div>

          {/* Active status indicator panel */}
          <div className="flex items-center gap-4 text-[10px] font-mono bg-slate-950/60 border border-white/[0.04] px-4 py-2.5 rounded-xl text-slate-400 self-start sm:self-center shadow-inner">
            {selectedTerms.length === 1 && selectedParties.includes('LDF') ? (
              <>
                <span className="font-bold text-[9px] uppercase text-slate-500">Term Audit:</span>
                <span>Delivered <span className="text-emerald-400 font-bold">{selectedTerms[0] === '2016-2021' ? ldf1Stats.fulfilled : ldf2Stats.fulfilled}</span></span>
                <span>Partial <span className="text-amber-400 font-bold">{selectedTerms[0] === '2016-2021' ? ldf1Stats.partial : ldf2Stats.partial}</span></span>
                <span>Shelved <span className="text-rose-400 font-bold">{selectedTerms[0] === '2016-2021' ? ldf1Stats.broken : ldf2Stats.broken}</span></span>
              </>
            ) : (
              <span className="text-blue-400 font-bold tracking-wider uppercase text-[9px] flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                UDF 2026-31 Tracker Active • Citizen Verification Enabled
              </span>
            )}
          </div>

        </div>

        {/* SEARCH AND INTERACTIVE FILTER DRAWER BUTTONS */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex-1 max-w-lg relative">
            <input 
              type="text" 
              placeholder="Search by legislative keyword, citation order..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950/80 border border-white/[0.08] focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 focus:outline-none rounded-lg pl-10 pr-4 py-2 text-xs font-sans placeholder-slate-500 text-white transition-all shadow-inner"
            />
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
          </div>

          <div className="flex items-center gap-3 justify-end shrink-0">
            <button 
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`px-4 py-2 rounded-lg border text-[10px] font-mono font-bold uppercase transition-all flex items-center gap-2 cursor-pointer ${
                isFilterOpen || activeFiltersCount > 0
                  ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-400 shadow-sm'
                  : 'bg-slate-950/90 border-white/[0.08] text-slate-300 hover:border-slate-700'
              }`}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[9px] font-mono leading-none font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* Layout switch button */}
            <div className="flex bg-slate-950/90 border border-white/[0.08] rounded-lg p-0.5 shadow-sm">
              <button 
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1.5 rounded-md text-[9px] font-mono uppercase font-bold tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'grid' 
                    ? 'bg-slate-800 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="14" y="14" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                </svg>
                Grid
              </button>
              <button 
                onClick={() => setViewMode('timeline')}
                className={`px-3 py-1.5 rounded-md text-[9px] font-mono uppercase font-bold tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'timeline' 
                    ? 'bg-slate-800 text-white shadow-sm' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <circle cx="12" cy="5" r="3" />
                  <circle cx="12" cy="12" r="3" />
                  <circle cx="12" cy="19" r="3" />
                </svg>
                Timeline
              </button>
            </div>
          </div>
        </div>

        {/* CLICK-TO-OPEN COLLAPSIBLE INLINE FILTER DRAWER */}
        <AnimatePresence>
          {isFilterOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="glass-card p-6 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-6 mt-2 relative z-30">
                {/* Group 1: Alliance */}
                <div className="space-y-2">
                  <span className="block text-[9px] font-mono text-slate-500 uppercase tracking-wider font-bold">Alliance</span>
                  <div className="flex flex-wrap gap-1.5">
                    <button onClick={() => toggleParty('All')} className={`px-2.5 py-1 rounded-md text-[9px] font-mono uppercase font-bold tracking-wider border cursor-pointer transition-colors ${selectedParties.length === 0 ? 'bg-indigo-500/10 border-indigo-500/30 text-white' : 'bg-slate-900 border-white/[0.06] text-slate-400'}`}>All</button>
                    {['LDF', 'UDF', 'NDA'].map(p => {
                      const isSelected = selectedParties.includes(p);
                      return (
                        <button key={p} onClick={() => toggleParty(p)} style={getChipStyle(isSelected, getPartyColor(p))} className={`px-2.5 py-1 rounded-md text-[9px] font-mono uppercase font-bold tracking-wider border cursor-pointer transition-all ${isSelected ? '' : 'bg-slate-900 border-white/[0.06] text-slate-400'}`}>{p}</button>
                      );
                    })}
                  </div>
                </div>

                {/* Group 2: Status */}
                <div className="space-y-2">
                  <span className="block text-[9px] font-mono text-slate-500 uppercase tracking-wider font-bold">Verification Status</span>
                  <div className="flex flex-wrap gap-1.5">
                    <button onClick={() => toggleStatus('All')} className={`px-2.5 py-1 rounded-md text-[9px] font-mono uppercase font-bold tracking-wider border cursor-pointer transition-colors ${selectedStatuses.length === 0 ? 'bg-indigo-500/10 border-indigo-500/30 text-white' : 'bg-slate-900 border-white/[0.06] text-slate-400'}`}>All</button>
                    {['Fulfilled', 'Partial', 'Broken', 'In Progress', 'Pending', 'Unverifiable', 'Disputed'].map(st => {
                      const isSelected = selectedStatuses.includes(st);
                      return (
                        <button key={st} onClick={() => toggleStatus(st)} style={getChipStyle(isSelected, getStatusColor(st))} className={`px-2.5 py-1 rounded-md text-[9px] font-mono uppercase font-bold tracking-wider border cursor-pointer transition-all ${isSelected ? '' : 'bg-slate-900 border-white/[0.06] text-slate-400'}`}>{st}</button>
                      );
                    })}
                  </div>
                </div>

                {/* Group 3: Term */}
                <div className="space-y-2">
                  <span className="block text-[9px] font-mono text-slate-500 uppercase tracking-wider font-bold">Government Term</span>
                  <div className="flex flex-wrap gap-1.5">
                    <button onClick={() => toggleTerm('All')} className={`px-2.5 py-1 rounded-md text-[9px] font-mono uppercase font-bold tracking-wider border cursor-pointer transition-colors ${selectedTerms.length === 0 ? 'bg-indigo-500/10 border-indigo-500/30 text-white' : 'bg-slate-900 border-white/[0.06] text-slate-400'}`}>All</button>
                    {['2016-2021', '2021-2026', '2026-31'].map(t => {
                      const isSelected = selectedTerms.includes(t);
                      return (
                        <button key={t} onClick={() => toggleTerm(t)} style={getChipStyle(isSelected, '#6366f1')} className={`px-2.5 py-1 rounded-md text-[9px] font-mono uppercase font-bold tracking-wider border cursor-pointer transition-all ${isSelected ? '' : 'bg-slate-900 border-white/[0.06] text-slate-400'}`}>{t === '2026-31' ? '2026-2031' : t}</button>
                      );
                    })}
                  </div>
                </div>

                {/* Clear options */}
                <div className="col-span-full border-t border-white/[0.05] pt-4 flex justify-between items-center">
                  <span className="text-[9px] font-mono text-slate-500 uppercase">Filtered Count: {filteredPromises.length} records</span>
                  <button 
                    onClick={resetAllFilters}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-900 border border-white/[0.06] hover:border-rose-500/30 hover:text-rose-400 text-[9px] font-mono uppercase tracking-wider text-slate-400 transition-all cursor-pointer"
                  >
                    Clear Filter Parameters
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* MAIN DATA RENDER */}
      <main id="ledger-section" className="flex-grow w-full max-w-6xl mx-auto px-4 sm:px-6 relative py-12">
        {viewMode === 'timeline' ? (
          /* SPINE TIMELINE VIEW */
          <div className="relative">
            <div className="absolute left-[24px] md:left-[80px] top-0 bottom-0 w-[2px] spine-glowing z-0 no-print" />
            
            <div className="space-y-8 relative z-10">
              {timelineRows.length > 0 ? (
                timelineRows.map((row) => {
                  if (row.isDivider) {
                    const partyColor = getPartyColor(row.party);
                    return (
                      <div key={row.id} className="relative pl-[44px] md:pl-[120px] py-6 flex items-center gap-4 bg-slate-950/65 backdrop-blur-md border-y border-white/[0.05] rounded-lg">
                        <AllianceSymbol party={row.party} size={36} showLabel={false} />
                        <div>
                          <h2 style={{ color: partyColor }} className="font-display text-base font-extrabold tracking-wider uppercase">
                            {row.party} — {row.term === '2026-31' ? '2026 to 2031' : row.term.replace('-', ' to ')}
                          </h2>
                        </div>
                      </div>
                    );
                  }

                  const isExpanded = !!expandedRows[row.id];
                  const pColor = getPartyColor(row.party);

                  return (
                    <div 
                      key={row.id}
                      id={`promise-${row.id}`}
                      onClick={() => toggleRow(row.id)}
                      className="relative pl-[44px] md:pl-[120px] cursor-pointer group"
                    >
                      {/* Spine Dot Indicator */}
                      <div 
                        style={{ borderColor: pColor, backgroundColor: isExpanded ? pColor : '#08090f' }}
                        className="absolute left-[20px] md:left-[76px] top-[24px] w-2.5 h-2.5 rounded-full border-2 z-10 transition-all duration-300 no-print group-hover:scale-125" 
                      />

                      {/* Desktop Year Label */}
                      <span className="hidden md:block absolute left-0 w-[60px] text-right font-mono text-[9px] text-slate-400 font-bold top-[22px]">
                        {row.term.split('-')[0]}
                      </span>

                      {/* Timeline Ledger Card */}
                      <div 
                        style={{ borderLeftColor: pColor }}
                        className={`glass-card dossier-card border-l-4 p-5 rounded-xl transition-all duration-300 ${
                          isExpanded ? 'dossier-card-expanded' : ''
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <AllianceSymbol party={row.party} size={20} showLabel={false} />
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-[9px] uppercase tracking-wider text-slate-500 font-extrabold">
                                  LEDGER-{row.party}-{row.term.split('-')[0]}-{row.id.split('-').pop().toUpperCase()}
                                </span>
                              </div>
                              <h3 className="font-display text-[17px] sm:text-base font-bold text-white tracking-wide group-hover:text-blue-400 transition-colors">
                                {row.title}
                              </h3>
                              <div className="flex flex-wrap items-center gap-2 text-[9px] font-mono text-slate-400">
                                <span className="md:hidden">{row.term.split('-')[0]}</span>
                                <span className="md:hidden">•</span>
                                <span>{row.category}</span>
                                <span className="hidden sm:inline">•</span>
                                <span className="hidden sm:inline">Updated: {row.lastUpdated}</span>
                                <span className="hidden sm:inline">•</span>
                                <span className="hidden sm:inline text-white/80 font-bold">Confidence: {row.sourceConfidenceScore || "High (95%)"}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                            {/* Ink stamp status */}
                            <span className={getStatusStampClass(row.status)}>
                              {getStatusStampLabel(row.status)}
                            </span>
                            
                            <div className="flex items-center gap-2 text-slate-400">
                              <button onClick={(e) => handleShare(row.id, e)} className="p-1 hover:text-white transition-colors">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                                </svg>
                              </button>
                              <svg 
                                width="13" 
                                height="13" 
                                viewBox="0 0 24 24" 
                                fill="none" 
                                stroke="currentColor" 
                                strokeWidth="2.5" 
                                strokeLinecap="round" 
                                strokeLinejoin="round"
                                className={`transform transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                              >
                                <polyline points="6 9 12 15 18 9" />
                              </svg>
                            </div>
                          </div>
                        </div>

                        {/* Collapsible Details Panel */}
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <ExpandedAuditContent 
                                row={row} 
                                pColor={pColor} 
                                audits={citizenAudits.filter(a => a.promiseId === row.id && a.isApproved)}
                                onAddAudit={(auditRecord) => handleAddCitizenAudit(row.id, auditRecord)}
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>

                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-16 glass-card rounded-xl text-slate-400 text-xs">
                  No chronological audit records match your filters.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* MODERN DASHBOARD GRID VIEW */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPromises.length > 0 ? (
              filteredPromises.map((row) => {
                const isExpanded = !!expandedRows[row.id];
                const pColor = getPartyColor(row.party);

                return (
                  <div 
                    key={row.id}
                    id={`promise-${row.id}`}
                    onClick={() => toggleRow(row.id)}
                    className={`glass-card dossier-card p-5 rounded-2xl flex flex-col justify-between cursor-pointer border-t-0 md:col-span-${isExpanded ? 2 : 1} transition-all duration-300 hover:-translate-y-1 ${
                      isExpanded ? 'dossier-card-expanded' : ''
                    }`}
                    style={{ borderLeftColor: pColor }}
                  >
                    <div>
                      {/* Card Top Details */}
                      <div className="flex items-center justify-between gap-4 mb-4">
                        <div className="flex items-center gap-2">
                          <AllianceSymbol party={row.party} size={16} showLabel={false} />
                          <span className="text-[9px] font-mono font-extrabold uppercase tracking-wider text-slate-500">
                            LEDGER-{row.party}-{row.term.split('-')[0]}-{row.id.split('-').pop().toUpperCase()}
                          </span>
                        </div>
                        {/* Ink stamp status */}
                        <span className={getStatusStampClass(row.status)}>
                          {getStatusStampLabel(row.status)}
                        </span>
                      </div>

                      {/* Card Main Info */}
                      <div className="space-y-1">
                        <h3 className="font-display text-base sm:text-[15px] font-bold text-white tracking-wide group-hover:text-blue-400 transition-colors">
                          {row.title}
                        </h3>
                        <p className="text-slate-400 text-xs font-sans leading-relaxed line-clamp-2">
                          {row.description}
                        </p>
                      </div>

                      {/* Progress bar */}
                      {row.progress !== undefined && (
                        <div className="space-y-1 mt-4">
                          <div className="flex justify-between text-[8px] font-mono uppercase text-slate-500">
                            <span>Implementation Track</span>
                            <span className="text-white font-bold">{row.progress}%</span>
                          </div>
                          <div className="w-full bg-[#05060a] border border-white/5 h-1 rounded-full overflow-hidden">
                            <div style={{ width: `${row.progress}%`, backgroundColor: pColor }} className="h-full" />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Card Bottom Meta Bar */}
                    <div className="flex items-center justify-between border-t border-white/[0.05] pt-4 mt-5 text-[9px] font-mono text-slate-400">
                      <span>Category: {row.category.split('/')[0]}</span>
                      <div className="flex items-center gap-3">
                        <button onClick={(e) => handleShare(row.id, e)} className="hover:text-white transition-colors p-1">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                          </svg>
                        </button>
                        <span className="flex items-center gap-1 hover:text-white transition-colors">
                          Details
                          <svg 
                            width="9" 
                            height="9" 
                            viewBox="0 0 24 24" 
                            fill="none" 
                            stroke="currentColor" 
                            strokeWidth="2.5" 
                            strokeLinecap="round" 
                            strokeLinejoin="round"
                            className={`transform transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </span>
                      </div>
                    </div>

                    {/* Collapsible Panel */}
                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden w-full"
                        >
                          <ExpandedAuditContent 
                            row={row} 
                            pColor={pColor} 
                            audits={citizenAudits.filter(a => a.promiseId === row.id && a.isApproved)}
                            onAddAudit={(auditRecord) => handleAddCitizenAudit(row.id, auditRecord)}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </div>
                );
              })
            ) : (
              <div className="col-span-full text-center py-16 glass-card rounded-2xl text-slate-400 text-xs">
                No active audit cards match your filters.
              </div>
            )}
          </div>
        )}
      </main>

      {/* PUBLIC NOTICES & DISCLAIMERS SECTION */}
      <section id="notices-section" className="max-w-6xl w-full mx-auto px-4 sm:px-6 mt-12 no-print">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-slate-950/40 border border-white/[0.05] p-6 rounded-2xl">
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase text-indigo-400 tracking-wider font-bold block">
              Independent Platform Disclaimer
            </span>
            <p className="text-slate-400 text-[11px] leading-relaxed font-sans">
              {siteSettings.disclaimer}
            </p>
          </div>
          <div className="space-y-2 border-t md:border-t-0 md:border-l border-white/[0.05] pt-4 md:pt-0 md:pl-6">
            <span className="text-[10px] font-mono uppercase text-indigo-400 tracking-wider font-bold block">
              Important Audit Notice
            </span>
            <p className="text-slate-400 text-[11px] leading-relaxed font-sans">
              {siteSettings.notice}
            </p>
          </div>
          <div className="space-y-2 border-t md:border-t-0 md:border-l border-white/[0.05] pt-4 md:pt-0 md:pl-6">
            <span className="text-[10px] font-mono uppercase text-indigo-400 tracking-wider font-bold block">
              Archive Revision Log
            </span>
            <div className="font-mono text-[10px] text-slate-400 space-y-2.5 leading-relaxed">
              <div>
                <span className="text-white font-bold block">Revision 1.4 — May 2026</span>
                <p className="text-slate-500 text-[9px]">Updated K-FON rollout evidence. Corrected LIFE Mission source references.</p>
              </div>
              <div className="border-t border-white/[0.03] pt-1.5">
                <span className="text-white font-bold block">Revision 1.3 — April 2026</span>
                <p className="text-slate-500 text-[9px]">Aligned legislative seating benchmarks and synchronized UDF manifesto points.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CIVIC ARCHIVES COLOPHON FOOTER */}
      <footer className="w-full bg-[#040508] border-t border-white/[0.05] py-16 px-6 sm:px-12 mt-16 pb-12 no-print relative z-10">
        
        {/* Tri-color top accent lines */}
        <div className="absolute top-0 left-0 right-0 h-[3px] flex">
          <div className="flex-1 bg-[#ef4444] opacity-50" />
          <div className="flex-1 bg-[#2563eb] opacity-50" />
          <div className="flex-1 bg-[#ea580c] opacity-50" />
        </div>

        <div className="max-w-6xl mx-auto space-y-12">
          
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-[12px]">
            
            {/* Column 1: Publisher Info */}
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-5.5 h-5.5 rounded bg-gradient-to-tr from-slate-700 to-slate-900 border border-white/10 flex items-center justify-center shadow-md">
                  <span className="font-display font-black text-white text-[10px]">KL</span>
                </div>
                <h4 className="font-display text-[13px] font-bold uppercase tracking-wider text-white">
                  {siteSettings.siteName}
                </h4>
              </div>
              <p className="font-sans text-slate-400 leading-relaxed">
                An independent, open-inspection legislative audit registry tracking election manifestos, cabinet circulars, and departmental orders against empirical, journalists-verified documentation.
              </p>
              <p className="font-sans text-slate-500 leading-relaxed text-[11px] italic">
                This platform is independent, maintained by **{siteSettings.footerCredit}**. It is not affiliated with any state department, cabinet ministry, or political party.
              </p>
            </div>

            {/* Column 2: Audit Protocol */}
            <div id="methodology-section" className="md:col-span-5 space-y-4">
              <h4 className="font-display text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">
                Verification Methodology
              </h4>
              
              <div className="grid grid-cols-2 gap-3.5">
                <div className="bg-[#090b14] border border-white/[0.04] p-3 rounded-lg space-y-1">
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-indigo-400 font-bold uppercase">
                    <span>01</span>
                    <span>•</span>
                    <span>{siteSettings.methodology1Title || "Manifesto Extraction"}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">{siteSettings.methodology1Desc}</p>
                </div>
                
                <div className="bg-[#090b14] border border-white/[0.04] p-3 rounded-lg space-y-1">
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-indigo-400 font-bold uppercase">
                    <span>02</span>
                    <span>•</span>
                    <span>{siteSettings.methodology2Title || "Administrative Verification"}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">{siteSettings.methodology2Desc}</p>
                </div>

                <div className="bg-[#090b14] border border-white/[0.04] p-3 rounded-lg space-y-1">
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-indigo-400 font-bold uppercase">
                    <span>03</span>
                    <span>•</span>
                    <span>{siteSettings.methodology3Title || "Documentary Evidence Review"}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">{siteSettings.methodology3Desc}</p>
                </div>

                <div className="bg-[#090b14] border border-white/[0.04] p-3 rounded-lg space-y-1">
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-indigo-400 font-bold uppercase">
                    <span>04</span>
                    <span>•</span>
                    <span>{siteSettings.methodology4Title || "Ledger Classification"}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">{siteSettings.methodology4Desc}</p>
                </div>
              </div>
            </div>

            {/* Column 3: Platform Console & Archives */}
            <div className="md:col-span-3 space-y-6">
              <div id="archives-section" className="space-y-2">
                <h4 className="font-display text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">
                  Documentary Archives
                </h4>
                <div className="flex flex-col gap-1.5">
                  <a 
                    href="https://www.scribd.com/document/488124864/kerala-ldf-manifesto-2016-english-version" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="bg-slate-900/60 border border-white/[0.06] hover:border-red-500/40 hover:text-white px-3 py-1.5 rounded text-[11px] text-slate-300 transition-colors flex items-center justify-between font-mono"
                  >
                    <span>LDF 2016 Manifesto</span>
                    <span className="text-[9px] text-slate-500">Scribd</span>
                  </a>
                  <a 
                    href="https://archive.org/details/ldf-manifesto-2021" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="bg-slate-900/60 border border-white/[0.06] hover:border-red-500/40 hover:text-white px-3 py-1.5 rounded text-[11px] text-slate-300 transition-colors flex items-center justify-between font-mono"
                  >
                    <span>LDF 2021 Manifesto</span>
                    <span className="text-[9px] text-slate-500">Archive</span>
                  </a>
                  <a 
                    href="https://theprint.in/politics/udf-manifesto-for-kerala-polls-anchors-on-five-indira-guarantees-welfare-schemes-campus-reforms/2895111/" 
                    target="_blank" 
                    rel="noreferrer" 
                    className="bg-slate-900/60 border border-white/[0.06] hover:border-blue-500/40 hover:text-white px-3 py-1.5 rounded text-[11px] text-slate-300 transition-colors flex items-center justify-between font-mono"
                  >
                    <span>UDF 2026 Manifesto</span>
                    <span className="text-[9px] text-slate-500">ThePrint</span>
                  </a>
                </div>
              </div>

              <div id="submit-evidence-section" className="space-y-3 pt-4 border-t border-white/[0.05]">
                <h4 className="font-display text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">
                  Contact & Submissions
                </h4>
                <div className="space-y-3 bg-slate-950/40 border border-white/[0.04] p-3.5 rounded-lg text-[11px] text-slate-400 leading-relaxed">
                  <div>
                    <span className="block font-mono text-[9px] uppercase text-indigo-400 font-bold mb-0.5">Research Corrections</span>
                    <a href="mailto:nadeemnasar201@gmail.com" className="text-white hover:text-indigo-400 transition-colors font-mono">nadeemnasar201@gmail.com</a>
                  </div>
                  <div>
                    <span className="block font-mono text-[9px] uppercase text-indigo-400 font-bold mb-0.5">Evidence Submission</span>
                    <p>Citizen audit reports and documentary corrections may be submitted for review.</p>
                  </div>
                  <div>
                    <span className="block font-mono text-[9px] uppercase text-indigo-400 font-bold mb-0.5">Platform Status</span>
                    <p>Independent civic audit registry. Not affiliated with political parties or state government institutions.</p>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <div className="border-t border-white/[0.05] pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[9px] font-mono text-slate-500">
            <div>
              <span>DATA REVISION: MAY 2026 • PUBLISHED BY {siteSettings.footerCredit.toUpperCase()}</span>
            </div>
            <div>
              <span>KERALA POLITICS AUDIT SYSTEM • INDEPENDENT INVESTIGATIVE LEDGER</span>
            </div>
          </div>

        </div>
      </footer>

      {/* FLOATING TOAST BAR */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-950 border border-indigo-500/30 text-white text-[10px] px-4 py-2.5 rounded-lg shadow-2xl font-mono uppercase tracking-widest">
          {toastMessage}
        </div>
      )}

      {/* RESULTS DETAILED OVERLAY MODAL */}
      {showResultModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#090a12]/95 border border-white/[0.08] rounded-2xl max-w-[480px] w-full p-8 relative space-y-6 shadow-2xl">
            <button 
              onClick={() => setShowResultModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer p-1"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>

            <h3 className="font-bold text-white text-[18px] font-display">2026 Kerala Election Result</h3>

            <div className="space-y-4">
              <table className="w-full text-left border-collapse text-[11px] font-mono text-slate-400">
                <thead>
                  <tr className="border-b border-white/[0.08] text-white">
                    <th className="py-2">Alliance</th>
                    <th className="py-2 text-right">Seats Won</th>
                    <th className="py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-white/[0.05] text-blue-400 font-bold">
                    <td className="py-2">UDF</td>
                    <td className="py-2 text-right font-black">{siteSettings.udfSeats}</td>
                    <td className="py-2 text-right uppercase text-[9px]">Ruling</td>
                  </tr>
                  <tr className="border-b border-white/[0.05] text-red-400 font-bold">
                    <td className="py-2">LDF</td>
                    <td className="py-2 text-right font-black">{siteSettings.ldfSeats}</td>
                    <td className="py-2 text-right uppercase text-[9px]">Opposition</td>
                  </tr>
                  <tr className="border-b border-white/[0.05] text-orange-400 font-bold">
                    <td className="py-2">NDA</td>
                    <td className="py-2 text-right font-black">{siteSettings.ndaSeats}</td>
                    <td className="py-2 text-right uppercase text-[9px]">Opposition</td>
                  </tr>
                  <tr className="text-white font-bold border-t border-white/[0.08]">
                    <td className="py-2.5">Total</td>
                    <td className="py-2.5 text-right font-black">{siteSettings.udfSeats + siteSettings.ldfSeats + siteSettings.ndaSeats}</td>
                    <td className="py-2.5 text-right">—</td>
                  </tr>
                </tbody>
              </table>

              <a 
                href="https://www.business-standard.com/elections/kerala-elections/kerala-assembly-election-results-2026-eci-counting-udf-ldf-bjp-126050400128_1.html"
                target="_blank"
                rel="noreferrer"
                className="block text-center bg-slate-900 border border-white/[0.08] hover:border-indigo-500/40 hover:text-white px-4 py-2.5 rounded-lg text-[11px] font-sans text-slate-300 transition-colors font-semibold"
              >
                Business Standard Result Report
              </a>
            </div>

            <div className="space-y-2 border-t border-white/[0.08] pt-4">
              <span className="block text-[9px] font-mono uppercase text-indigo-400 tracking-wider font-bold">
                Auditing Standard
              </span>
              <p className="text-slate-400 text-xs font-sans leading-relaxed">
                All promise statuses are derived from official manifesto documents and verified journalism sources only. No government press releases or party self-assessments are accepted as sole verification.
              </p>
            </div>
          </div>
        </div>
      )}

        </motion.div>
      )}
    </AnimatePresence>
  );
}

// Detailed subcomponent containing expanded layout contents
function ExpandedAuditContent({ row, pColor, audits, onAddAudit }) {
  const steps = getVerificationStages(row);

  // Speedometer calculation
  const pct = parseInt(row.sourceConfidenceScore?.match(/\d+/)?.[0] || 95);
  const angle = (pct / 100) * 180 - 180; // needle angle in degrees

  return (
    <div className="pt-5 mt-4 border-t border-white/[0.05] space-y-6 cursor-default" onClick={(e) => e.stopPropagation()}>
      
      {/* Promise statement */}
      <div className="space-y-1.5">
        <span className="block text-[9px] font-mono uppercase text-indigo-400 tracking-wider font-bold">
          Promise Statement
        </span>
        <p className="text-white text-[13px] font-sans leading-relaxed">
          {row.description}
        </p>
      </div>

      {/* Awaiting Primary Documentation Warning */}
      {row.status === 'In Progress' && (
        <div className="border border-orange-500/30 bg-orange-500/[0.04] text-orange-400 text-xs font-sans px-4 py-3 rounded-lg space-y-1 shadow-sm">
          <span className="font-mono font-bold uppercase block tracking-wider text-[9px]">Warning: Awaiting Primary Documentation</span>
          <p className="text-slate-300 text-[11px] leading-relaxed">
            Final operational guidelines, budget allocations, and KSRTC implementation circulars are still pending official publication. Ground-level verification cannot be completed without official Gazette notifications.
          </p>
        </div>
      )}

      {/* Disputed Entry Warning */}
      {row.status === 'Disputed' && (
        <div className="border border-yellow-500/30 bg-yellow-500/[0.04] text-yellow-500 text-xs font-sans px-4 py-3 rounded-lg space-y-1 shadow-sm">
          <span className="font-mono font-bold uppercase block tracking-wider text-[9px]">Platform Notice: Disputed Entry Registry</span>
          <p className="text-slate-300 text-[11px] leading-relaxed">
            Opposition benches and independent civic journalists have disputed the implementation claims for this record. Verification is undergoing active review against alternate budgetary evidence.
          </p>
        </div>
      )}

      {/* Broken Commitment Warning */}
      {row.status === 'Broken' && (
        <div className="border border-rose-500/30 bg-rose-500/[0.04] text-rose-400 text-xs font-sans px-4 py-3 rounded-lg space-y-1 shadow-sm">
          <span className="font-mono font-bold uppercase block tracking-wider text-[9px]">Archival Report: Commitment Unfulfilled / Stalled</span>
          <p className="text-slate-300 text-[11px] leading-relaxed">
            Empirical records indicate this promise remains unfulfilled or was officially rescinded by cabinet directive. No budget allotments or assembly resolutions supporting execution have been verified.
          </p>
        </div>
      )}

      {/* Unverifiable Entry Warning */}
      {(row.status === 'Unverifiable' || row.fakeFlag) && (
        <div className="border border-purple-500/30 bg-purple-500/[0.04] text-purple-400 text-xs font-sans px-4 py-3 rounded-lg space-y-1 shadow-sm">
          <span className="font-mono font-bold uppercase block tracking-wider text-[9px]">Archival Report: Unavailable Primary Documentation</span>
          <p className="text-slate-300 text-[11px] leading-relaxed">
            No officially printed manifestos, gazettes, or state bulletins are available to authenticate this policy point. Classified as unverifiable due to insufficient empirical records.
          </p>
        </div>
      )}

      {/* Audit findings */}
      <div className="space-y-1.5 bg-slate-950/60 border border-white/[0.04] p-4 rounded-xl">
        <span className="block text-[9px] font-mono uppercase text-slate-400 tracking-wider font-bold">
          Audit Findings & History
        </span>
        <p className="text-slate-300 text-xs font-sans leading-relaxed">
          {row.auditNote}
        </p>
      </div>

      {/* Step-by-Step Verification Timeline Roadmap */}
      <div className="space-y-2.5">
        <span className="block text-[9px] font-mono uppercase text-indigo-400 tracking-wider font-bold">
          Verification Roadmap Stages
        </span>
        <div className="relative pt-4 pb-2">
          {/* Horizontal connecting spine line */}
          <div className="absolute top-[28px] left-[5%] right-[5%] h-[2px] bg-white/[0.05] z-0 hidden sm:block" />
          
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 relative z-10">
            {steps.map((evt, idx) => {
              const isDone = evt.status === 'Verified';
              const isCurrent = evt.status === 'Initiated' || evt.status === 'Announced';
              const isFailed = evt.status === 'Failed' || evt.status === 'Stalled';
              const isDisputed = evt.status === 'Disputed';
              
              let dotBg = 'bg-slate-950 border-white/10 text-slate-500';
              let cardBorder = 'border-white/5 bg-white/[0.01]';
              
              if (isDone) {
                dotBg = 'bg-emerald-500 border-emerald-400 text-white shadow-[0_0_12px_rgba(16,185,129,0.4)]';
                cardBorder = 'border-emerald-500/20 bg-emerald-500/[0.02]';
              } else if (isCurrent) {
                dotBg = 'bg-orange-500 border-orange-400 text-white shadow-[0_0_12px_rgba(249,115,22,0.4)]';
                cardBorder = 'border-orange-500/20 bg-orange-500/[0.02]';
              } else if (isFailed) {
                dotBg = 'bg-rose-500 border-rose-400 text-white shadow-[0_0_12px_rgba(244,63,94,0.4)]';
                cardBorder = 'border-rose-500/20 bg-rose-500/[0.02]';
              } else if (isDisputed) {
                dotBg = 'bg-slate-500 border-slate-400 text-white';
                cardBorder = 'border-slate-500/20 bg-slate-500/[0.02]';
              }
              
              return (
                <div key={idx} className={`border p-4 rounded-xl flex flex-row sm:flex-col items-center text-left sm:text-center gap-4 sm:gap-2 ${cardBorder} transition-all duration-300 hover:scale-[1.02]`}>
                  {/* Step node icon */}
                  <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-mono text-xs font-bold shrink-0 ${dotBg}`}>
                    {isDone ? '✓' : idx + 1}
                  </div>
                  
                  <div className="flex flex-col">
                    <span className="text-[8px] font-mono font-bold uppercase text-slate-500 mb-0.5 sm:mb-1">Stage {idx + 1}</span>
                    <span className="text-[11px] font-sans text-white font-semibold leading-tight mb-1 sm:mb-2">{evt.text}</span>
                    <span className="text-[8px] font-mono uppercase font-black tracking-wider block sm:inline">
                      {evt.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Verification Labels & Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {row.verificationLabels && row.verificationLabels.length > 0 && (
          <div className="space-y-2">
            <span className="block text-[9px] font-mono uppercase text-slate-400 tracking-wider font-bold">
              Verification Tags
            </span>
            <div className="flex flex-wrap gap-1.5">
              {row.verificationLabels.map((label, idx) => (
                <span 
                  key={idx} 
                  className="bg-slate-950/60 border border-white/[0.06] px-2.5 py-1 rounded text-[9px] font-mono text-white font-semibold"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        )}

        {row.requiredSources && row.requiredSources.length > 0 && (
          <div className="space-y-2">
            <span className="block text-[9px] font-mono uppercase text-slate-400 tracking-wider font-bold">
              Required Auditing Circulars
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {row.requiredSources.map((source, idx) => {
                const isVerified = row.status === 'Fulfilled';
                return (
                  <div 
                    key={idx} 
                    className={`flex items-start gap-3 p-3 rounded-xl border transition-all hover:scale-[1.01] ${
                      isVerified 
                        ? 'bg-emerald-500/[0.02] border-emerald-500/10 hover:border-emerald-500/25' 
                        : 'bg-slate-900/35 border-white/[0.04] hover:border-white/[0.08]'
                    }`}
                  >
                    <div className={`w-7.5 h-7.5 rounded-lg flex items-center justify-center shrink-0 ${
                      isVerified ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-850 text-slate-500'
                    }`}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                      </svg>
                    </div>
                    
                    <div className="space-y-0.5">
                      <span className="text-[8px] font-mono uppercase tracking-wider text-slate-500 font-bold block">Circular {idx+1}</span>
                      <span className={`font-sans text-[11px] leading-snug font-medium ${isVerified ? 'text-white' : 'text-slate-400'}`}>
                        {source}
                      </span>
                    </div>
                    
                    <div className="ml-auto shrink-0">
                      {isVerified ? (
                        <span className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center text-[9px] font-black shadow-sm">
                          ✓
                        </span>
                      ) : (
                        <span className="text-[8px] font-mono font-black text-orange-400 bg-orange-500/10 px-1.5 py-0.5 rounded border border-orange-500/20">
                          AWAIT
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Sources links */}
      <div className="space-y-2 pt-2 border-t border-white/[0.05]">
        <span className="block text-[9px] font-mono uppercase text-slate-400 tracking-wider font-bold">
          Verifiable Evidence Publications
        </span>
        <div className="flex flex-wrap gap-2">
          {row.fakeFlag ? (
            <div className="border border-rose-500/30 bg-rose-500/10 text-rose-400 text-[9px] px-3 py-1.5 rounded-full font-mono uppercase font-bold">
              No Primary Sources Available
            </div>
          ) : (
            row.evidenceLinks.map((link, idx) => (
              <a
                key={idx}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="bg-slate-900/60 border border-white/[0.08] hover:bg-slate-800 hover:text-white px-3.5 py-1.5 rounded-full text-xs text-slate-300 transition-colors flex items-center gap-1.5 font-sans"
              >
                <span>{link.name}</span>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                  <polyline points="15 3 21 3 21 9" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                </svg>
              </a>
            ))
          )}
        </div>
      </div>

      {/* Source Confidence Speedometer & Metadata */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-white/[0.05]">
        
        {/* Speedometer Gauge */}
        <div className="hidden sm:flex flex-col items-center justify-center p-4 bg-slate-950/60 border border-white/[0.04] rounded-xl relative overflow-hidden">
          <span className="text-[9px] font-mono uppercase text-slate-500 tracking-wider mb-2.5 font-bold block">Source Verification Rating</span>
          
          <div className="relative w-40 h-20 overflow-hidden flex items-end justify-center">
            {/* Speedometer Track */}
            <svg width="160" height="80" viewBox="0 0 160 80" className="absolute top-0 left-0">
              <path 
                d="M 10 80 A 70 70 0 0 1 150 80" 
                fill="none" 
                stroke="rgba(255,255,255,0.05)" 
                strokeWidth="11" 
                strokeLinecap="round" 
              />
              <path 
                d="M 10 80 A 70 70 0 0 1 150 80" 
                fill="none" 
                stroke="url(#speedometerGradient)" 
                strokeWidth="11" 
                strokeLinecap="round" 
                strokeDasharray="220" 
                strokeDashoffset={220 - (pct / 100) * 220} 
              />
              <defs>
                <linearGradient id="speedometerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
              
              {/* Pointer Needle */}
              <line 
                x1="80" 
                y1="80" 
                x2="25" 
                y2="80" 
                stroke="#f8fafc" 
                strokeWidth="3" 
                strokeLinecap="round" 
                transform={`rotate(${angle}, 80, 80)`}
                className="transition-transform duration-1000 ease-out"
              />
              <circle cx="80" cy="80" r="5" fill="#1e293b" stroke="#f8fafc" strokeWidth="2" />
            </svg>
            
            {/* Center value */}
            <div className="text-center translate-y-1">
              <span className="text-xl font-display font-black text-white leading-none block">{pct}%</span>
              <span className="text-[8px] font-mono uppercase text-emerald-400 font-extrabold tracking-wider">CONFIDENCE</span>
            </div>
          </div>
        </div>

        {/* Audit Metadata Table */}
        <div className="grid grid-cols-2 gap-4 text-[9px] font-mono text-slate-400 items-center justify-items-stretch">
          <div className="bg-slate-950/40 border border-white/[0.04] p-3 rounded-lg">
            <span className="block text-[8px] uppercase text-slate-500 mb-0.5">Source Type</span>
            <span className="text-white font-semibold">{row.sourceType}</span>
          </div>
          <div className="bg-slate-950/40 border border-white/[0.04] p-3 rounded-lg">
            <span className="block text-[8px] uppercase text-slate-500 mb-0.5">Verification Method</span>
            <span className={row.fakeFlag ? "text-rose-400 font-bold" : "text-white font-semibold"}>
              {row.fakeFlag ? "UNVERIFIABLE — INSUFFICIENT DATA" : row.verificationMethod}
            </span>
          </div>
        </div>
      </div>

      {/* CITIZEN AUDIT REGISTRY FEED & PANEL */}
      <div className="space-y-4 pt-6 border-t border-white/[0.05]">
        <div className="flex items-center justify-between">
          <span className="block text-[9px] font-mono uppercase text-indigo-400 tracking-wider font-bold">
            Citizen Audit Registry & Feed
          </span>
          <span className="text-[8px] font-mono bg-slate-900 border border-white/5 px-2 py-0.5 rounded text-slate-400">
            {audits.length} Reports Logged
          </span>
        </div>

        {/* Audit Feed */}
        <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
          {audits.length > 0 ? (
            audits.map((aud) => (
              <div key={aud.id} className="bg-slate-950/70 border border-white/[0.04] p-3.5 rounded-xl space-y-2 relative">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="text-white font-bold">{aud.name}</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-slate-400 uppercase bg-slate-900 px-1.5 py-0.5 rounded border border-white/[0.04] text-[8px]">{aud.action}</span>
                  </div>
                  <span className="text-slate-500 text-[8px]">{aud.timestamp}</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{aud.notes}</p>
                {aud.url && (
                  <a 
                    href={aud.url} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="inline-flex items-center gap-1 text-[9px] font-mono text-indigo-400 hover:text-white transition-colors"
                  >
                    <span>Verify Source Link</span>
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-4 bg-slate-950/20 border border-dashed border-white/5 rounded-xl text-slate-500 text-[10px] font-mono">
              No citizen audit entries logged for this promise yet. Be the first to file!
            </div>
          )}
        </div>

        {/* Audit Form */}
        <CitizenAuditForm onSubmit={onAddAudit} />
      </div>

    </div>
  );
}

// Subcomponent for the Citizen Audit Form
function CitizenAuditForm({ onSubmit }) {
  const [name, setName] = useState('');
  const [action, setAction] = useState('Report Ground Progress');
  const [url, setUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!notes.trim()) return;
    onSubmit({ name, action, url, notes });
    setName('');
    setUrl('');
    setNotes('');
    setIsOpen(false);
  };

  return (
    <div className="bg-slate-950/40 border border-white/[0.04] rounded-xl p-3">
      {!isOpen ? (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-full py-2 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 hover:border-indigo-500/40 text-indigo-400 hover:text-white rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer font-bold"
        >
          + File Citizen Audit / Submit Evidence
        </button>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex items-center justify-between border-b border-white/[0.05] pb-2 mb-2">
            <span className="text-[9px] font-mono uppercase text-slate-400 font-bold">New Audit Form</span>
            <button 
              type="button" 
              onClick={() => setIsOpen(false)}
              className="text-[9px] font-mono uppercase text-rose-400 hover:text-rose-300 cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Auditor Name / Designation</label>
              <input 
                type="text" 
                placeholder="e.g. Anand K. (Citizen Auditor)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-white/[0.06] focus:border-indigo-500/50 rounded p-1.5 text-[10px] font-sans text-white focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Action Type</label>
              <select 
                value={action}
                onChange={(e) => setAction(e.target.value)}
                className="w-full bg-slate-950 border border-white/[0.06] focus:border-indigo-500/50 rounded p-1.5 text-[10px] font-mono text-slate-300 focus:outline-none"
              >
                <option value="Report Ground Progress">Report Ground Progress</option>
                <option value="Submit Primary Source Link">Submit Primary Source Link</option>
                <option value="Dispute Audit Finding">Dispute Audit Finding</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Verifiable Source URL (Optional)</label>
            <input 
              type="url" 
              placeholder="e.g. https://kerala.gov.in/gazette/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full bg-slate-950 border border-white/[0.06] focus:border-indigo-500/50 rounded p-1.5 text-[10px] font-sans text-white focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-[8px] font-mono uppercase text-slate-500 font-bold">Observation Notes *</label>
            <textarea 
              rows="3"
              required
              placeholder="Provide details of your ground-level finding or the specific document references to verify..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-950 border border-white/[0.06] focus:border-indigo-500/50 rounded p-1.5 text-[10px] font-sans text-white focus:outline-none resize-none"
            />
          </div>

          <button 
            type="submit"
            className="w-full py-2 bg-emerald-650 hover:bg-emerald-500 border border-emerald-500/30 text-white rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer font-bold"
          >
            File Official Citizen Report
          </button>
        </form>
      )}
    </div>
  );
}

// SplashScreen component with simulated loading progress
function SplashScreen({ onEnter }) {
  const [currentScene, setCurrentScene] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [typedEn, setTypedEn] = useState("");
  const [typedMl, setTypedMl] = useState("");

  const logs = {
    1: {
      en: "Loading archival records...",
      ml: "അഭ്യന്തര രേഖകൾ ശേഖരിക്കുന്നു..."
    },
    2: {
      en: "Verifying public ledgers...",
      ml: "പൊതു രേഖകൾ പരിശോധിക്കുന്നു..."
    },
    3: {
      en: "Building timeline index...",
      ml: "ടൈംലൈൻ സൂചിക തയാറാക്കുന്നു..."
    },
    4: {
      en: "Cross-referencing cabinet decrees...",
      ml: "മന്ത്രിസഭാ തീരുമാനങ്ങൾ ഒത്തുനോക്കുന്നു..."
    },
    5: {
      en: "Synthesizing citizen evidence...",
      ml: "പൗരന്മാരുടെ പ്രതികരണങ്ങൾ സമന്വയിപ്പിക്കുന്നു..."
    },
    6: {
      en: "Finalizing public audit registry...",
      ml: "പൊതു ഓഡിറ്റ് രജിസ്റ്റർ സജ്ജമാക്കുന്നു..."
    }
  };

  useEffect(() => {
    setIsMobile(window.innerWidth < 640);
  }, []);

  useEffect(() => {
    const scene1Dur = isMobile ? 500 : 800;
    const scene2Dur = isMobile ? 700 : 1100;
    const scene3Dur = isMobile ? 900 : 1400;
    const scene4Dur = isMobile ? 800 : 1300;
    const scene5Dur = isMobile ? 700 : 1000;
    const scene6Dur = isMobile ? 400 : 600;

    const t1 = setTimeout(() => setCurrentScene(2), scene1Dur);
    const t2 = setTimeout(() => setCurrentScene(3), scene1Dur + scene2Dur);
    const t3 = setTimeout(() => setCurrentScene(4), scene1Dur + scene2Dur + scene3Dur);
    const t4 = setTimeout(() => setCurrentScene(5), scene1Dur + scene2Dur + scene3Dur + scene4Dur);
    const t5 = setTimeout(() => setCurrentScene(6), scene1Dur + scene2Dur + scene3Dur + scene4Dur + scene5Dur);
    const t6 = setTimeout(() => {
      onEnter();
    }, scene1Dur + scene2Dur + scene3Dur + scene4Dur + scene5Dur + scene6Dur);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
      clearTimeout(t6);
    };
  }, [isMobile, onEnter]);

  useEffect(() => {
    let enText = logs[currentScene]?.en || "";
    let mlText = logs[currentScene]?.ml || "";
    setTypedEn("");
    setTypedMl("");
    
    let i = 0;
    let j = 0;
    
    const totalTime = isMobile 
      ? [500, 700, 900, 800, 700, 400][currentScene - 1] 
      : [800, 1100, 1400, 1300, 1000, 600][currentScene - 1];

    const typeIntervalEn = Math.min(25, (totalTime * 0.75) / enText.length);
    const typeIntervalMl = Math.min(25, (totalTime * 0.75) / mlText.length);

    const enTimer = setInterval(() => {
      if (i < enText.length) {
        setTypedEn(enText.substring(0, i + 1));
        i++;
      } else {
        clearInterval(enTimer);
      }
    }, typeIntervalEn);
    
    const mlTimer = setInterval(() => {
      if (j < mlText.length) {
        setTypedMl(mlText.substring(0, j + 1));
        j++;
      } else {
        clearInterval(mlTimer);
      }
    }, typeIntervalMl);

    return () => {
      clearInterval(enTimer);
      clearInterval(mlTimer);
    };
  }, [currentScene, isMobile]);

  // Compute progress smoothly
  const [smoothProgress, setSmoothProgress] = useState(0);
  useEffect(() => {
    const totalTime = isMobile 
      ? 500 + 700 + 900 + 800 + 700 + 400 
      : 800 + 1100 + 1400 + 1300 + 1000 + 600;

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min((elapsed / totalTime) * 100, 100);
      setSmoothProgress(Math.floor(pct));
      if (pct >= 100) {
        clearInterval(interval);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [isMobile]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, filter: "brightness(1.5) contrast(1.1)" }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="fixed inset-0 z-[9999] bg-[#08090f] text-[#e2e8f0] select-none flex flex-col justify-between p-4 sm:p-8 md:p-12 overflow-hidden splash-crt w-full min-h-[100dvh] h-[100dvh]"
    >
      {/* Moving paper shadow overlays */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.6)_100%)] opacity-40 z-20 pointer-events-none" />
      <div className="absolute inset-0 bg-white/[0.015] pointer-events-none z-10 animate-projector mix-blend-overlay" />
      
      {/* Background Archival Graphic Layer */}
      <div className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
        {/* Scene 2: Newspaper */}
        {currentScene === 2 && (
          <motion.div 
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.08, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full bg-cover bg-center filter grayscale contrast-150"
            style={{ backgroundImage: `url('/kerala_newspaper.png')` }}
          />
        )}
        
        {/* Scene 3: Assembly building outline */}
        {currentScene === 3 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 0.04, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="w-full h-full bg-contain bg-no-repeat bg-center"
            style={{ backgroundImage: `url('/kerala_assembly.png')` }}
          />
        )}

        {/* Scene 4: Protest photography */}
        {currentScene === 4 && (
          <motion.div 
            initial={{ opacity: 0, filter: 'blur(2px) grayscale(100%)' }}
            animate={{ opacity: 0.07, filter: 'blur(0px) grayscale(100%)' }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url('/kerala_samaram.png')` }}
          />
        )}
      </div>

      {/* Responsive Cinematic Container */}
      <div className="max-w-[1400px] mx-auto w-full flex-grow flex flex-col justify-between items-center py-4 md:py-6 relative z-30 h-full">
        {/* Header bar of the terminal */}
        <div className="w-full flex items-center justify-between border-b border-white/[0.05] pb-4 text-[8px] font-mono text-slate-500 uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-650 animate-pulse" />
            <span>KERALA LEGISLATIVE AUDIT SYSTEM</span>
          </div>
          <div className="hidden sm:block">
            <span>PUBLIC RECORDS ARCHIVE</span>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-grow w-full flex flex-col justify-center items-center">
          
          {/* Desktop / Laptop / Tablet Layout */}
          <div className="hidden sm:flex flex-col items-center justify-center space-y-6 md:space-y-8 lg:space-y-10 w-full max-w-4xl text-center">
            {/* Title typography reveal */}
            {currentScene >= 5 ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="space-y-3 md:space-y-4 max-w-2xl"
              >
                <span className="text-[10px] font-mono tracking-[0.35em] text-indigo-400 font-extrabold uppercase block">
                  CIVIC DOCUMENT REGISTRY
                </span>
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-display font-black tracking-tighter text-white uppercase leading-[0.9] select-none">
                  Kerala Promise<br/>
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-blue-400 to-orange-400">Audit Ledger</span>
                </h2>
                <p className="text-slate-400 text-xs md:text-sm font-serif max-w-md mx-auto leading-relaxed">
                  Independent Legislative Audit & Verifiable Public Evidence
                </p>
              </motion.div>
            ) : (
              /* Empty placeholder to keep vertical structure */
              <div className="h-28 md:h-36" />
            )}

            {/* Typewriter logs container */}
            <div className="w-full max-w-xl bg-[#05060a]/90 border border-white/[0.05] p-5 rounded-xl text-left space-y-2 min-h-[92px] flex flex-col justify-center relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-[#581c1c]/30 via-slate-800 to-slate-700/30" />
              <div className="space-y-1 font-mono">
                <div className="text-slate-300 text-xs md:text-sm font-semibold tracking-wide min-h-[20px] leading-relaxed">
                  <span className="typewriter-cursor">{typedMl}</span>
                </div>
                <div className="text-slate-500 text-[9px] uppercase tracking-wider min-h-[12px] pt-1">
                  <span>{typedEn}</span>
                </div>
              </div>
            </div>

            {/* Progress Bar container */}
            <div className="w-full max-w-xl space-y-2">
              <div className="h-[1.5px] w-full bg-white/[0.04] rounded-full overflow-hidden relative">
                <div 
                  className="h-full bg-gradient-to-r from-[#581c1c] via-slate-700 to-slate-500 rounded-full transition-all duration-300 ease-out" 
                  style={{ width: `${smoothProgress}%` }} 
                />
              </div>
              <div className="flex items-center justify-between text-[8px] font-mono text-slate-500 uppercase tracking-widest">
                <span>Initializing Public Ledgers...</span>
                <span>Archival Index System</span>
              </div>
            </div>
          </div>

          {/* Mobile Specific Narrative Layout */}
          <div className="flex sm:hidden flex-col justify-between w-full h-full min-h-[60dvh] py-6 px-2 text-left">
            <div className="space-y-4 my-auto">
              <span className="text-[9px] font-mono tracking-[0.25em] text-indigo-400 font-extrabold uppercase block leading-none">
                CIVIC DOCUMENT REGISTRY
              </span>
              
              {/* Malayalam Typewriter log above title for mobile flow */}
              <div className="border-l-2 border-[#581c1c]/40 pl-3 py-1 font-mono text-[11px] text-slate-300 leading-relaxed min-h-[50px] flex items-center">
                <span className="typewriter-cursor">{typedMl}</span>
              </div>

              <h2 className="font-display font-black text-white uppercase leading-[0.9] tracking-tighter text-[3.2rem]">
                KERALA<br/>
                PROMISE<br/>
                AUDIT<br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-blue-400 to-orange-400">LEDGER</span>
              </h2>
            </div>

            {/* Mobile progress and status footer */}
            <div className="space-y-4 pt-8">
              <div className="h-[1.5px] w-full bg-white/[0.04] rounded-full overflow-hidden relative">
                <div 
                  className="h-full bg-gradient-to-r from-[#581c1c] via-slate-700 to-slate-500 rounded-full" 
                  style={{ width: `${smoothProgress}%` }} 
                />
              </div>
              <div className="flex items-center justify-between text-[8px] font-mono text-slate-500 uppercase tracking-wider leading-none">
                <span>{typedEn || "INITIALIZING"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer credits inside Splash */}
        <div className="w-full border-t border-white/[0.05] pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-[9px] font-mono text-slate-500">
          <div>
            <span>DEVELOPED BY NADEEM NAZAR</span>
          </div>
          <div>
            <button 
              onClick={onEnter}
              className="hover:text-white uppercase tracking-widest text-[8px] border border-white/10 hover:border-white/30 px-3 py-1 rounded transition-colors cursor-pointer bg-slate-950/40"
            >
              Skip Intro
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
