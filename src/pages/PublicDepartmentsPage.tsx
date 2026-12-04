import { Link } from 'react-router-dom';
import { ArrowRight, Building2 } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { useCivic } from '../context/CivicContext';

export function PublicDepartmentsPage() {
  const { departments } = useCivic();

  return (
    <PublicLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-[#0F6D63] dark:text-[#58D6C7]">
              Interoperable Departments
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
              Six connected ministries operating on one unified standard.
            </h1>
            <p className="text-sm sm:text-base text-[#5C6B73] dark:text-[#A3B1B6]">
              Explore processing SLAs, automated policy checks, and consent rules for every connected government department.
            </p>
          </div>
          <Link
            to="/departments"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F6D63] dark:text-[#58D6C7] hover:underline whitespace-nowrap"
          >
            <span>Open Department Management</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {departments.map((dept) => (
            <div key={dept.id} className="civic-card p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E6F7F5] dark:bg-[#20B8A9]/15 text-[#0F6D63] dark:text-[#58D6C7] flex items-center justify-center">
                    <Building2 className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-xs font-mono tabular-nums text-[#5C6B73] dark:text-[#A3B1B6]">
                    SLA: {dept.slaDays} days
                  </span>
                </div>
                <h2 className="mt-4 font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
                  {dept.name}
                </h2>
                <p className="mt-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                  Lead: {dept.headOfficer} · {dept.eligibilityRules.length} automated policy checks
                </p>
              </div>
              <div className="pt-3 border-t border-[#E6EBED] dark:border-[#384447] flex items-center justify-between text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                <span>{dept.interdeptSharingMode}</span>
                <Link
                  to="/services"
                  className="font-semibold text-[#0F6D63] dark:text-[#58D6C7] hover:underline whitespace-nowrap"
                >
                  Services
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
