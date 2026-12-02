import React from 'react';
import {
  Activity, ArrowRight, Award, BookOpen, Calculator, ChevronRight, Cpu,
  FolderKanban, Layers, LockKeyhole, Network, Play, Radio, Route,
  Server, ShieldCheck, Sparkles, Terminal, Workflow, Zap
} from 'lucide-react';
import { PRESET_TOPOLOGIES } from '../data/topologiesData';

interface LandingPageProps {
  onNavigate: (page: string, meta?: any) => void;
}

const modules = [
  {
    id: 'topology', eyebrow: 'DESIGN', title: 'Topology Studio',
    description: 'Build a network visually. Place devices, connect links, configure addressing and inspect the structure as it evolves.',
    icon: Network, tone: 'cyan', tag: 'Visual network design'
  },
  {
    id: 'packet-trace', eyebrow: 'UNDERSTAND', title: 'Packet Journey',
    description: 'Follow a packet through the simulated stack, from local delivery decisions to routing and encapsulation.',
    icon: Route, tone: 'blue', tag: 'OSI · TCP/IP'
  },
  {
    id: 'diagnostics', eyebrow: 'TROUBLESHOOT', title: 'Diagnostics',
    description: 'Introduce lab faults, inspect symptoms and work through evidence-based explanations for common network issues.',
    icon: Activity, tone: 'amber', tag: 'Guided fault analysis'
  },
  {
    id: 'tools', eyebrow: 'CALCULATE', title: 'Engineering Toolkit',
    description: 'Work with IPv4, subnetting, VLSM, address planning and practical network configuration references.',
    icon: Calculator, tone: 'violet', tag: 'IPv4 · VLSM · IPAM'
  },
  {
    id: 'labs', eyebrow: 'PRACTICE', title: 'Practical Labs',
    description: 'Build confidence through structured scenarios, guided tasks and repeatable networking exercises.',
    icon: Cpu, tone: 'green', tag: '15 guided labs'
  },
  {
    id: 'security', eyebrow: 'DEFEND', title: 'Security Concepts',
    description: 'Explore defensive networking concepts and safe, synthetic demonstrations in a controlled learning environment.',
    icon: ShieldCheck, tone: 'rose', tag: 'Defensive learning'
  }
];

