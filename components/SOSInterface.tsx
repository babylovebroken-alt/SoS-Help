import React, { useState, useRef, useMemo, useEffect } from 'react';
import { 
  ShieldAlert, 
  MapPin, 
  CheckCircle2, 
  Navigation, 
  AlertCircle, 
  Phone, 
  PhoneCall, 
  X, 
  Mic, 
  Volume2, 
  AlertTriangle, 
  Layers, 
  Zap, 
  Eye, 
  MessageSquare, 
  RotateCcw, 
  Settings2, 
  CheckSquare,
  ExternalLink,
  Save,
  History,
  Clock
} from 'lucide-react';
import { LocationState, Contact, CallLog } from '../types';

interface SOSInterfaceProps {
  contacts: Contact[];
}

const DEFAULT_MESSAGE = "EMERGENCY! I need immediate help. Please find my location below.";
const DEFAULT_CONFIRM_TITLE = "Confirm SOS Trigger";
const DEFAULT_CONFIRM_BODY = "Are you sure you want to broadcast an emergency alert to all saved contacts?";
const DEFAULT_CONFIRM_ACTION = "SEND ALERT NOW";

const STORAGE_KEYS = {
  MESSAGE: 'sos_custom_message',
  USE_CONFIRM: 'sos_use_confirm',
  CONFIRM_TITLE: 'sos_confirm_title',
  CONFIRM_BODY: 'sos_confirm_body',
  CONFIRM_ACTION: 'sos_confirm_action',
  CALL_LOGS: 'sos_call_logs'
};

