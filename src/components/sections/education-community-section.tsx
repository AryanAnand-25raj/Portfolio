'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { usePortfolioTheme } from '@/context/theme-context';

interface TimelineItem {
  type: 'education' | 'community' | 'hackathon' | 'certification';
  title: string;
  roleOrDegree: string;
  organization: string;
  period: string;
  badge: string;
  badgeColor: string;
  description: string;
  bullets: string[];
  link?: string;
}

const TIMELINE_DATA: TimelineItem[] = [
  {
    type: 'education',
    title: 'Bachelor of Technology (B.Tech)',
    roleOrDegree: 'Computer Science and Engineering (CSE Core)',
    organization: 'Galgotias College of Engineering & Technology (AKTU)',
    period: '2025 – 2029',
    badge: 'AKTU Affiliated',
    badgeColor: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/25',
    description: 'Foundational undergraduate degree in core computer science, systems design, and algorithmic problem solving.',
    bullets: [
      'Affiliated with Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow.',
      'Core coursework: Data Structures, Algorithms, Object-Oriented Systems (C++/Java), and Computer Organization.',
      'Applying theoretical foundations directly to full-stack Next.js web applications, ML pipelines, and Linux cloud environments.',
    ],
  },
  {
    type: 'community',
    title: 'AWS Student Club — Technical Contributor',
    roleOrDegree: 'Open-Source Web & Education Contributor',
    organization: 'AWS Cloud Club GCET',
    period: '2024 – Present',
    badge: 'Production Merged',
    badgeColor: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
    description: 'Active contributor to student community platforms, educational cloud resources, and collaborative open-source repositories.',
    bullets: [
      'Contributed modular educational resource components and event coordination interfaces to the student club web portal.',
      'Merged pull requests into production (repository: Shivanshu49/awssbggcet-website).',
      'Hands-on experience with cloud storage concepts (AWS S3), IAM security, and multi-distro Linux environments (Ubuntu, Fedora, Amazon Linux).',
    ],
    link: 'https://github.com/Shivanshu49/awssbggcet-website',
  },
  {
    type: 'community',
    title: 'Google Student Ambassador (GSA) Applicant',
    roleOrDegree: 'Student Developer Advocate & Community Member',
    organization: 'Google Developer Student Programs',
    period: '2024 – Present',
    badge: 'Campus Outreach',
    badgeColor: 'bg-blue-500/10 text-blue-300 border-blue-500/25',
    description: 'Engaged in developer student advocacy, collaborative peer study groups, and technical workshop facilitation.',
    bullets: [
      'Active candidate participating in campus tech outreach, modern web technology adoption, and developer literacy initiatives.',
      'Advocating for modern web frameworks (Next.js, TypeScript), open-source participation, and cloud fundamentals.',
    ],
  },
  {
    type: 'hackathon',
    title: 'Smart India Hackathon (SIH) Prototype',
    roleOrDegree: 'Frontend Prototype Engineer — SAR Command Dashboard',
    organization: 'Ministry of Education / Government of India',
    period: '2024',
    badge: 'National Hackathon',
    badgeColor: 'bg-purple-500/10 text-purple-300 border-purple-500/25',
    description: 'Designed and built the Search & Rescue (SAR) command center prototype for rapid disaster coordination.',
    bullets: [
      'Built with React, Next.js, and Tailwind CSS for real-time disaster mapping, incident telemetry, and squad dispatch.',
      'Delivered responsive dashboard views for emergency responders under high-stress situational conditions.',
    ],
  },
  {
    type: 'certification',
    title: 'Dual Grade-A Technical Certifications',
    roleOrDegree: 'Machine Learning & Full-Stack Web Development',
    organization: 'Industry Recognized Credentials',
    period: '2024',
    badge: 'Grade A Distinction',
    badgeColor: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
    description: 'Rigorous external skill verifications completed with highest distinction honors.',
    bullets: [
      'Advanced Python (Machine Learning & Flask): Certified in Scikit-Learn predictive modeling, data cleaning with Pandas/NumPy, and model serving with Flask.',
      'Full-Stack Web Development Mastery: Certified in Semantic HTML5, modern CSS3 Flexbox/Grid, ES6+ JavaScript, and responsive UI architecture.',
    ],
  },
];

export function EducationCommunitySection() {
  const { tokens } = usePortfolioTheme();

  return (
    <section id="education" className="py-20 px-4 max-w-5xl mx-auto scroll-mt-28">
      {/* Header */}
      <div className="flex flex-col items-center text-center mb-14">
        <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono mb-3 ${tokens.badge}`}>
          <GraduationCap className="w-3.5 h-3.5" />
          <span>ACADEMICS &amp; COMMUNITY LEADERSHIP</span>
        </div>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Education &amp; Community
        </h2>
        <p className="text-zinc-400 text-sm max-w-lg mt-2">
          Computer Science foundations at Galgotias College (AKTU), open-source cloud student leadership, and verified credentials.
        </p>
      </div>

      {/* Structured Timeline Container */}
      <div className="space-y-5">
        {TIMELINE_DATA.map((item, idx) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: idx * 0.08 }}
            className={`rounded-2xl p-6 sm:p-7 transition-all duration-300 ${tokens.boxBg} ${tokens.accentBorderHover}`}
          >
            {/* Header Row */}
            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-4 border-b ${tokens.accentBorder}`}>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                    {item.title}
                  </h3>
                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-zinc-400 hover:text-white transition-colors"
                      title="View Project Repository"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                <p className={`text-sm font-mono font-medium mt-0.5 ${tokens.accentText}`}>
                  {item.roleOrDegree} • <span className="text-zinc-400 font-sans">{item.organization}</span>
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono border font-medium ${item.badgeColor}`}>
                  {item.badge}
                </span>
                <span className="text-xs font-mono text-zinc-500 bg-[#161619] px-2.5 py-0.5 rounded-full border border-[#27272a]">
                  {item.period}
                </span>
              </div>
            </div>

            {/* Description & Highlight Bullets */}
            <p className="text-xs sm:text-sm text-zinc-300 mt-4 leading-relaxed">
              {item.description}
            </p>

            <ul className="mt-3.5 space-y-2">
              {item.bullets.map((bullet, bIdx) => (
                <li key={bIdx} className="flex items-start gap-2.5 text-xs text-zinc-400 leading-relaxed">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
