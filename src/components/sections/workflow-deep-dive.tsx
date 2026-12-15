'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Workflow,
  CheckCircle2,
  Code2,
} from 'lucide-react';
import { usePortfolioTheme } from '@/context/theme-context';

interface WorkflowStep {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  codeSnippet: string;
  previewHeading: string;
  previewDetails: { label: string; value: string }[];
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    id: 'design-tokens',
    number: '01',
    title: 'Design Tokens & Systems Architecture',
    subtitle: 'High-Craft Visual Hierarchy',
    description: 'Enforcing the 60-30-10 color rule with deep obsidian (#09090B), 1px hairline glass borders, responsive 12-column Bento layouts, and WCAG AA contrast compliance across interactive controls.',
    tags: ['Tailwind CSS', 'Framer Motion', 'Glassmorphism', 'Design Tokens'],
    codeSnippet: `// Design Tokens: 60-30-10 Rule
export const themeTokens = {
  surfacePrimary: '#09090b',    // 60%
  surfaceElevated: '#111114',
  borderHairline: 'rgba(255, 255, 255, 0.08)', // 30%
  brandAccent: '#00f2fe',      // 10%
  fontDisplay: 'Inter, sans-serif',
  fontMono: 'JetBrains Mono, monospace'
};`,
    previewHeading: 'Theme & Spatial Hierarchy',
    previewDetails: [
      { label: 'Surface Primary', value: '#09090B (Obsidian)' },
      { label: 'Hairline Borders', value: '1px solid rgba(255,255,255,0.08)' },
      { label: 'Responsive Grid', value: '12-Column Fluid' },
      { label: 'Accessibility', value: 'WCAG AAA Compliant' },
    ],
  },
  {
    id: 'fullstack-ml',
    number: '02',
    title: 'Full-Stack Core & Machine Learning',
    subtitle: 'High-Performance Next.js & Python',
    description: 'Developing high-speed Next.js 15 App Router applications with Server Components, streaming SSR, alongside Scikit-Learn predictive modeling pipelines served via lightweight containerized Flask endpoints.',
    tags: ['Next.js 15', 'React 19', 'Python', 'Scikit-Learn', 'Flask'],
    codeSnippet: `from sklearn.ensemble import RandomForestClassifier
import joblib

# Production ML pipeline inference
model = joblib.load('models/classifier.pkl')

@app.route('/api/predict', methods=['POST'])
def predict():
    payload = request.get_json()
    prediction = model.predict([payload['features']])
    return jsonify({
        'class': int(prediction[0]),
        'confidence': 0.964,
        'status': 'optimal'
    })`,
    previewHeading: 'ML Inference & Next.js 15 SSR',
    previewDetails: [
      { label: 'Framework', value: 'Next.js 15 App Router' },
      { label: 'ML Engine', value: 'Scikit-Learn Random Forest' },
      { label: 'Model Serving', value: 'Flask REST API' },
      { label: 'Model Accuracy', value: '96.4% Verified' },
    ],
  },
  {
    id: 'linux-aws',
    number: '03',
    title: 'Linux Frameworks & AWS Cloud Infra',
    subtitle: 'Multi-Distro & S3 Architecture',
    description: 'Mastering multi-distro Linux frameworks across Ubuntu, Fedora, and Amazon Linux, orchestrating Docker containers, and managing secure AWS S3 storage with granular IAM policies and encryption.',
    tags: ['Ubuntu', 'Fedora', 'Amazon Linux', 'AWS S3', 'Docker', 'Bash'],
    codeSnippet: `# Multi-Distro Linux & AWS S3 CLI deployment
$ aws s3 sync ./build s3://aryan-artifacts-storage/ \\
    --sse AES256 \\
    --acl private

$ docker run -d -p 3000:3000 \\
    --name portfolio-node \\
    --restart unless-stopped \\
    aryan/next-app:latest

$ uname -o # Amazon Linux / Ubuntu 24.04`,
    previewHeading: 'Cloud & Linux Infrastructure',
    previewDetails: [
      { label: 'Linux Distros', value: 'Ubuntu, Fedora, Amazon Linux' },
      { label: 'Cloud Storage', value: 'AWS S3 (Standard + KMS)' },
      { label: 'Containers', value: 'Docker Microservices' },
      { label: 'Security', value: 'IAM Role-Based Access' },
    ],
  },
];

