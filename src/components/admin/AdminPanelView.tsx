import React, { useState } from 'react';
import { User, Announcement, Meeting, Sermon, ChurchEvent, PrayerRequest, AppNotification } from '../../types';
import { Shield, Users, Bell, Calendar, Video, FileText, CheckCircle2, RefreshCw, Trash2, HeartHandshake, Mic, Clock, UserCheck, ShieldCheck, MessageSquare, Send, AlertCircle, Heart } from 'lucide-react';
import { StorageService } from '../../services/storage';
import { PastorVoiceReplyRecorder } from './PastorVoiceReplyRecorder';

interface AdminPanelViewProps {
  currentUser: User;
  users: User[];
  announcements: Announcement[];
  meetings: Meeting[];
  sermons: Sermon[];
  events: ChurchEvent[];
  prayerRequests: PrayerRequest[];
  notifications: AppNotification[];
  onRefresh: () => void;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  currentUser,
  users,
  announcements,
  meetings,
  sermons,
  events,
  prayerRequests,
  notifications,
  onRefresh,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [pinStatus, setPinStatus] = useState('');
  const [isUpdatingPin, setIsUpdatingPin] = useState(false);
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});
  const [savingReplyId, setSavingReplyId] = useState<string | null>(null);
  const [saveSuccessMap, setSaveSuccessMap] = useState<Record<string, boolean>>({});
  const [saveErrorMap, setSaveErrorMap] = useState<Record<string, string | null>>({});

  const handleUpdatePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) return;
    setIsUpdatingPin(true);
    setPinStatus('');
    try {
      await StorageService.updateMeetingPin(pinInput.trim(), currentUser.name);
      setPinStatus('Meeting PIN updated successfully!');
      setPinInput('');
      onRefresh();
    } catch {
      setPinStatus('Failed to update PIN');
    } finally {
      setIsUpdatingPin(false);
    }
  };

  const handleStatusChange = async (requestId: string, newStatus: PrayerRequest['status']) => {
    setStatusUpdatingId(requestId);
    try {
      await StorageService.updatePrayerStatus(requestId, newStatus);
      onRefresh();
    } catch (err) {
      console.error('Failed to update prayer status:', err);
    } finally {
      setStatusUpdatingId(null);
    }
  };

  const handleSaveReply = async (req: PrayerRequest) => {
    const textToSave =
      replyTextMap[req.id] !== undefined
        ? replyTextMap[req.id]
        : req.pastorNote || req.pastorReply || '';

    setSavingReplyId(req.id);
    setSaveErrorMap((prev) => ({ ...prev, [req.id]: null }));
    setSaveSuccessMap((prev) => ({ ...prev, [req.id]: false }));

    try {
      await StorageService.updatePrayerStatus(req.id, 'Answered', textToSave, currentUser.name);
      setSaveSuccessMap((prev) => ({ ...prev, [req.id]: true }));
      setTimeout(() => {
        setSaveSuccessMap((prev) => ({ ...prev, [req.id]: false }));
      }, 4000);
      onRefresh();
    } catch (err: any) {
      console.error('[AdminPanelView] Failed to save pastor reply in Firestore:', err);
      setSaveErrorMap((prev) => ({
        ...prev,
        [req.id]: 'Unable to send reply. Please try again.',
      }));
    } finally {
      setSavingReplyId(null);
    }
  };

  const handleDeleteReply = async (requestId: string) => {
    setSavingReplyId(requestId);
    setSaveErrorMap((prev) => ({ ...prev, [requestId]: null }));
    try {
      await StorageService.deletePastorReply(requestId);
      setReplyTextMap((prev) => ({ ...prev, [requestId]: '' }));
      setFeedbackMsg({ type: 'success', text: 'Pastor reply deleted successfully.' });
      setTimeout(() => setFeedbackMsg(null), 3000);
      onRefresh();
    } catch (err: any) {
      console.error('[AdminPanelView] Failed to delete pastor reply:', err);
      setSaveErrorMap((prev) => ({
        ...prev,
        [requestId]: 'Unable to delete reply. Please try again.',
      }));
    } finally {
      setSavingReplyId(null);
    }
  };

  const handleConfirmDelete = async (requestId: string) => {
    if (!requestId) return;
    setDeletingId(requestId);
    setFeedbackMsg(null);
    try {
      await StorageService.deletePrayerRequest(requestId);
      setFeedbackMsg({ type: 'success', text: 'Prayer request deleted successfully.' });
      setDeleteConfirmId(null);
      onRefresh();
      setTimeout(() => setFeedbackMsg(null), 4000);
    } catch (err: any) {
      console.error('[AdminPanelView] Failed to delete prayer request:', err);
      setFeedbackMsg({
        type: 'error',
        text: 'Unable to delete prayer request. Please try again.',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="p-4 space-y-6 animate-fade-in max-w-2xl mx-auto text-slate-100 pb-24">
      {feedbackMsg && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2 shadow-xl animate-fade-in ${
            feedbackMsg.type === 'success'
              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-500/20 border-rose-500/40 text-rose-300'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl text-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-400">
                <Trash2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Delete this prayer request?</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  Are you sure? This will permanently remove the prayer request and associated voice recordings.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                disabled={!!deletingId}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleConfirmDelete(deleteConfirmId)}
                disabled={!!deletingId}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-colors shadow-lg shadow-rose-950/40 disabled:opacity-50 flex items-center gap-1.5"
              >
                {deletingId ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Shield className="w-6 h-6 text-amber-400" />
          <div>
            <h2 className="text-lg font-black text-white">Admin Dashboard</h2>
            <p className="text-xs text-slate-400">Full administrative control & pastoral oversight</p>
          </div>
        </div>
        <button
          onClick={onRefresh}
          className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-colors"
          title="Refresh Data"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-center">
          <Users className="w-4 h-4 text-blue-400 mx-auto mb-1" />
          <div className="text-lg font-black text-white">{users.length}</div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">Members</div>
        </div>
        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-center">
          <Calendar className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
          <div className="text-lg font-black text-white">{events.length}</div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">Events</div>
        </div>
        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-center">
          <Video className="w-4 h-4 text-amber-400 mx-auto mb-1" />
          <div className="text-lg font-black text-white">{sermons.length}</div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">Sermons</div>
        </div>
        <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 text-center">
          <FileText className="w-4 h-4 text-rose-400 mx-auto mb-1" />
          <div className="text-lg font-black text-white">{prayerRequests.length}</div>
          <div className="text-[10px] text-slate-400 font-bold uppercase">Prayers</div>
        </div>
      </div>

      {/* Meeting Access Control */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
        <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
          <Shield className="w-4 h-4 text-amber-400" />
          Fellowship Meeting Security PIN
        </h3>
        <p className="text-xs text-slate-400">Update the access PIN for the permanent online fellowship room.</p>

        <form onSubmit={handleUpdatePin} className="flex gap-2">
          <input
            type="text"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Enter new 4+ digit PIN"
            className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            disabled={isUpdatingPin || !pinInput.trim()}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-black text-xs transition-colors"
          >
            {isUpdatingPin ? 'Saving...' : 'Update PIN'}
          </button>
        </form>
        {pinStatus && (
          <p className="text-xs font-bold text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> {pinStatus}
          </p>
        )}
      </div>

      {/* Admin Member Prayer Requests Management */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-rose-400" />
            <div>
              <h3 className="text-sm font-black text-white">Member Prayer Requests (Admin View)</h3>
              <p className="text-xs text-slate-400">Full member names and details visible to administrators</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 font-bold text-xs border border-rose-500/30">
            {prayerRequests.length} Total
          </span>
        </div>

        {prayerRequests.length === 0 ? (
          <div className="p-6 text-center text-slate-500 text-xs">
            No member prayer requests logged yet.
          </div>
        ) : (
          <div className="space-y-3.5">
            {prayerRequests.map((req) => {
              const currentReplyText = replyTextMap[req.id] !== undefined ? replyTextMap[req.id] : (req.pastorNote || '');

              return (
                <div
                  key={req.id}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800/90 hover:border-slate-700 transition-all space-y-3"
                >
                  {/* Header: Member info & Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900 pb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-sm text-amber-300 flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                        {req.userName || req.memberName || 'Church Member'}
                      </span>

                      <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold uppercase tracking-wider border border-slate-700">
                        {req.category || 'General'}
                      </span>

                      <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-300 text-[10px] font-bold border border-rose-500/30 flex items-center gap-1">
                        <Heart className="w-3 h-3 text-rose-400 fill-rose-400/40" />
                        {req.prayCount || 0} Prayed
                      </span>
                    </div>

                    <span className="text-[10px] text-slate-400 flex items-center gap-1 shrink-0 font-medium">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {new Date(req.createdAt || req.date).toLocaleString()}
                    </span>
                  </div>

                  {/* Prayer Title & Text */}
                  <div className="space-y-1">
                    <h4 className="font-bold text-xs text-white leading-snug">{req.title}</h4>
                    {(req.description || req.prayerText) && (
                      <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/80 p-2.5 rounded-lg border border-slate-800/80 whitespace-pre-wrap">
                        {req.description || req.prayerText}
                      </p>
                    )}
                  </div>

                  {/* Voice recording if attached */}
                  {(req.voiceUrl || req.audioUrl) && (
                    <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-amber-300">
                        <span className="flex items-center gap-1">
                          <Mic className="w-3.5 h-3.5" /> Member Voice Prayer
                        </span>
                        <span>{req.voiceDuration || ''}</span>
                      </div>
                      <audio controls src={req.voiceUrl || req.audioUrl} className="w-full h-8 rounded mt-1" preload="none" />
                    </div>
                  )}

                  {/* Existing Pastor/Admin Written Reply if present */}
                  {(req.pastorNote || req.pastorReply) && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs space-y-1.5">
                      <div className="flex items-center justify-between text-emerald-300 font-bold">
                        <span className="flex items-center gap-1.5 text-emerald-300">
                          <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Pastor/Admin Reply:</span>
                        </span>
                        <div className="flex items-center gap-2">
                          {req.pastorReplyAt && (
                            <span className="text-[10px] text-emerald-400/80 font-normal">
                              {new Date(req.pastorReplyAt).toLocaleString()}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteReply(req.id)}
                            disabled={savingReplyId === req.id}
                            className="px-2 py-0.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-[10px] font-bold transition-colors disabled:opacity-50"
                          >
                            Delete Reply
                          </button>
                        </div>
                      </div>
                      <p className="text-emerald-100 text-xs leading-relaxed whitespace-pre-wrap">{req.pastorNote || req.pastorReply}</p>
                      {req.pastorReplyBy && (
                        <p className="text-[10px] text-emerald-400/70 text-right italic font-semibold">
                          — {req.pastorReplyBy}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Pastor / Admin Answer / Reply Input Box */}
                  <div className="p-3 rounded-xl bg-slate-900/90 border border-emerald-500/30 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5 text-emerald-400" /> Write Pastor/Admin Reply
                      </span>
                      {saveSuccessMap[req.id] ? (
                        <span className="text-[10px] text-emerald-300 font-bold flex items-center gap-1 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/40">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Reply Sent Successfully!
                        </span>
                      ) : (req.pastorNote || req.pastorReply) ? (
                        <span className="text-[10px] text-emerald-400/80 font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Answered
                        </span>
                      ) : null}
                    </div>

                    {saveErrorMap[req.id] && (
                      <div className="p-2 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-medium flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span>{saveErrorMap[req.id]}</span>
                      </div>
                    )}

                    <textarea
                      value={currentReplyText}
                      onChange={(e) => setReplyTextMap((prev) => ({ ...prev, [req.id]: e.target.value }))}
                      placeholder="Write Pastor/Admin Reply..."
                      rows={2}
                      className="w-full p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                    />

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-1">
                      <PastorVoiceReplyRecorder
                        requestId={req.id}
                        currentUser={currentUser}
                        onReplySaved={onRefresh}
                      />

                      <button
                        type="button"
                        onClick={() => handleSaveReply(req)}
                        disabled={savingReplyId === req.id}
                        className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-emerald-950/30 disabled:opacity-50 shrink-0"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{savingReplyId === req.id ? 'Sending...' : 'Send Reply'}</span>
                      </button>
                    </div>

                    {/* Existing Pastor Voice Reply if present */}
                    {(req.pastorVoiceReplyUrl || req.adminVoiceReply?.voiceUrl) && (
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1 mt-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-emerald-300">
                          <span className="flex items-center gap-1">
                            <Mic className="w-3.5 h-3.5 text-emerald-400" /> Saved Pastor Voice Reply
                          </span>
                          <span className="text-[10px] text-emerald-400/80">
                            {req.pastorVoiceReplyDuration || req.adminVoiceReply?.duration || ''}
                          </span>
                        </div>
                        <audio
                          controls
                          src={req.pastorVoiceReplyUrl || req.adminVoiceReply?.voiceUrl}
                          className="w-full h-8 rounded mt-1"
                          preload="none"
                        />
                      </div>
                    )}
                  </div>

                  {/* Admin Actions: Status & Delete */}
                  <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-900 gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-400">Status:</span>
                      <select
                        value={req.status || 'Pending'}
                        disabled={statusUpdatingId === req.id}
                        onChange={(e) => handleStatusChange(req.id, e.target.value as PrayerRequest['status'])}
                        className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-500 cursor-pointer"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Prayer">In Prayer</option>
                        <option value="Prayed For">Prayed For</option>
                        <option value="Answered">Answered</option>
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(req.id)}
                      disabled={deletingId === req.id}
                      className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold flex items-center gap-1 transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