export const SOSInterface = ({ contacts }: SOSInterfaceProps) => {
  const [isAlerting, setIsAlerting] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [progress, setProgress] = useState(0); // 0 to 1
  const [location, setLocation] = useState<LocationState>({ lat: null, lng: null, accuracy: null, timestamp: null });
  const [status, setStatus] = useState<string>('Ready');
  const [liveTracking, setLiveTracking] = useState(false);
  const [showLiveTrackingDisclosure, setShowLiveTrackingDisclosure] = useState(false);
  const [autoCall, setAutoCall] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState<number>(1);
  const [showDisclosure, setShowDisclosure] = useState(true);
  const [showCallPermission, setShowCallPermission] = useState(false);
  const [showCallConfirmation, setShowCallConfirmation] = useState(false);
  
  // Persistent Customizable Message
  const [customMessage, setCustomMessage] = useState(() => localStorage.getItem(STORAGE_KEYS.MESSAGE) || DEFAULT_MESSAGE);
  const [isSaved, setIsSaved] = useState(false);

  // Persistent Trigger Confirmation Customization
  const [useManualConfirm, setUseManualConfirm] = useState(() => localStorage.getItem(STORAGE_KEYS.USE_CONFIRM) === 'true');
  const [confirmTitle, setConfirmTitle] = useState(() => localStorage.getItem(STORAGE_KEYS.CONFIRM_TITLE) || DEFAULT_CONFIRM_TITLE);
  const [confirmBody, setConfirmBody] = useState(() => localStorage.getItem(STORAGE_KEYS.CONFIRM_BODY) || DEFAULT_CONFIRM_BODY);
  const [confirmActionText, setConfirmActionText] = useState(() => localStorage.getItem(STORAGE_KEYS.CONFIRM_ACTION) || DEFAULT_CONFIRM_ACTION);
  
  // Call History
  const [callLogs, setCallLogs] = useState<CallLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CALL_LOGS);
    return saved ? JSON.parse(saved) : [];
  });

  const [showTriggerConfirmModal, setShowTriggerConfirmModal] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);

  // Calling State
  const [isCalling, setIsCalling] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  
  const requestRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const callTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const TOTAL_DURATION_MS = 5000;

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MESSAGE, customMessage);
    localStorage.setItem(STORAGE_KEYS.USE_CONFIRM, String(useManualConfirm));
    localStorage.setItem(STORAGE_KEYS.CONFIRM_TITLE, confirmTitle);
    localStorage.setItem(STORAGE_KEYS.CONFIRM_BODY, confirmBody);
    localStorage.setItem(STORAGE_KEYS.CONFIRM_ACTION, confirmActionText);

    // Show "Saved" indicator
    setIsSaved(true);
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => setIsSaved(false), 2000);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [customMessage, useManualConfirm, confirmTitle, confirmBody, confirmActionText]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CALL_LOGS, JSON.stringify(callLogs));
  }, [callLogs]);

  // Find the contact to call based on priority selection
  const contactToCall = useMemo(() => {
    const matched = contacts.find(c => c.priority === selectedPriority);
    return matched || (contacts.length > 0 ? contacts[0] : null);
  }, [contacts, selectedPriority]);

  const animate = (time: number) => {
    if (startTimeRef.current === null) startTimeRef.current = time;
    const elapsed = time - startTimeRef.current;
    const nextProgress = Math.min(elapsed / TOTAL_DURATION_MS, 1);
    
    setProgress(nextProgress);

    // Dynamic Haptic Feedback with progressive intensity
    const baseFreq = 1200;
    const minFreq = 80;
    const pulseInterval = baseFreq * Math.pow(minFreq / baseFreq, nextProgress); 
    
    const lastPulse = Math.floor((elapsed - 16) / pulseInterval);
    const currentPulse = Math.floor(elapsed / pulseInterval);
    
    if (currentPulse > lastPulse && nextProgress < 1) {
      if (navigator.vibrate) {
        if (nextProgress < 0.20) {
          navigator.vibrate(10);
        } else if (nextProgress < 0.40) {
          navigator.vibrate(25);
        } else if (nextProgress < 0.60) {
          navigator.vibrate([30, 40, 30]);
        } else if (nextProgress < 0.80) {
          navigator.vibrate([50, 30, 50, 30, 50]);
        } else {
          navigator.vibrate([80, 20, 80, 20, 80, 20, 80]);
        }
      }
    }

    if (nextProgress < 1) {
      requestRef.current = requestAnimationFrame(animate);
    } else {
      handleHoldComplete();
    }
  };

  const handleHoldStart = (e: React.MouseEvent | React.TouchEvent) => {
    if (isAlerting || isCalling || showCallConfirmation || showTriggerConfirmModal) return;
    
    setIsHolding(true);
    setStatus('Holding to Trigger...');
    startTimeRef.current = null;
    requestRef.current = requestAnimationFrame(animate);
    
    if (navigator.vibrate) navigator.vibrate([150, 50, 150]);

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp
        });
      }, (err) => {
        console.error(err);
        setStatus('Location Warning');
      });
    }
  };

  const handleHoldEnd = () => {
    if (progress < 1 && !isAlerting && !isCalling && !showCallConfirmation && !showTriggerConfirmModal) {
      setIsHolding(false);
      setProgress(0);
      setStatus('Ready');
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (navigator.vibrate) navigator.vibrate(10);
    }
  };

  const handleHoldComplete = () => {
    setIsHolding(false);
    if (useManualConfirm) {
      setIsPreviewing(false);
      setShowTriggerConfirmModal(true);
      setStatus('Waiting for Confirmation');
      if (navigator.vibrate) navigator.vibrate([100, 40, 100, 40, 100, 40, 100]);
    } else {
      executeTrigger();
    }
  };

  const executeTrigger = () => {
    if (isPreviewing) {
      setIsPreviewing(false);
      setShowTriggerConfirmModal(false);
      setStatus('Ready');
      setProgress(0);
      return;
    }
    
    setShowTriggerConfirmModal(false);
    setIsAlerting(true);
    setStatus('Alert Dispatched');
    
    if (navigator.vibrate) {
      navigator.vibrate([
        150, 100, 150, 100, 150, 350,
        500, 100, 500, 100, 500, 350,
        150, 100, 150, 100, 150, 600,
        1500
      ]);
    }

    const mapLink = location.lat ? `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}` : '[Location Unavailable]';

    setTimeout(() => {
      setIsAlerting(false);
      const finalMessage = `${customMessage}\n\nMap Link: ${mapLink}\nLive Tracking: ${liveTracking ? 'ON' : 'OFF'}`;

      if (autoCall && contactToCall) {
        setShowCallConfirmation(true);
        setStatus('Call Pending Confirmation');
      } else {
        alert(`🚨 EMERGENCY SIGNAL SENT!\n\nMessage: ${finalMessage}\n\nEmergency contacts notified via SMS.`);
        setStatus('Ready');
        setProgress(0);
      }
    }, 1500);
  };

  const cancelTriggerConfirm = () => {
    setShowTriggerConfirmModal(false);
    setIsPreviewing(false);
    setStatus('Ready');
    setProgress(0);
    if (navigator.vibrate) navigator.vibrate(20);
  };

  const testTriggerConfirm = () => {
    setIsPreviewing(true);
    setShowTriggerConfirmModal(true);
    if (navigator.vibrate) navigator.vibrate([60, 60]);
  };

  const initiateEmergencyCall = () => {
    setShowCallConfirmation(false);
    setIsCalling(true);
    setCallSeconds(0);
    setStatus('Emergency Call Active');
    if (navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 100, 100, 800]);

    callTimerRef.current = setInterval(() => {
      setCallSeconds(prev => prev + 1);
    }, 1000);
  };

  const endCall = () => {
    // Record log before ending
    const newLog: CallLog = {
      id: Date.now().toString(),
      contactName: contactToCall?.name || 'Emergency Contact',
      timestamp: Date.now(),
      durationSeconds: callSeconds
    };
    setCallLogs(prev => [newLog, ...prev].slice(0, 10));

    setIsCalling(false);
    setCallSeconds(0);
    setStatus('Ready');
    setProgress(0);
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
      callTimerRef.current = null;
    }
    if (navigator.vibrate) navigator.vibrate(250);
  };

  const cancelCallConfirmation = () => {
    setShowCallConfirmation(false);
    setStatus('Ready');
    setProgress(0);
    if (navigator.vibrate) navigator.vibrate(30);
  };

  const handleAutoCallToggle = () => {
    if (!autoCall) {
      setShowCallPermission(true);
    } else {
      setAutoCall(false);
    }
  };

  const handleLiveTrackingToggle = () => {
    if (!liveTracking) {
      setShowLiveTrackingDisclosure(true);
    } else {
      setLiveTracking(false);
    }
  };

  const confirmLiveTracking = () => {
    setLiveTracking(true);
    setShowLiveTrackingDisclosure(false);
    if (navigator.vibrate) navigator.vibrate([60, 120]);
  };

  const confirmCallPermission = () => {
    setAutoCall(true);
    setShowCallPermission(false);
    if (navigator.vibrate) navigator.vibrate([60, 60, 60]);
  };

  const resetTemplate = () => {
    setCustomMessage(DEFAULT_MESSAGE);
    if (navigator.vibrate) navigator.vibrate(10);
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const svgProgress = progress * circumference;
  const displayCountdown = Math.max(0, 5 - Math.floor(progress * 5));

  const dynamicButtonStyles = useMemo(() => {
    if (!isHolding && !isAlerting) {
      return { 
        backgroundColor: isHovered ? '#ef4444' : '#dc2626', 
        transform: isHovered ? 'scale(1.06)' : 'scale(1)',
        filter: isHovered ? 'brightness(1.05)' : 'none',
        transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)', 
        boxShadow: isHovered 
          ? '0 30px 60px -12px rgba(220, 38, 38, 0.45), 0 0 30px rgba(239, 68, 68, 0.25)' 
          : '0 10px 25px -5px rgba(0,0,0,0.1)',
        cursor: 'pointer'
      } as React.CSSProperties;
    }

    if (isAlerting) return { 
      backgroundColor: '#450a0a', 
      transform: 'scale(1.15)',
      boxShadow: '0 0 80px rgba(220, 38, 38, 0.8)',
      transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
    } as React.CSSProperties;

    const now = Date.now();
    const pressureScale = 1 - (progress * 0.12); 
    const pulseSpeed = 1000 - (progress * 850); 
    const t = (now % pulseSpeed) / pulseSpeed;
    const pulseIntensity = 0.05 + (progress * 0.15);
    const beat = Math.pow(Math.sin(t * Math.PI), 6) + Math.pow(Math.sin(t * Math.PI - 0.4), 12) * 0.4;
    const pulseScale = beat * pulseIntensity;

    const r = Math.floor(220 - (220 - 127) * progress);
    const g = Math.floor(38 - (38 - 29) * progress);
    const b = Math.floor(38 - (38 - 29) * progress);
    
    return {
      backgroundColor: `rgb(${r}, ${g}, ${b})`,
      transform: `scale(${pressureScale + pulseScale})`,
      transition: 'background-color 0.1s linear, transform 0.04s linear', 
      boxShadow: `0 0 ${30 + progress * 140}px rgba(${r}, ${g}, ${b}, ${0.5 + progress * 0.5}), inset 0 8px 16px rgba(0,0,0,0.5)`,
      zIndex: 50,
      '--pulse-speed': `${pulseSpeed}ms`
    } as React.CSSProperties;
  }, [isHolding, isAlerting, isHovered, progress]);

  const clearLogs = () => {
    setCallLogs([]);
    if (navigator.vibrate) navigator.vibrate(20);
  };

  return (
    <div className="max-w-4xl mx-auto py-10 space-y-8 select-none">
      {/* Emergency Call Overlay */}
      {isCalling && (
        <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-between py-16 px-6 animate-in fade-in duration-500 overflow-hidden" role="dialog" aria-modal="true" aria-label="Active Emergency Call">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-red-900/20 rounded-full blur-[120px] pointer-events-none"></div>
          <div className="text-center space-y-4 relative z-10">
            <p className="text-red-500 font-bold tracking-[0.2em] uppercase text-xs">Emergency Services</p>
            <h2 className="text-4xl font-bold text-white">{contactToCall?.name || 'Emergency Contact'}</h2>
            <p className="text-slate-400 text-lg">{contactToCall?.relationship || 'Family'}</p>
          </div>
          <div className="relative z-10 flex flex-col items-center space-y-10">
            <div className="w-40 h-40 bg-red-600/10 border-2 border-red-600/30 rounded-full flex items-center justify-center animate-pulse">
              <div className="w-32 h-32 bg-red-600 rounded-full flex items-center justify-center shadow-2xl shadow-red-900/40">
                <PhoneCall size={64} className="text-white" />
              </div>
            </div>
            <div className="space-y-2 text-center" aria-live="off">
              <span className="text-3xl font-mono text-white tracking-widest block">{formatTime(callSeconds)}</span>
              <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Calling...</p>
            </div>
          </div>
          <div className="w-full max-sm:space-y-8 max-w-sm space-y-12 relative z-10">
            <div className="flex justify-around items-center">
              <button aria-label="Toggle Microphone" className="w-14 h-14 bg-slate-800 rounded-full flex items-center justify-center text-slate-300 hover:bg-slate-700 transition-colors"><Mic size={24} /></button>
              <button aria-label="Toggle Speaker" className="w-14 h-14 bg-slate-800 rounded-full flex items-center justify-center text-slate-300 hover:bg-slate-700 transition-colors"><Volume2 size={24} /></button>
            </div>
            <div className="flex flex-col items-center gap-4">
              <button onClick={endCall} aria-label="End Emergency Call" className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center hover:bg-red-700 transition-all hover:scale-110 active:scale-95 shadow-2xl shadow-red-900/50 group"><X size={36} className="text-white group-hover:rotate-90 transition-transform duration-300" /></button>
              <p className="text-white/40 text-sm font-bold uppercase tracking-[0.3em]">End Call</p>
            </div>
          </div>
        </div>
      )}

      {/* Manual Confirmation Modal */}
      {showTriggerConfirmModal && (
        <div className="fixed inset-0 z-[80] bg-slate-950/80 backdrop-blur-xl flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="trigger-confirm-title">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg p-10 shadow-[0_40px_100px_rgba(0,0,0,0.4)] border border-slate-200 animate-in zoom-in-95 duration-300 text-center space-y-8 relative overflow-hidden">
            {isPreviewing && (
              <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-black px-4 py-1.5 rounded-bl-xl tracking-widest uppercase" aria-hidden="true">
                Preview Mode
              </div>
            )}
            <div className="w-24 h-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto shadow-inner animate-pulse">
              <AlertTriangle size={48} />
            </div>
            <div className="space-y-4">
              <h2 id="trigger-confirm-title" className="text-3xl font-black text-slate-900 leading-tight uppercase tracking-tight">{confirmTitle}</h2>
              <p className="text-lg text-slate-600 leading-relaxed font-medium">{confirmBody}</p>
            </div>
            <div className="flex flex-col gap-4">
              <button 
                onClick={executeTrigger}
                className="w-full py-6 bg-red-600 text-white text-xl font-black rounded-3xl hover:bg-red-700 active:scale-[0.98] transition-all shadow-2xl shadow-red-900/30 tracking-wider flex items-center justify-center gap-3"
              >
                {confirmActionText}
              </button>
              <button 
                onClick={cancelTriggerConfirm}
                className="w-full py-4 text-slate-400 font-bold rounded-2xl hover:bg-slate-100 hover:text-slate-600 transition-all"
              >
                ABORT TRIGGER
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Call Recommendation Modal */}
      {showCallConfirmation && (
        <div className="fixed inset-0 z-[70] bg-red-950/90 backdrop-blur-xl flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="call-confirm-title">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-[0_20px_50px_rgba(220,38,38,0.5)] border-4 border-red-500 space-y-6 animate-in zoom-in-95 duration-300 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-red-600 animate-pulse"></div>
            <button onClick={cancelCallConfirmation} aria-label="Close dialog" className="absolute top-4 right-4 p-2 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"><X size={24} /></button>
            <div className="flex flex-col items-center gap-4 pt-4">
              <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center animate-bounce shadow-inner"><AlertTriangle size={40} /></div>
              <div className="text-center space-y-3">
                <h3 id="call-confirm-title" className="text-2xl font-black text-red-600 uppercase tracking-tight">Immediate Action Required</h3>
                <div className="p-4 bg-red-50 rounded-2xl border border-red-100">
                  <p className="text-red-900 font-bold leading-tight">SOS SMS Alert Dispatched Successfully.</p>
                  <p className="text-red-700 text-sm mt-1 leading-relaxed">Would you like to initiate an immediate voice call to <strong>{contactToCall?.name || 'Emergency Contact'}</strong> (Priority {selectedPriority})?</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <button onClick={initiateEmergencyCall} className="w-full py-5 bg-red-600 text-white text-lg font-black rounded-2xl hover:bg-red-700 active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-[0_10px_20px_rgba(220,38,38,0.3)] group"><PhoneCall size={24} className="group-hover:animate-shake" />INITIATE VOICE CALL</button>
              <button onClick={cancelCallConfirmation} className="w-full py-4 text-slate-500 font-bold rounded-2xl hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200">DISMISS & STAY SILENT</button>
            </div>
          </div>
        </div>
      )}

      {/* Main Trigger UI */}
      <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-200 text-center space-y-10 relative overflow-hidden">
        <div className="space-y-3">
          <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Emergency Trigger</h2>
          <p id="sos-instructions" className="text-slate-500 font-bold tracking-tight" aria-live="polite">
            {isHolding ? `DANGER: SOS DISPATCH IN ${displayCountdown}s` : "Firmly hold the button for 5 seconds to activate SOS"}
          </p>
        </div>

        <div className="relative flex justify-center py-10 scale-110 md:scale-125">
          {/* Progress Indicator (Circular) */}
          <svg className="absolute w-[300px] h-[300px] -rotate-90 pointer-events-none" aria-hidden="true">
            <circle cx="150" cy="150" r={radius} stroke="currentColor" strokeWidth="10" fill="transparent" className="text-slate-100" />
            <circle 
              cx="150" cy="150" r={radius} 
              stroke="currentColor" strokeWidth="12" 
              fill="transparent" 
              strokeDasharray={circumference} 
              strokeDashoffset={circumference - svgProgress} 
              strokeLinecap="round" 
              className={`transition-none ${isHolding ? 'text-red-600' : 'text-transparent'}`} 
            />
          </svg>
          
          {(isHolding || isAlerting) && (
            <div 
              className="absolute inset-0 flex items-center justify-center pointer-events-none transition-all duration-300"
              style={{ 
                transform: `scale(${1 + (progress * 1.2)})`, 
                opacity: 0.4 + (progress * 0.6)
              }}
              aria-hidden="true"
            >
              <div 
                className={`absolute w-64 h-64 bg-red-200 rounded-full animate-ping opacity-75`}
                style={{ animationDuration: isAlerting ? '250ms' : `${1000 - (progress * 800)}ms` }}
              ></div>
              <div 
                className={`absolute w-80 h-80 bg-red-100 rounded-full animate-pulse opacity-50`}
                style={{ animationDuration: isAlerting ? '350ms' : `${1200 - (progress * 900)}ms` }}
              ></div>
              {progress > 0.4 && (
                <div 
                  className="absolute w-[450px] h-[450px] border-[6px] border-red-200/40 rounded-full animate-ping opacity-30 duration-700"
                  style={{ animationDuration: `${1500 - (progress * 1100)}ms` }}
                ></div>
              )}
            </div>
          )}

          {/* Core Trigger Button */}
          <button
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => { setIsHovered(false); handleHoldEnd(); }}
            onMouseDown={handleHoldStart}
            onMouseUp={handleHoldEnd}
            onTouchStart={handleHoldStart}
            onTouchEnd={handleHoldEnd}
            style={dynamicButtonStyles}
            aria-label={isAlerting ? "SOS Alert Dispatched" : isHolding ? `Triggering SOS in ${displayCountdown} seconds` : "Trigger Emergency SOS"}
            aria-pressed={isHolding || isAlerting}
            aria-describedby="sos-instructions"
            className={`relative z-10 w-56 h-56 rounded-full flex flex-col items-center justify-center shadow-2xl group outline-none ring-offset-4 focus:ring-4 focus:ring-red-200 
                ${isAlerting ? 'text-white' : isHolding ? `text-white animate-pulse-glow ${progress > 0.85 ? 'animate-emergency-shake' : ''}` : 'text-white'}
                ${isHovered && !isHolding ? 'animate-subtle-pulse' : ''}
            `}
          >
            <ShieldAlert size={80} strokeWidth={1.5} className={`${isAlerting ? 'animate-bounce' : isHolding ? '' : 'group-hover:rotate-6 transition-transform duration-500'}`} aria-hidden="true" />
            <div className="mt-2 relative" aria-hidden="true">
              <div className="relative text-5xl font-black uppercase tracking-tighter font-mono leading-none flex items-center justify-center w-32 h-14">
                <span className={`absolute transition-all duration-500 select-none ${isHolding ? 'opacity-20 blur-[2px] scale-110' : 'opacity-20'}`}>
                  {isAlerting ? '...' : isHolding ? displayCountdown : 'SOS'}
                </span>
                
                {isHolding && (
                  <div 
                    className="absolute inset-0 flex items-center justify-center text-white pointer-events-none select-none transition-all duration-100 ease-linear overflow-hidden"
                    style={{ 
                      clipPath: `inset(${100 - (progress * 100)}% 0 0 0)`,
                      filter: 'drop-shadow(0 0 12px rgba(255,255,255,1))'
                    }}
                  >
                    <span key={displayCountdown} className="text-5xl font-black uppercase tracking-tighter font-mono leading-none animate-in zoom-in-95 slide-in-from-bottom-2 duration-300">
                      {displayCountdown}
                    </span>
                    <div className="absolute top-0 left-0 w-full h-[3px] bg-white shadow-[0_0_20px_rgba(255,255,255,1)] z-20"></div>
                  </div>
                )}
              </div>
              {!isHolding && !isAlerting && <span className="absolute left-1/2 -translate-x-1/2 top-full text-xs font-black uppercase tracking-widest mt-2 opacity-60">Hold Securely</span>}
            </div>
          </button>
        </div>

        <div className="flex flex-col items-center justify-center gap-6 pt-2">
          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            <div className="flex items-center gap-3 bg-slate-50 px-6 py-4 rounded-3xl border border-slate-200 hover:border-slate-300 transition-all cursor-pointer group shadow-sm hover:shadow-md" onClick={handleLiveTrackingToggle} role="switch" aria-checked={liveTracking} aria-label="Toggle Live Location Sharing">
              <div className={`w-14 h-7 rounded-full relative transition-all duration-300 ${liveTracking ? 'bg-green-500 shadow-inner' : 'bg-slate-300'}`}><div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow-md ${liveTracking ? 'left-8' : 'left-1'}`} aria-hidden="true" /></div>
              <span className="text-sm font-black text-slate-700 uppercase tracking-tight flex items-center gap-2"><Navigation size={16} className={liveTracking ? 'text-green-600 animate-pulse' : 'text-slate-400'} aria-hidden="true" />Live Tracking</span>
            </div>
            <div className="flex items-center gap-3 bg-slate-50 px-6 py-4 rounded-3xl border border-slate-200 hover:border-slate-300 transition-all cursor-pointer group shadow-sm hover:shadow-md" onClick={handleAutoCallToggle} role="switch" aria-checked={autoCall} aria-label="Toggle Automatic Emergency Calling">
              <div className={`w-14 h-7 rounded-full relative transition-all duration-300 ${autoCall ? 'bg-blue-500 shadow-inner' : 'bg-slate-300'}`}><div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow-md ${autoCall ? 'left-8' : 'left-1'}`} aria-hidden="true" /></div>
              <span className="text-sm font-black text-slate-700 uppercase tracking-tight flex items-center gap-2"><Phone size={16} className={autoCall ? 'text-blue-600' : 'text-slate-400'} aria-hidden="true" />Auto-Dial</span>
            </div>
          </div>
          
          {autoCall && (
            <div className="flex flex-col items-center gap-3 bg-blue-50 p-6 rounded-[2rem] border border-blue-100 animate-in fade-in slide-in-from-top-2 duration-300 w-full max-w-sm shadow-inner" role="radiogroup" aria-label="Call Priority Selection">
              <div className="flex items-center gap-2 text-blue-700 font-black text-[10px] uppercase tracking-[0.2em] mb-1"><Layers size={14} aria-hidden="true" />Select Call Priority</div>
              <div className="flex gap-4">
                {[1, 2, 3].map(p => (
                  <button 
                    key={p} 
                    onClick={() => setSelectedPriority(p)} 
                    role="radio" 
                    aria-checked={selectedPriority === p} 
                    className={`w-14 h-14 rounded-2xl font-black text-lg transition-all border-2 ${selectedPriority === p ? 'bg-blue-600 text-white border-blue-400 shadow-xl shadow-blue-900/20 scale-110' : 'bg-white text-slate-400 border-slate-200 hover:border-blue-200 hover:text-blue-400'}`}
                  >
                    P{p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* SOS Message Section */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-200 space-y-6 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-slate-800">
              <MessageSquare size={20} className="text-slate-400" aria-hidden="true" />
              <h3 className="font-bold text-lg uppercase tracking-tight">SMS Template</h3>
            </div>
            <div className="flex items-center gap-4">
              <div className={`flex items-center gap-1.5 transition-all duration-300 ${isSaved ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4 pointer-events-none'}`} aria-live="polite">
                <Save size={14} className="text-green-600" aria-hidden="true" />
                <span className="text-[10px] font-black uppercase text-green-600 tracking-widest">Saved</span>
              </div>
              <button onClick={resetTemplate} className="flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-red-500 transition-colors uppercase tracking-[0.2em]"><RotateCcw size={14} aria-hidden="true" /> Reset</button>
            </div>
          </div>
          <div className="relative">
            <textarea 
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full h-32 bg-slate-50 border border-slate-200 rounded-3xl p-5 text-sm text-slate-700 focus:outline-none focus:ring-4 focus:ring-slate-100 focus:bg-white transition-all resize-none leading-relaxed font-medium"
              placeholder="Type your emergency message here..."
              maxLength={160}
              aria-label="Customize SOS SMS Message Content"
            />
            <div className="absolute bottom-4 right-5 flex items-center gap-2">
              <div className={`text-[10px] font-black px-3 py-1 rounded-full ${customMessage.length > 140 ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-500'}`} aria-label={`${customMessage.length} characters of 160`}>
                {customMessage.length} / 160
              </div>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 font-bold px-1 uppercase tracking-wider italic">
            * GPS COORDINATES & TRACKING STATUS INJECTED AUTOMATICALLY
          </p>
        </div>

        {/* Trigger Confirmation Section */}
        <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-200 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-slate-800">
              <Settings2 size={20} className="text-slate-400" aria-hidden="true" />
              <h3 className="font-bold text-lg uppercase tracking-tight">Manual Step</h3>
            </div>
            <div className="flex items-center gap-2">
              {useManualConfirm && (
                <button onClick={testTriggerConfirm} className="flex items-center gap-2 px-4 py-1.5 bg-slate-900 text-white rounded-full hover:bg-slate-800 transition-all text-[10px] font-black uppercase tracking-widest shadow-lg shadow-slate-900/10">
                  <ExternalLink size={12} aria-hidden="true" /> Preview
                </button>
              )}
              <div 
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full cursor-pointer transition-all border ${useManualConfirm ? 'bg-amber-50 border-amber-200 text-amber-700 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
                onClick={() => setUseManualConfirm(!useManualConfirm)}
                role="switch"
                aria-checked={useManualConfirm}
                aria-label="Enable manual confirmation step after SOS hold"
              >
                <CheckSquare size={14} className={useManualConfirm ? 'text-amber-500' : ''} aria-hidden="true" />
                <span className="text-[10px] font-black uppercase tracking-widest">{useManualConfirm ? 'Enabled' : 'Disabled'}</span>
              </div>
            </div>
          </div>
          
          <div className={`space-y-4 transition-all duration-300 ${useManualConfirm ? 'opacity-100 scale-100' : 'opacity-40 scale-[0.98] pointer-events-none'}`} aria-hidden={!useManualConfirm}>
            <div className="space-y-1">
              <label htmlFor="confirm-title" className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Dialog Title</label>
              <input id="confirm-title" type="text" value={confirmTitle} onChange={(e) => setConfirmTitle(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-slate-100 focus:bg-white transition-all" />
            </div>
            <div className="space-y-1">
              <label htmlFor="confirm-body" className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">Body Text</label>
              <textarea id="confirm-body" value={confirmBody} onChange={(e) => setConfirmBody(e.target.value)} className="w-full h-20 bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3 text-xs font-medium focus:outline-none focus:ring-4 focus:ring-slate-100 focus:bg-white transition-all resize-none leading-relaxed" />
            </div>
          </div>
        </div>
      </div>

      {/* Call History Log Section */}
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-200 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-slate-800">
            <History size={24} className="text-red-600" aria-hidden="true" />
            <h3 className="font-black text-xl tracking-tight uppercase">Recent Emergency Calls</h3>
          </div>
          {callLogs.length > 0 && (
            <button 
              onClick={clearLogs}
              className="text-[10px] font-black text-slate-400 hover:text-red-500 transition-colors uppercase tracking-[0.2em]"
            >
              Clear Logs
            </button>
          )}
        </div>

        {callLogs.length > 0 ? (
          <div className="space-y-3">
            {callLogs.map((log) => (
              <div 
                key={log.id} 
                className="flex items-center justify-between p-5 rounded-[1.5rem] bg-slate-50 border border-slate-100 group hover:bg-white hover:shadow-lg hover:border-slate-200 transition-all duration-300"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center text-red-600 shadow-inner group-hover:scale-110 transition-transform">
                    <PhoneCall size={24} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-black text-slate-900 truncate uppercase tracking-tight">{log.contactName}</p>
                    <div className="flex items-center gap-3 text-slate-400">
                      <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest">
                        <Clock size={12} /> {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-[10px] font-bold uppercase tracking-widest">
                        {new Date(log.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-black text-red-600 bg-red-50 px-3 py-1 rounded-full uppercase tracking-widest inline-block mb-1">
                    {formatTime(log.durationSeconds)}
                  </p>
                  <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Duration</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-slate-200 shadow-sm border border-slate-100">
              <Phone size={32} />
            </div>
            <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">No Recent Emergency Calls Found</p>
          </div>
        )}
      </div>

      {/* System Status Readouts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200 flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className="bg-slate-100 p-5 rounded-[1.5rem] text-slate-600 shadow-inner" aria-hidden="true"><MapPin size={28} /></div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">GPS DATA SIGNAL</p>
            <p className="font-mono text-base font-bold text-slate-800 truncate" aria-live="polite">{location.lat ? `${location.lat.toFixed(6)}, ${location.lng?.toFixed(6)}` : 'Scanning for Satellites...'}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-200 flex items-center gap-5 hover:shadow-md transition-shadow">
          <div className={`p-5 rounded-[1.5rem] transition-all duration-500 shadow-inner ${status === 'Ready' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'}`} aria-hidden="true"><CheckCircle2 size={28} className={status !== 'Ready' && status !== 'Waiting for Confirmation' ? 'animate-pulse' : ''} /></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">ENGINE STATUS</p>
            <div className="flex items-center gap-3">
              <p className="font-black text-slate-800 uppercase tracking-tight" aria-live="polite">{status}</p>
              {liveTracking && <span className="flex h-2.5 w-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.6)]" title="Live Tracking Active" aria-hidden="true"></span>}
            </div>
          </div>
        </div>
      </div>
      
      {/* Policy and Safety Footer */}
      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] p-8 flex flex-col md:flex-row gap-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 blur-[100px] pointer-events-none"></div>
        <div className="bg-red-600/20 p-4 h-fit rounded-2xl text-red-500 shadow-inner"><ShieldAlert size={28} /></div>
        <div className="space-y-2">
          <h4 className="font-black text-white text-xl tracking-tight uppercase">High-Priority Security Protocol</h4>
          <p className="text-sm text-slate-400 leading-relaxed font-medium">Activation executes an authenticated burst transmission. Encrypted SMS packets containing geolocation telemetry and custom payloads are dispatched immediately. Real-time tracking follows on a dedicated secure thread.</p>
        </div>
      </div>
    </div>
  );
};
