import Link from 'next/link';
import { ArrowRight, ShieldCheck, Cpu, CreditCard, Activity } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-brand-bg relative overflow-hidden font-sans">

      {/* Background Elements - Light Theme */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-brand-blue/5 rounded-full blur-[120px] animate-float" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-brand-sky/5 rounded-full blur-[120px]" style={{ animationDelay: '1.5s' }} />
      </div>

      <div className="z-10 text-center max-w-4xl animate-slide-up">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 bg-brand-blue rounded-2xl flex items-center justify-center text-white shadow-xl shadow-brand-blue/30">
            <Activity className="w-7 h-7" />
          </div>
          <span className="text-3xl font-bold text-brand-dark tracking-tight">NeoBank</span>
        </div>

        <h1 className="text-6xl md:text-7xl font-bold text-brand-dark mb-6 tracking-tight leading-tight">
          Banking for the <br />
          <span className="text-brand-blue">Digital Age</span>
        </h1>
        <p className="text-xl md:text-2xl text-brand-grey mb-12 font-medium max-w-2xl mx-auto">
          Contactless. Secure. Intelligent. <br />
          Experience the branch of tomorrow, today.
        </p>

        <Link
          href="/login"
          className="group relative inline-flex items-center justify-center px-10 py-5 text-lg font-bold text-white transition-all duration-300 bg-brand-blue rounded-full hover:bg-brand-dark focus:outline-none focus:ring-4 focus:ring-brand-blue/20 shadow-xl shadow-brand-blue/30 hover:shadow-2xl hover:-translate-y-1"
        >
          Enter Digital Branch
          <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="z-10 grid grid-cols-1 md:grid-cols-3 gap-8 mt-24 w-full max-w-5xl px-4 animate-in fade-in slide-in-from-bottom-16 duration-700 delay-200">
        {[
          { icon: ShieldCheck, title: "Face ID Secure", desc: "No passwords. Just you." },
          { icon: Cpu, title: "AI Powered", desc: "24/7 Intelligent Assistance" },
          { icon: CreditCard, title: "Instant Access", desc: "Zero wait times." }
        ].map((feature, idx) => (
          <div key={idx} className="bg-white p-8 rounded-3xl flex flex-col items-center text-center shadow-md border border-brand-grey/10 hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
            <div className="p-4 bg-brand-bg rounded-2xl mb-6 text-brand-blue">
              <feature.icon className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-brand-dark mb-2">{feature.title}</h3>
            <p className="text-brand-grey font-medium">{feature.desc}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
