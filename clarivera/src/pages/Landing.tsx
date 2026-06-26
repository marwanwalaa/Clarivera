import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Brain, Zap } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#FAF8F4] overflow-x-hidden">
      {/* Hero */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-6 text-center overflow-hidden">
        {/* Ambient background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute -top-40 -left-40 w-96 h-96 rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, #3B2F6B, transparent)' }}
            animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.25, 0.15] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full opacity-20"
            style={{ background: 'radial-gradient(circle, #E8A94D, transparent)' }}
            animate={{ scale: [1, 1.15, 1], opacity: [0.1, 0.2, 0.1] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          />
          <motion.div
            className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-10"
            style={{ background: 'radial-gradient(circle, #3B2F6B, transparent)' }}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative z-10 max-w-3xl mx-auto"
        >
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-amber-600 font-medium text-sm tracking-widest uppercase mb-6"
          >
            Clarivera
          </motion.p>

          <h1 className="font-display font-semibold text-5xl sm:text-7xl text-[#1E1347] leading-tight mb-6">
            Study smarter.<br />
            <span className="text-[#3B2F6B]">Not just harder.</span>
          </h1>

          <p className="text-xl text-indigo-700/70 font-light mb-12 max-w-xl mx-auto leading-relaxed">
            Your AI study companion — built around how you think and feel.
          </p>

          <Link
            to="/auth"
            className="inline-flex items-center gap-2 bg-[#3B2F6B] text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-[#2A1D5E] hover:scale-105 transition-all duration-200 shadow-xl shadow-indigo-900/20"
          >
            Start your sprint
            <Zap size={18} />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="absolute bottom-8 flex flex-col items-center gap-2 text-indigo-400"
        >
          <span className="text-sm">Scroll to learn more</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-px h-8 bg-indigo-300"
          />
        </motion.div>
      </section>

      {/* What Clarivera does */}
      <section className="py-24 px-6 bg-[#1E1347] text-white">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-display font-semibold text-4xl sm:text-5xl mb-6 leading-tight">
              What if your study sessions<br />
              <span className="text-amber-400">actually worked?</span>
            </h2>
            <p className="text-white/70 text-lg max-w-2xl mx-auto leading-relaxed">
              Clarivera creates a personalized study sprint tailored to your subject, mood, and goals.
              It knows when to push you hard and when to ease off — because great learning is adaptive.
            </p>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 bg-[#FAF8F4]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display font-semibold text-4xl text-[#1E1347] mb-4">How it works</h2>
            <p className="text-indigo-600/70 text-lg">Three steps to your best study session</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Brain size={28} />,
                step: '01',
                title: 'Tell Clarivera how you feel',
                desc: 'Share your mood, subject, goal, and how much time you have. Clarivera listens — not just to what, but to how.',
              },
              {
                icon: <Zap size={28} />,
                step: '02',
                title: 'Get a personalized sprint',
                desc: 'Clarivera builds a smart block-by-block study plan matched to your energy and goals. Tired? Shorter chunks. Energized? Deep dives.',
              },
              {
                icon: <BookOpen size={28} />,
                step: '03',
                title: 'Study with an AI that knows your context',
                desc: 'Throughout the session, Clarivera guides you with micro-prompts and answers your questions — always aware of what you\'re studying right now.',
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.5 }}
                className="bg-white rounded-3xl p-8 shadow-sm border border-indigo-50"
              >
                <div className="w-12 h-12 bg-[#3B2F6B] rounded-2xl flex items-center justify-center text-amber-400 mb-6">
                  {item.icon}
                </div>
                <p className="text-4xl font-display font-light text-indigo-200 mb-2">{item.step}</p>
                <h3 className="font-display font-semibold text-xl text-[#1E1347] mb-3">{item.title}</h3>
                <p className="text-indigo-600/70 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <section className="py-24 px-6 bg-[#F0EDE6]">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display font-semibold text-4xl text-[#1E1347] mb-6">Built for serious learners</h2>
            <p className="text-indigo-600/70 text-lg mb-12 max-w-2xl mx-auto">
              Whether you're cramming for an exam, building new skills, or trying to finally understand that one concept — Clarivera meets you where you are.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {['University students', 'Med students', 'Law students', 'Self-learners', 'Exam preppers', 'Lifelong learners'].map((label) => (
                <span key={label} className="px-4 py-2 bg-white text-[#3B2F6B] rounded-full text-sm font-medium border border-indigo-100">
                  {label}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-indigo-100 bg-[#FAF8F4]">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <p className="font-display font-semibold text-[#3B2F6B]">Clarivera</p>
          <Link to="/auth" className="text-sm text-indigo-500 hover:text-indigo-700 transition-colors">
            Sign in
          </Link>
        </div>
      </footer>
    </div>
  );
}
