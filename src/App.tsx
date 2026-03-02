import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Dumbbell, Calendar, Target, Loader2, RefreshCw, ChevronRight, Printer } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { generateWorkoutPlan } from './services/geminiService';

export default function App() {
  const [daysPerWeek, setDaysPerWeek] = useState<number>(3);
  const [focusArea, setFocusArea] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [workoutPlan, setWorkoutPlan] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!focusArea.trim()) {
      setError('Ole hyvä ja syötä lihasryhmä, johon haluat keskittyä.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const plan = await generateWorkoutPlan(daysPerWeek, focusArea);
      setWorkoutPlan(plan || 'Virhe ohjelman luonnissa.');
    } catch (err) {
      console.error(err);
      setError('Jokin meni vikaan. Yritä uudelleen.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-4 sm:px-6 lg:px-8 print:bg-white print:py-0 print:px-0">
      <div className="max-w-3xl mx-auto print:max-w-none">
        <header className="text-center mb-12 print:hidden">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-flex items-center justify-center p-3 bg-indigo-600 rounded-2xl shadow-lg mb-4"
          >
            <Dumbbell className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
            GymAI
          </h1>
          <p className="mt-4 text-lg text-zinc-600">
            Luo viikoittainen treeniohjelma sekunneissa.
          </p>
        </header>

        <motion.div
          layout
          className="bg-white shadow-xl rounded-3xl overflow-hidden border border-zinc-200 print:shadow-none print:border-none print:rounded-none"
        >
          <div className="p-8 print:hidden">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div>
                <label className="flex items-center text-sm font-semibold text-zinc-700 mb-3">
                  <Calendar className="w-4 h-4 mr-2 text-indigo-500" />
                  Treenipäivät viikossa
                </label>
                <div className="flex items-center space-x-4">
                  {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                    <button
                      key={num}
                      onClick={() => setDaysPerWeek(num)}
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                        daysPerWeek === num
                          ? 'bg-indigo-600 text-white shadow-md scale-110'
                          : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center text-sm font-semibold text-zinc-700 mb-3">
                  <Target className="w-4 h-4 mr-2 text-indigo-500" />
                  Keskittymisalue
                </label>
                <input
                  type="text"
                  value={focusArea}
                  onChange={(e) => setFocusArea(e.target.value)}
                  placeholder="Esim. jalat, selkä, koko vartalo..."
                  className="w-full px-4 py-2 bg-zinc-50 border border-zinc-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all placeholder:text-zinc-400"
                />
              </div>
            </div>

            {error && (
              <p className="text-red-500 text-sm mb-4 bg-red-50 p-3 rounded-lg border border-red-100">
                {error}
              </p>
            )}

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center group"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Luodaan ohjelmaa...
                </>
              ) : (
                <>
                  Luo treeniohjelma
                  <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {workoutPlan && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="border-t border-zinc-100 bg-zinc-50/50 p-8 print:p-0 print:bg-white print:border-none"
              >
                <div className="flex items-center justify-between mb-6 print:hidden">
                  <h2 className="text-2xl font-bold text-zinc-900">Ohjelmasi</h2>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handlePrint}
                      className="p-2 text-zinc-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                      title="Tulosta"
                    >
                      <Printer className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setWorkoutPlan(null)}
                      className="p-2 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      title="Tyhjennä"
                    >
                      <RefreshCw className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="prose prose-zinc max-w-none prose-headings:text-indigo-600 prose-strong:text-zinc-900 prose-p:text-zinc-600 print:prose-headings:text-black print:prose-p:text-black">
                  <ReactMarkdown>{workoutPlan}</ReactMarkdown>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <footer className="mt-12 text-center text-zinc-400 text-sm print:hidden">
          <p>&copy; 2026 GymAI. Treenatkaa turvallisesti!</p>
        </footer>
      </div>
    </div>
  );
}
