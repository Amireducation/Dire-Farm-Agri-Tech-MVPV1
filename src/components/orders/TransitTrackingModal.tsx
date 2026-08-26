import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { TransitManifest, TransitLog } from '../../types';
import {
  Truck,
  MapPin,
  Clock,
  ShieldCheck,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Thermometer,
  FileCheck2,
  User,
  Plus,
} from 'lucide-react';

interface TransitTrackingModalProps {
  manifest: TransitManifest;
  orderNumber: string;
  isOpen: boolean;
  onClose: () => void;
  onAddCheckpointLog?: (log: Omit<TransitLog, 'id' | 'timestamp'>) => void;
}

export const TransitTrackingModal: React.FC<TransitTrackingModalProps> = ({
  manifest,
  orderNumber,
  isOpen,
  onClose,
  onAddCheckpointLog,
}) => {
  const { currentRole, currentUser, language } = useApp();

  const [isAddingLog, setIsAddingLog] = useState(false);
  const [newLocation, setNewLocation] = useState('');
  const [newStatus, setNewStatus] = useState<TransitLog['status']>('cleared');
  const [newRemarks, setNewRemarks] = useState('');
  const [newTemperature, setNewTemperature] = useState<number>(38.5);

  if (!isOpen) return null;

  const handleAddLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocation || !onAddCheckpointLog) return;

    onAddCheckpointLog({
      location: newLocation,
      officerName: currentUser.fullName,
      status: newStatus,
      remarks: newRemarks || 'Passed MoA checkpoint visual and electronic ear tag scan.',
      temperatureC: newTemperature,
    });

    setNewLocation('');
    setNewRemarks('');
    setIsAddingLog(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-stone-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-950 via-stone-900 to-stone-950 p-6 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                  MoA Digital Transit Corridor
                </span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  ACTIVE GPS ROUTE
                </span>
              </div>
              <h3 className="text-lg font-black font-display flex items-center gap-2">
                <span>Pass: {manifest.transitPermitNumber}</span>
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Manifest Quick Details */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
              <span className="text-[10px] font-bold text-stone-400 uppercase block">Vehicle Plate</span>
              <p className="font-mono font-black text-stone-900 mt-0.5">{manifest.truckPlateNumber}</p>
            </div>
            <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
              <span className="text-[10px] font-bold text-stone-400 uppercase block">Driver</span>
              <p className="font-bold text-stone-900 mt-0.5">{manifest.driverName}</p>
              <span className="text-[10px] text-stone-500">{manifest.driverPhone}</span>
            </div>
            <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
              <span className="text-[10px] font-bold text-stone-400 uppercase block">Origin</span>
              <p className="font-bold text-stone-900 mt-0.5">{manifest.originLairage}</p>
            </div>
            <div className="p-3 bg-stone-50 rounded-2xl border border-stone-200">
              <span className="text-[10px] font-bold text-stone-400 uppercase block">Destination</span>
              <p className="font-bold text-stone-900 mt-0.5">{manifest.destination}</p>
            </div>
          </div>

          {/* QR Code Corridor Verification Badge */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 to-stone-50 border border-purple-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white rounded-xl shadow-xs border border-purple-200">
                <QrCode className="w-12 h-12 text-purple-900" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800">
                  Checkpoint Digital Scan Verification
                </span>
                <p className="text-xs font-bold text-stone-900 mt-0.5">
                  MoA Quarantine Proclamation 1321 QR Hash
                </p>
                <p className="font-mono text-[10px] text-purple-700 break-all">
                  {manifest.qrVerificationCode}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="px-3 py-1 rounded-xl text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300 inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" /> Health Cleared
              </span>
            </div>
          </div>

          {/* Checkpoint Timeline */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-purple-700" />
                <span>Regional MoA Transit Checkpoints Log</span>
              </h4>

              {(currentRole === 'admin' || currentRole === 'farmer' || currentRole === 'seller') && onAddCheckpointLog && (
                <button
                  onClick={() => setIsAddingLog(!isAddingLog)}
                  className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 cursor-pointer bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{isAddingLog ? 'Cancel Log' : 'Add Checkpoint Scan'}</span>
                </button>
              )}
            </div>

            {/* Checkpoint Add Form */}
            {isAddingLog && (
              <form onSubmit={handleAddLogSubmit} className="p-4 bg-purple-50/70 rounded-2xl border border-purple-200 space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Checkpoint Location</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mojo MoA Quarantine Station"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      className="w-full p-2 rounded-xl bg-white border border-stone-300 text-stone-900 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Checkpoint Status</label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as any)}
                      className="w-full p-2 rounded-xl bg-white border border-stone-300 text-stone-900 font-bold"
                    >
                      <option value="cleared">Cleared & Inspected</option>
                      <option value="inspected">Inspected (Minor delay)</option>
                      <option value="delayed">Delayed / Rest Stop</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Remarks & Health Notes</label>
                    <input
                      type="text"
                      placeholder="e.g. Watered, ear tag scanned, normal vitals"
                      value={newRemarks}
                      onChange={(e) => setNewRemarks(e.target.value)}
                      className="w-full p-2 rounded-xl bg-white border border-stone-300 text-stone-900"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Livestock Body Temp (°C)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newTemperature}
                      onChange={(e) => setNewTemperature(Number(e.target.value))}
                      className="w-full p-2 rounded-xl bg-white border border-stone-300 text-stone-900 font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsAddingLog(false)}
                    className="px-3 py-1.5 rounded-xl border border-stone-300 text-stone-700 font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-purple-700 text-white font-bold hover:bg-purple-600"
                  >
                    Save Checkpoint Record
                  </button>
                </div>
              </form>
            )}

            {/* Checkpoint entries */}
            <div className="space-y-3 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-stone-200">
              {manifest.checkpoints.map((cp, idx) => (
                <div key={cp.id || idx} className="relative flex items-start gap-3 pl-1 text-xs">
                  <div className="w-6 h-6 rounded-full bg-purple-700 text-white flex items-center justify-center shrink-0 z-10 shadow-xs">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>

                  <div className="flex-1 p-3.5 bg-stone-50 rounded-2xl border border-stone-200/80 space-y-1">
                    <div className="flex items-center justify-between">
                      <strong className="text-stone-900 text-sm">{cp.location}</strong>
                      <span className="font-mono text-[10px] text-stone-400">
                        {new Date(cp.timestamp).toLocaleString()}
                      </span>
                    </div>

                    <p className="text-stone-600 text-[11px]">{cp.remarks}</p>

                    <div className="flex items-center gap-4 pt-1 text-[10px] text-stone-500 font-medium">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3 text-stone-400" /> Insp: {cp.officerName}
                      </span>
                      {cp.temperatureC && (
                        <span className="flex items-center gap-1 font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200">
                          <Thermometer className="w-3 h-3" /> {cp.temperatureC}°C Vitals
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md font-bold uppercase text-[9px] bg-purple-100 text-purple-900">
                        {cp.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-stone-200 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-stone-900 text-white font-bold text-xs hover:bg-stone-800"
          >
            Close Transit Pass
          </button>
        </div>

      </div>
    </div>
  );
};
