import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Ticket, 
  Send, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Database, 
  User, 
  Mail, 
  Clock,
  Tag,
  Search,
  MessageSquare,
  ChevronRight,
  Trophy,
  Activity
} from 'lucide-react';

interface TicketData {
  id: string;
  content: string;
  sender_email: string;
  timestamp: string;
  subject: string;
}

interface Observation {
  current_ticket: TicketData;
  history: any[];
  knowledge_base_snippet: string;
}

interface State {
  current_task_id: string;
  current_task_difficulty: string;
  session_id: string;
  total_reward: number;
  done: boolean;
}

export default function App() {
  const [observation, setObservation] = useState<Observation | null>(null);
  const [state, setState] = useState<State | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastReward, setLastReward] = useState<any>(null);
  const [actionData, setActionData] = useState<any>({
    category: 'billing',
    priority: 'medium',
    extracted_data: { order_id: '' },
    response_text: ''
  });

  const fetchState = async () => {
    try {
      const res = await fetch('/api/state');
      const data = await res.json();
      setState(data);
    } catch (err) {
      console.error("Failed to fetch state", err);
    }
  };

  const resetEnv = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reset', { method: 'POST' });
      const data = await res.json();
      setObservation(data.observation);
      setLastReward(null);
      await fetchState();
    } catch (err) {
      console.error("Failed to reset", err);
    } finally {
      setLoading(false);
    }
  };

  const stepEnv = async (actionType: string) => {
    setLoading(true);
    try {
      const res = await fetch('/api/step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action_type: actionType,
          ...actionData
        })
      });
      const data = await res.json();
      setObservation(data.observation);
      setLastReward(data.reward);
      await fetchState();
    } catch (err) {
      console.error("Failed to step", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    resetEnv();
  }, []);

  if (!observation || !state) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Database className="text-blue-600" />
              OpenEnv: Customer Support
            </h1>
            <p className="text-slate-500 mt-1">Real-world RL Environment Simulation</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-200 flex items-center gap-3">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Total Reward</span>
                <span className={`text-lg font-mono font-bold ${state.total_reward >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {state.total_reward.toFixed(2)}
                </span>
              </div>
              <Trophy className="text-amber-400 w-5 h-5" />
            </div>
            <button 
              onClick={resetEnv}
              className="bg-white p-2 rounded-xl shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors"
              title="Reset Environment"
            >
              <RefreshCw className={`w-5 h-5 text-slate-600 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Observation */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Ticket className="w-5 h-5 text-blue-500" />
                  <h2 className="font-semibold text-slate-800">Current Ticket</h2>
                </div>
                <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  state.current_task_difficulty === 'easy' ? 'bg-emerald-100 text-emerald-700' :
                  state.current_task_difficulty === 'medium' ? 'bg-amber-100 text-amber-700' :
                  'bg-rose-100 text-rose-700'
                }`}>
                  {state.current_task_difficulty}
                </span>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-4 mb-6 text-sm text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <User className="w-4 h-4" />
                    {observation.current_ticket.sender_email}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {new Date(observation.current_ticket.timestamp).toLocaleTimeString()}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">
                  {observation.current_ticket.subject}
                </h3>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-slate-700 leading-relaxed italic">
                  "{observation.current_ticket.content}"
                </div>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
                <Search className="w-5 h-5 text-indigo-500" />
                <h2 className="font-semibold text-slate-800">Knowledge Base Context</h2>
              </div>
              <div className="p-6">
                <p className="text-slate-600 text-sm leading-relaxed">
                  {observation.knowledge_base_snippet}
                </p>
              </div>
            </motion.div>

            {/* Action Panel */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-500" />
                <h2 className="font-semibold text-slate-800">Agent Actions</h2>
              </div>
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Categorize Action */}
                  <div className="space-y-3 p-4 rounded-xl border border-slate-100 bg-slate-50/30">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-400 uppercase tracking-wider">
                      <Tag className="w-4 h-4" />
                      Categorize
                    </div>
                    <select 
                      value={actionData.category}
                      onChange={(e) => setActionData({...actionData, category: e.target.value})}
                      className="w-full p-2 rounded-lg border border-slate-200 text-sm bg-white"
                    >
                      <option value="billing">Billing</option>
                      <option value="technical">Technical</option>
                      <option value="account">Account</option>
                      <option value="general">General</option>
                    </select>
                    <button 
                      onClick={() => stepEnv('categorize')}
                      disabled={loading || state.done}
                      className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
                    >
                      Submit Triage
                    </button>
                  </div>

                  {/* Extract Action */}
                  <div className="space-y-3 p-4 rounded-xl border border-slate-100 bg-slate-50/30">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-400 uppercase tracking-wider">
                      <Mail className="w-4 h-4" />
                      Extract Info
                    </div>
                    <input 
                      type="text"
                      placeholder="Order ID (e.g. ORD-9928)"
                      value={actionData.extracted_data.order_id}
                      onChange={(e) => setActionData({
                        ...actionData, 
                        extracted_data: { ...actionData.extracted_data, order_id: e.target.value }
                      })}
                      className="w-full p-2 rounded-lg border border-slate-200 text-sm bg-white"
                    />
                    <button 
                      onClick={() => stepEnv('extract_info')}
                      disabled={loading || state.done}
                      className="w-full py-2 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50"
                    >
                      Extract Data
                    </button>
                  </div>

                  {/* Respond Action */}
                  <div className="space-y-3 p-4 rounded-xl border border-slate-100 bg-slate-50/30">
                    <div className="flex items-center gap-2 text-sm font-bold text-slate-400 uppercase tracking-wider">
                      <MessageSquare className="w-4 h-4" />
                      Respond
                    </div>
                    <textarea 
                      placeholder="Write response..."
                      value={actionData.response_text}
                      onChange={(e) => setActionData({...actionData, response_text: e.target.value})}
                      className="w-full p-2 rounded-lg border border-slate-200 text-sm bg-white h-20 resize-none"
                    />
                    <button 
                      onClick={() => stepEnv('respond')}
                      disabled={loading || state.done}
                      className="w-full py-2 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50"
                    >
                      Send Response
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Feedback & Stats */}
          <div className="space-y-6">
            <AnimatePresence mode="wait">
              {lastReward && (
                <motion.div 
                  key={state.current_task_id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`p-6 rounded-2xl border shadow-sm ${
                    lastReward.value > 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-4">
                    {lastReward.value > 0 ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                    ) : (
                      <AlertCircle className="w-6 h-6 text-rose-500" />
                    )}
                    <h3 className={`font-bold ${lastReward.value > 0 ? 'text-emerald-900' : 'text-rose-900'}`}>
                      {lastReward.value > 0 ? 'Positive Feedback' : 'Negative Feedback'}
                    </h3>
                  </div>
                  <p className={`text-sm mb-4 ${lastReward.value > 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {lastReward.reasoning}
                  </p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <span>Overall Progress</span>
                      <span>{Math.round(lastReward.progress * 100)}%</span>
                    </div>
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${lastReward.progress * 100}%` }}
                        className="h-full bg-blue-500"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Activity className="w-4 h-4 text-slate-400" />
                Environment State
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-sm text-slate-500">Session ID</span>
                  <span className="text-xs font-mono text-slate-400">{state.session_id.slice(0, 8)}...</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-sm text-slate-500">Current Task</span>
                  <span className="text-sm font-semibold text-slate-700">{state.current_task_id}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-sm text-slate-500">Status</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${state.done ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                    {state.done ? 'COMPLETED' : 'ACTIVE'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 rounded-2xl shadow-xl p-6 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Database className="w-24 h-24" />
              </div>
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-400" />
                OpenEnv Specification
              </h3>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                This environment implements the standard OpenEnv interface with typed models, 
                step/reset/state endpoints, and programmatic graders.
              </p>
              <div className="space-y-2">
                {['Typed Pydantic Models', 'Incremental Rewards', 'Deterministic Graders', 'HF Spaces Ready'].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                    <ChevronRight className="w-3 h-3 text-blue-500" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