const workflow = [
  { n: '01', label: 'Plan', page: 'workspace', note: 'Start a project', icon: FolderKanban },
  { n: '02', label: 'Design', page: 'topology', note: 'Build the topology', icon: Network },
  { n: '03', label: 'Configure', page: 'tools', note: 'Address and segment', icon: Calculator },
  { n: '04', label: 'Trace', page: 'packet-trace', note: 'Follow packet flow', icon: Route },
  { n: '05', label: 'Test', page: 'terminal', note: 'Use the lab CLI', icon: Terminal },
  { n: '06', label: 'Improve', page: 'diagnostics', note: 'Find the fault', icon: ShieldCheck }
];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  return (
    <div className="lab-shell">
      <div className="mx-auto max-w-[1320px] px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <section className="lab-hero relative grid items-center gap-12 lg:grid-cols-[1.04fr_.96fr] lg:gap-10">
          <div className="relative z-10">
            <div className="lab-kicker mb-6 inline-flex items-center gap-2">
              <span className="lab-live-dot" />
              <span>INTERACTIVE NETWORKING WORKSPACE</span>
              <span className="lab-kicker-divider" />
              <span className="text-cyan-300">LOCAL-FIRST</span>
            </div>

            <h1 className="lab-hero-title max-w-3xl text-[2.65rem] font-semibold leading-[1.04] tracking-[-.055em] text-white sm:text-6xl xl:text-[4.45rem]">
              Learn networks by
              <span className="lab-gradient-text block">building them.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              A hands-on lab for designing topologies, understanding packet flow, planning IP networks and troubleshooting simulated scenarios — all in one focused workspace.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button onClick={() => onNavigate('topology')} className="lab-button-primary group">
                <Play size={16} fill="currentColor" />
                Open Topology Studio
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </button>
              <button onClick={() => onNavigate('labs')} className="lab-button-secondary">
                <BookOpen size={16} />
                Explore practical labs
              </button>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-2"><ShieldCheck size={14} className="text-emerald-400" /> Safe, simulated exercises</span>
              <span className="inline-flex items-center gap-2"><Zap size={14} className="text-cyan-300" /> No physical network required</span>
              <span className="inline-flex items-center gap-2"><Layers size={14} className="text-violet-300" /> Learn at your own pace</span>
            </div>
          </div>

          <div className="lab-preview-wrap relative mx-auto w-full max-w-[620px]">
            <div className="lab-preview-glow" />
            <div className="lab-preview relative">
              <div className="flex items-center justify-between border-b border-white/[.07] px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="lab-preview-mark"><Network size={17} /></div>
                  <div>
                    <div className="text-sm font-semibold text-slate-100">Topology workspace</div>
                    <div className="mt-0.5 font-mono text-[10px] text-slate-500">LAB / CAMPUS-NETWORK</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[.07] px-2.5 py-1 text-[10px] font-medium text-emerald-300">
                  <span className="lab-live-dot lab-live-dot-green" /> SIMULATION
                </div>
              </div>

              <div className="lab-topology-canvas">
                <div className="lab-canvas-grid" />
                <svg className="lab-topology-lines" viewBox="0 0 560 300" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M280 63 L145 145 L85 238" />
                  <path d="M280 63 L280 145 L280 238" />
                  <path d="M280 63 L415 145 L475 238" />
                  <path d="M145 145 L280 145 L415 145" />
                  <circle cx="280" cy="63" r="3" />
                  <circle cx="145" cy="145" r="3" />
                  <circle cx="415" cy="145" r="3" />
                </svg>
                <div className="lab-device lab-device-router">
                  <div className="lab-device-icon"><Network size={20} /></div>
                  <span>CORE-RTR</span><small>192.168.0.1</small>
                </div>
                <div className="lab-device lab-device-switch">
                  <div className="lab-device-icon"><Workflow size={19} /></div>
                  <span>SW-01</span><small>VLAN 10 / 20</small>
                </div>
                <div className="lab-device lab-device-switch lab-device-switch-right">
                  <div className="lab-device-icon"><Workflow size={19} /></div>
                  <span>SW-02</span><small>VLAN 30</small>
                </div>
                <div className="lab-device lab-device-client lab-client-left">
                  <div className="lab-device-icon"><Server size={17} /></div>
                  <span>SERVER</span><small>.10.10</small>
                </div>
                <div className="lab-device lab-device-client lab-client-mid">
                  <div className="lab-device-icon"><Terminal size={17} /></div>
                  <span>CLIENT-01</span><small>.10.21</small>
                </div>
                <div className="lab-device lab-device-client lab-client-right">
                  <div className="lab-device-icon"><Server size={17} /></div>
                  <span>SERVER-02</span><small>.30.10</small>
                </div>
                <div className="lab-canvas-label lab-label-top">CORE LAYER</div>
                <div className="lab-canvas-label lab-label-bottom">ACCESS LAYER</div>
              </div>

              <div className="grid grid-cols-3 divide-x divide-white/[.07] border-t border-white/[.07]">
                <div className="px-4 py-3.5"><div className="lab-metric-value">06</div><div className="lab-metric-label">DEVICES</div></div>
                <div className="px-4 py-3.5"><div className="lab-metric-value">05</div><div className="lab-metric-label">LINKS</div></div>
                <div className="px-4 py-3.5"><div className="lab-metric-value text-emerald-300">READY</div><div className="lab-metric-label">LAB STATE</div></div>
              </div>
            </div>
            <div className="lab-float-note lab-float-note-top"><span className="lab-float-icon"><Radio size={14} /></span><span><b>Packet flow</b><small>Visualise each hop</small></span></div>
            <div className="lab-float-note lab-float-note-bottom"><span className="lab-float-icon lab-float-icon-violet"><Layers size={14} /></span><span><b>Layer by layer</b><small>OSI & TCP/IP learning</small></span></div>
          </div>
        </section>

        <section className="lab-proof-strip mt-16 grid grid-cols-2 gap-px overflow-hidden sm:grid-cols-4">
          <div><strong>01</strong><span>DESIGN NETWORKS</span></div>
          <div><strong>02</strong><span>TRACE PACKETS</span></div>
          <div><strong>03</strong><span>PLAN IP RANGES</span></div>
          <div><strong>04</strong><span>TROUBLESHOOT</span></div>
        </section>

        <section className="mt-24">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="lab-section-eyebrow">THE WORKBENCH</div>
              <h2 className="lab-section-title mt-2">Everything you need to <span>understand the network.</span></h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">Move from theory to practice with connected tools. Each module has a clear job, so the interface stays useful instead of overwhelming.</p>
            </div>
            <button onClick={() => onNavigate('dashboard')} className="lab-text-link">View learning dashboard <ChevronRight size={15} /></button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {modules.map((item, index) => {
              const Icon = item.icon;
              return (
                <button key={item.id} onClick={() => onNavigate(item.id)} className="lab-module-card group text-left" data-tone={item.tone}>
                  <div className="flex items-start justify-between">
                    <div className="lab-module-icon"><Icon size={20} /></div>
                    <span className="lab-module-index">0{index + 1}</span>
                  </div>
                  <div className="mt-7">
                    <div className="lab-module-eyebrow">{item.eyebrow}</div>
                    <h3 className="mt-2 text-lg font-semibold tracking-tight text-white">{item.title}</h3>
                    <p className="mt-2 min-h-[66px] text-sm leading-6 text-slate-400">{item.description}</p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-white/[.07] pt-4">
                    <span className="font-mono text-[10px] tracking-wide text-slate-500">{item.tag}</span>
                    <span className="lab-card-arrow"><ArrowRight size={15} /></span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-24 grid gap-8 lg:grid-cols-[.82fr_1.18fr]">
          <div className="flex flex-col justify-center">
            <div className="lab-section-eyebrow">A PRACTICAL LEARNING LOOP</div>
            <h2 className="lab-section-title mt-3">From first diagram to <span>confident troubleshooting.</span></h2>
            <p className="mt-4 text-sm leading-6 text-slate-400">Follow a workflow that mirrors how network problems are approached: plan the goal, build a model, configure it, test the result and investigate what breaks.</p>
            <button onClick={() => onNavigate('labs')} className="lab-button-secondary mt-6 w-fit">Start a guided lab <ArrowRight size={15} /></button>
          </div>
          <div className="lab-workflow-grid">
            {workflow.map((step) => {
              const Icon = step.icon;
              return <button key={step.n} onClick={() => onNavigate(step.page)} className="lab-workflow-step group">
                <span className="lab-step-number">{step.n}</span>
                <span className="lab-step-icon"><Icon size={17} /></span>
                <span className="min-w-0"><b>{step.label}</b><small>{step.note}</small></span>
                <ArrowRight size={14} className="lab-step-arrow" />
              </button>;
            })}
          </div>
        </section>

        <section className="mt-24">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <div className="lab-section-eyebrow">READY-MADE SCENARIOS</div>
              <h2 className="lab-section-title mt-2">Start with a <span>working topology.</span></h2>
              <p className="mt-2 text-sm text-slate-400">Open a preset and explore how its devices and links fit together.</p>
            </div>
            <button onClick={() => onNavigate('topology')} className="lab-text-link shrink-0">All topologies <ChevronRight size={15} /></button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {PRESET_TOPOLOGIES.slice(0, 4).map((top, index) => (
              <button key={top.id} onClick={() => onNavigate('topology', { topology: top })} className="lab-preset-card text-left">
                <div className="flex items-center justify-between">
                  <span className="lab-preset-number">SCENARIO 0{index + 1}</span>
                  <span className="lab-preset-count">{top.devices.length} NODES</span>
                </div>
                <h3 className="mt-5 text-sm font-semibold text-slate-100">{top.name}</h3>
                <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-400">{top.description}</p>
                <div className="mt-5 flex items-center gap-2 text-[11px] font-medium text-cyan-300">Load scenario <ArrowRight size={13} /></div>
              </button>
            ))}
          </div>
        </section>

        <section className="lab-bottom-cta mt-24">
          <div className="relative z-10 max-w-2xl">
            <div className="lab-section-eyebrow">YOUR NEXT LAB STARTS HERE</div>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Stop memorising diagrams. Start understanding how they work.</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">Build a small topology, test a connection and learn from the result. The best way to learn networking is to work through it.</p>
            <button onClick={() => onNavigate('topology')} className="lab-button-primary mt-6">Launch the lab <ArrowRight size={16} /></button>
          </div>
          <div className="lab-cta-orbit" aria-hidden="true"><Network size={84} strokeWidth={0.8} /></div>
        </section>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/[.07] pt-6 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>NET-LAB · Built for practical networking education</span>
          <span className="inline-flex items-center gap-2"><LockKeyhole size={12} /> Simulated environment — does not scan or modify real networks</span>
        </div>
      </div>
    </div>
  );
};