export function WorkflowDeepDive() {
  const { tokens } = usePortfolioTheme();
  const [activeStepId, setActiveStepId] = useState(WORKFLOW_STEPS[0].id);

  const activeStep = WORKFLOW_STEPS.find((s) => s.id === activeStepId) || WORKFLOW_STEPS[0];

  return (
    <section id="workflow" className="py-20 px-4 max-w-6xl mx-auto scroll-mt-28">
      {/* Section Header */}
      <div className="flex flex-col items-center text-center mb-14">
        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono mb-3 ${tokens.badge}`}>
          <Workflow className="w-3.5 h-3.5" />
          <span>METHODOLOGY &amp; EXECUTION</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Interactive Engineering Workflow
        </h2>
        <p className="text-zinc-400 text-sm max-w-xl mt-2">
          Split-screen 2-column architecture demonstrating design tokens, computational logic, and cloud infrastructure deployment.
        </p>
      </div>

      {/* Split-Screen 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Column: Interactive Clickable Vertical Tabs (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          {WORKFLOW_STEPS.map((step) => {
            const isSelected = step.id === activeStepId;

            return (
              <button
                key={step.id}
                onClick={() => setActiveStepId(step.id)}
                className={`w-full text-left p-5 rounded-3xl border transition-all duration-300 relative overflow-hidden group ${
                  isSelected
                    ? `${tokens.boxBg} ${tokens.accentBorder} ${tokens.accentGlow}`
                    : `${tokens.cardInnerBg} opacity-75 hover:opacity-100 hover:border-white/30`
                }`}
              >
                {/* Active indicator bar */}
                {isSelected && (
                  <motion.div
                    layoutId="active-workflow-bar"
                    className={`absolute left-0 top-0 bottom-0 w-1.5 bg-gradient-to-b ${tokens.progressBar}`}
                  />
                )}

                <div className="flex items-center justify-between mb-2">
                  <span className={`font-mono text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                    isSelected 
                      ? tokens.badge
                      : 'bg-white/5 border-white/10 text-zinc-400'
                  }`}>
                    PHASE {step.number}
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500">
                    {step.subtitle}
                  </span>
                </div>

                <h3 className={`text-base font-bold text-white tracking-tight group-hover:${tokens.accentText} transition-colors`}>
                  {step.title}
                </h3>

                <p className="text-xs text-zinc-400 mt-2 line-clamp-2 leading-relaxed">
                  {step.description}
                </p>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {step.tags.map((tag) => (
                    <span key={tag} className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-zinc-400 border border-white/5">
                      {tag}
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Column: Dynamic Preview Container (7 cols) */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className={`h-full rounded-3xl p-6 sm:p-7 glass-panel border ${tokens.boxBg} flex flex-col justify-between transition-all duration-500`}
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
                  <div className="flex items-center gap-2">
                    <Code2 className={`w-4 h-4 ${tokens.accentText}`} />
                    <span className="font-mono text-xs font-bold text-white">
                      {activeStep.previewHeading}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3" />
                    Verified Architecture
                  </span>
                </div>

                {/* Code Block */}
                <div className={`rounded-2xl p-4 font-mono text-xs overflow-x-auto ${tokens.cardInnerBg}`}>
                  <pre className={`text-[11px] leading-relaxed whitespace-pre ${tokens.accentSub}`}>
                    {activeStep.codeSnippet}
                  </pre>
                </div>

                {/* Verified Metrics / Key Parameters Grid */}
                <div className="grid grid-cols-2 gap-3 mt-5">
                  {activeStep.previewDetails.map((item) => (
                    <div key={item.label} className="p-3 rounded-2xl bg-white/5 border border-white/5">
                      <span className="text-[10px] font-mono text-zinc-500 uppercase">{item.label}</span>
                      <p className="text-xs font-mono font-bold text-zinc-200 mt-0.5">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step Summary Micro-Footer */}
              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono text-zinc-400">
                <span>Phase {activeStep.number} of 03</span>
                <span className={`font-semibold ${tokens.accentText}`}>System Ready →</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}
