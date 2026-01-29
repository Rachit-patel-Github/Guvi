
import React from 'react';

export const SafetyTips: React.FC = () => {
  const tips = [
    {
      title: "Listen for Unnatural Breaks",
      desc: "AI often struggles with complex emotional cadence and breathing patterns.",
      icon: "fa-ear-listen"
    },
    {
      title: "Check Background Noise",
      desc: "Synthetic voices often have unnaturally clean background silence or consistent static.",
      icon: "fa-wave-square"
    },
    {
      title: "Verify via Text",
      desc: "If suspicious, try asking a question that requires current context or emotional nuance.",
      icon: "fa-comment-dots"
    }
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-white flex items-center gap-2">
        <i className="fas fa-shield-check text-emerald-400"></i>
        Protection Protocols
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {tips.map((tip, i) => (
          <div key={i} className="bg-slate-800/30 border border-slate-700/50 p-5 rounded-2xl group hover:border-indigo-500/30 transition-all">
            <i className={`fas ${tip.icon} text-indigo-400 mb-3 text-xl group-hover:scale-110 transition-transform`}></i>
            <h4 className="text-white font-bold text-sm mb-2">{tip.title}</h4>
            <p className="text-slate-400 text-xs leading-relaxed">{tip.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
