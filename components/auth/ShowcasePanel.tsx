"use client";

import { useEffect, useState } from "react";

export type ShowcaseStats = {
  totalHubs: number | null;
  capitalRaised: string | null; // e.g. "$238.44M"
  activeFirms: number | null;
};

const DEFAULT_STATS: ShowcaseStats = {
  totalHubs: 10,
  capitalRaised: "$238.44M",
  activeFirms: 1115,
};

const PROFILE_COPY = {
  title: "Showcase your profile",
  body: "Your gateway to Rwanda's thriving innovation ecosystem, empowering startups, talent, investors, and enablers to connect, collaborate, and grow.",
};

function Slide({ index, stats }: { index: 0 | 1; stats: ShowcaseStats }) {
  const firms = stats.activeFirms?.toLocaleString("en-US") ?? "—";

  if (index === 0) {
    return (
      <>
        <div className="relative mx-auto h-[330px] w-full max-w-[640px]">
          <div className="absolute inset-x-0 top-[80px] h-[260px] rounded-md border border-[#1b2f77] bg-[#3d4f8a]" />
          <div className="absolute left-0 top-0 z-10 w-[270px] rounded-sm bg-[#d5d9e6] px-4 pb-3 pt-3 shadow-lg">
            <p className="text-[15px] text-slate-700">Total Hubs</p>
            <p className="text-4xl font-extrabold text-slate-900">{stats.totalHubs ?? "—"}</p>
          </div>
          <div className="absolute inset-x-6 top-[84px] z-0 h-[210px] rounded-sm bg-[#e3e6f0] px-4 py-3">
            <p className="text-xl font-bold text-slate-900">Capital Raised</p>
            <div className="mt-12 text-center text-sm text-slate-800">
              Funding history is temporarily unavailable. Reported cumulative total:
              <p className="mt-2 text-3xl font-bold text-[#0B2A7B]">{stats.capitalRaised ?? "—"}</p>
            </div>
          </div>
          <FirmsCard firms={firms} className="right-0 top-[205px]" />
        </div>
        <Caption
          title="Capital Raised"
          body="Cumulative capital raised across recorded funding rounds for the ecosystem. Values are reported in USD where available; see data source for provenance, currency, and normalization notes."
        />
      </>
    );
  }

  return (
    <>
      <div className="relative mx-auto h-[330px] w-full max-w-[640px]">
        <div className="absolute inset-x-0 top-[100px] h-[230px] rounded-md bg-[#3d4f8a]" />
        <div className="absolute left-0 top-[0px] z-10 w-[270px] rounded-sm bg-[#d5d9e6] px-4 pb-3 pt-3 shadow-lg">
          <p className="text-[15px] text-slate-700">Recent founding data</p>
          <p className="text-4xl font-extrabold text-slate-900">Unavailable</p>
        </div>
        <div className="absolute inset-x-6 top-[105px] z-0 h-[210px] rounded-sm bg-white px-5 py-4">
          <p className="text-xl font-bold text-slate-900">Active companies by founding year</p>
          <p className="mt-14 text-center text-sm text-slate-800">
            Founding history is temporarily unavailable.
          </p>
        </div>
        <FirmsCard firms={firms} className="right-0 top-[235px]" />
      </div>
      <Caption
        title="Active Innovative Firms (with founding year)"
        body="Companies marked as active that have a valid founding year recorded. Counts reflect distinct companies observed in upstream sync sources."
      />
    </>
  );
}

function FirmsCard({ firms, className }: { firms: string; className: string }) {
  return (
    <div className={`absolute z-20 w-[250px] rounded-sm bg-[#e3e6f0] px-4 py-3 shadow-lg ${className}`}>
      <p className="text-[15px] leading-snug text-slate-800">
        Active Innovative Firms (with founding year)
      </p>
      <p className="mt-1 text-4xl font-extrabold text-slate-900">{firms}</p>
    </div>
  );
}

function Caption({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto mt-6 max-w-[540px] text-center">
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-white/90">{body}</p>
    </div>
  );
}

export function ShowcasePanel({ stats = DEFAULT_STATS }: { stats?: ShowcaseStats }) {
  const [i, setI] = useState<0 | 1>(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v === 0 ? 1 : 0)), 6000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex h-[calc(100vh-2.5rem)] min-h-[640px] flex-col justify-center overflow-hidden rounded-[28px] bg-[#0A2468] px-12 py-10 text-white">
      <Slide index={i} stats={stats} />
      <div className="mx-auto mt-8 max-w-[540px] text-center">
        <h2 className="text-2xl font-bold">{PROFILE_COPY.title}</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-white/90">{PROFILE_COPY.body}</p>
      </div>
      <div className="mt-6 flex justify-center gap-2" role="tablist" aria-label="Showcase slides">
        {[0, 1].map((n) => (
          <button
            key={n}
            type="button"
            role="tab"
            aria-selected={i === n}
            aria-label={`Slide ${n + 1}`}
            onClick={() => setI(n as 0 | 1)}
            className={`h-2 rounded-full transition-all ${i === n ? "w-6 bg-white" : "w-2 bg-white/40"}`}
          />
        ))}
      </div>
    </div>
  );
}