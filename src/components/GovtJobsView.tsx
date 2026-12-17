import React from 'react';
import { Building2, ExternalLink, Info } from 'lucide-react';
import { GOVT_JOB_PORTALS } from '../data/examinations';

export const GovtJobsView: React.FC = () => {
  const [regionFilter, setRegionFilter] = React.useState<'All' | 'Odisha' | 'Central' | 'State'>('All');
  const [typeFilter, setTypeFilter] = React.useState<'All' | 'Permanent' | 'Contractual' | 'Autonomous'>('All');

  const filtered = GOVT_JOB_PORTALS.filter((item) => {
    if (regionFilter === 'Odisha' && !item.stateOrRegion.includes('Odisha')) return false;
    if (regionFilter === 'Central' && item.governmentLevel !== 'Central Government') return false;
    if (regionFilter === 'State' && item.governmentLevel !== 'State Government') return false;
    if (typeFilter === 'Permanent' && item.employmentType !== 'Permanent Govt Post') return false;
    if (typeFilter === 'Contractual' && !item.employmentType.includes('Contractual')) return false;
    if (typeFilter === 'Autonomous' && item.employmentType !== 'Autonomous Institute') return false;
    return true;
  });

  const getTypeAccent = (empType: string) => {
    if (empType === 'Permanent Govt Post') {
      return { bar: '#16845D', labelText: 'text-[#16845D]' };
    }
    if (empType === 'Autonomous Institute') {
      return { bar: '#4169D8', labelText: 'text-[#4169D8]' };
    }
    return { bar: '#E5A83B', labelText: 'text-[#9E650A]' };
  };

  return (
    <div className="pb-28 md:pb-16">
      {/* Deep Navy & Warm Amber Official Recruitment Banner over Warm Ivory Canvas */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0B1930] via-[#142B49] to-[#293D5E] text-white border-b border-[#E5A83B]/30">
        <div className="lab-hero-grid absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 md:py-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-[15px] font-bold text-[#E5A83B] mb-1.5 flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                <span>Official Recruitment Portals · Permanent vs Contractual Transparency</span>
              </p>
              <h1 className="text-[30px] sm:text-[36px] font-extrabold text-white leading-tight">
                DMLT Government Job & Exam Directory
              </h1>
              <p className="text-base sm:text-[17px] text-[#D7E2F0] mt-2 max-w-2xl leading-relaxed">
                Verified recruitment authorities across Odisha and Central India. We never invent fake vacancies or show expired deadlines as active — verify live opening dates directly on each official portal.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Clean Segmented Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1.5 bg-[#EAE2D3] border border-[#DDD2BE] rounded-xl">
            {(['All', 'Odisha', 'Central', 'State'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRegionFilter(tab)}
                className={`min-h-[40px] px-4 py-2 text-[15px] font-bold rounded-lg transition-colors cursor-pointer ${
                  regionFilter === tab ? 'bg-[#142B49] text-white shadow-sm' : 'text-[#4D4437] hover:text-[#142B49]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1.5 bg-[#EAE2D3] border border-[#DDD2BE] rounded-xl">
            {(['All', 'Permanent', 'Autonomous', 'Contractual'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setTypeFilter(tab)}
                className={`min-h-[40px] px-4 py-2 text-[15px] font-bold rounded-lg transition-colors cursor-pointer ${
                  typeFilter === tab ? 'bg-[#087F8C] text-white shadow-sm' : 'text-[#4D4437] hover:text-[#142B49]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Verification Reminder Notice */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF2E1] border border-[#E5A83B]/60 flex items-start gap-3">
          <Info className="w-5 h-5 text-[#9E650A] shrink-0 mt-0.5" />
          <p className="text-[15px] text-[#142B49] leading-relaxed">
            Always confirm post-specific DMLT eligibility, Odisha / State Allied Health Council registration validity, and age relaxations inside the official PDF notification before paying any examination fee.
          </p>
        </div>

        {/* Directory Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((job) => {
            const accent = getTypeAccent(job.employmentType);
            return (
              <article
                key={job.id}
                className="bg-white border border-[#E2D6C0] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="h-2 w-full" style={{ backgroundColor: accent.bar }} />
                  <div className="p-6">
                    <p className="text-sm font-bold text-[#4D627A] mb-1.5">
                      <span>{job.governmentLevel}</span>
                      <span className="mx-2">·</span>
                      <span className={accent.labelText}>{job.employmentType}</span>
                      <span className="mx-2">·</span>
                      <span>{job.stateOrRegion}</span>
                    </p>
                    <h2 className="text-[20px] sm:text-[22px] font-extrabold text-[#142B49] mb-1">
                      {job.postTitle}
                    </h2>
                    <p className="text-[15px] font-bold text-[#087F8C] mb-4">{job.organization}</p>

                    <dl className="space-y-2.5 text-[15px] text-[#1E334D] border-y border-[#EFE8DA] py-4">
                      <div>
                        <dt className="inline font-bold text-[#142B49]">Qualification: </dt>
                        <dd className="inline">{job.qualification}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-[#142B49]">Registration: </dt>
                        <dd className="inline">{job.registrationRequired}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-[#142B49]">Age Criteria: </dt>
                        <dd className="inline">{job.ageCriteria}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold text-[#142B49]">Status: </dt>
                        <dd className="inline font-semibold text-[#9E650A]">{job.recruitmentStatus}</dd>
                      </div>
                    </dl>

                    <p className="text-sm text-[#4D627A] leading-relaxed mt-3.5">{job.notes}</p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={job.officialPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[46px] px-5 py-2.5 bg-[#142B49] hover:bg-[#0B1930] text-white text-[15px] font-bold rounded-xl inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>Official Portal</span>
                      <ExternalLink className="w-4 h-4 text-[#E5A83B]" />
                    </a>
                    {job.notificationRefUrl !== job.officialPortalUrl && (
                      <a
                        href={job.notificationRefUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[15px] font-bold text-[#087F8C] hover:underline inline-flex items-center gap-1"
                      >
                        <span>Reference PDF</span>
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#4D627A]">
                    Checked {job.lastVerifiedDate}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
