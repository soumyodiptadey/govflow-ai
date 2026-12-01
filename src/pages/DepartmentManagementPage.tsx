import React, { useState } from 'react';
import { Building2, Plus, ShieldCheck, Sliders, Users } from 'lucide-react';
import { useCivic } from '../context/CivicContext';

export function DepartmentManagementPage() {
  const {
    departments,
    applications,
    services,
    toggleDepartmentRule,
    addDepartmentRule,
    updateDepartmentSla,
  } = useCivic();

  const [selectedDeptId, setSelectedDeptId] = useState(departments[0]?.id ?? '');
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleCondition, setNewRuleCondition] = useState('');
  const [ruleError, setRuleError] = useState<string | null>(null);

  const selectedDept =
    departments.find((d) => d.id === selectedDeptId) ?? departments[0];

  const deptApplications = applications.filter((a) => a.departmentId === selectedDept.id);
  const deptServices = services.filter((s) => s.departmentId === selectedDept.id);

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim() || !newRuleCondition.trim()) {
      setRuleError('Please provide both rule name and evaluation condition.');
      return;
    }
    setRuleError(null);
    addDepartmentRule(selectedDept.id, newRuleName.trim(), newRuleCondition.trim());
    setNewRuleName('');
    setNewRuleCondition('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
          Department Management
        </h1>
        <p className="mt-1 text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
          Configure connected departments, eligibility rules, document schemas, SLAs, officers, and consent-gated sharing.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Department Directory */}
        <section className="lg:col-span-4 civic-card p-4 space-y-2">
          <h2 className="px-2 pt-1 pb-2 font-display text-sm font-bold text-[#263238] dark:text-[#F3F7F7]">
            Department Directory ({departments.length})
          </h2>
          {departments.map((dept) => {
            const count = applications.filter((a) => a.departmentId === dept.id).length;
            const active = dept.id === selectedDept.id;
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => setSelectedDeptId(dept.id)}
                className={`w-full text-left p-3.5 rounded-2xl border transition-colors ${
                  active
                    ? 'bg-[#E6F7F5]/80 dark:bg-[#20B8A9]/18 border-[#20B8A9]/50'
                    : 'bg-white dark:bg-[#202729] border-[#E6EBED] dark:border-[#384447] hover:border-[#20B8A9]/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#263238] dark:text-[#F3F7F7] truncate">
                    {dept.name}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-[#158479] dark:text-[#58D6C7]">
                    {count}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                  Lead: {dept.headOfficer} · SLA {dept.slaDays}d
                </p>
              </button>
            );
          })}
        </section>

        {/* Department Detail Workspace */}
        <section className="lg:col-span-8 space-y-6">
          {/* Overview & SLA Workflow Config */}
          <div className="civic-card p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E6EBED] dark:border-[#384447]">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#E6F7F5] dark:bg-[#20B8A9]/15 text-[#158479] dark:text-[#58D6C7] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#263238] dark:text-[#F3F7F7]">
                    {selectedDept.name}
                  </h2>
                  <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                    Department Head: {selectedDept.headOfficer} · {deptServices.length} Services ·{' '}
                    {deptApplications.length} Ledger Applications
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">Target SLA:</span>
                {[1, 2, 3, 5, 7].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => updateDepartmentSla(selectedDept.id, days)}
                    aria-pressed={selectedDept.slaDays === days}
                    className={`w-8 h-8 rounded-lg text-xs font-mono font-semibold tabular-nums ${
                      selectedDept.slaDays === days
                        ? 'btn-teal'
                        : 'bg-[#F5F7F8] dark:bg-[#202729] text-[#5C6B73] dark:text-[#A3B1B6]'
                    }`}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#202729]">
                <p className="font-semibold text-[#263238] dark:text-[#F3F7F7] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#20B8A9]" aria-hidden="true" />
                  Interdepartmental Data-Sharing Policy
                </p>
                <p className="mt-1 text-[#5C6B73] dark:text-[#A3B1B6]">
                  {selectedDept.interdeptSharingMode} — No automated cross-agency data pull permitted
                  without active citizen authorization.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#F5F7F8] dark:bg-[#202729]">
                <p className="font-semibold text-[#263238] dark:text-[#F3F7F7] flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#20B8A9]" aria-hidden="true" />
                  Base Document Requirements
                </p>
                <p className="mt-1 text-[#5C6B73] dark:text-[#A3B1B6]">
                  {selectedDept.requiredBaseDocs.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          {/* Eligibility Rules Engine Configuration */}
          <div className="civic-card p-6 space-y-5">
            <div>
              <h3 className="font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
                Automated Eligibility Rules
              </h3>
              <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
                Toggle statutory rule checks evaluated by the AI pre-validation engine prior to officer review.
              </p>
            </div>

            <div className="divide-y divide-[#E6EBED] dark:divide-[#384447]">
              {selectedDept.eligibilityRules.map((rule) => (
                <div
                  key={rule.id}
                  className="py-3.5 first:pt-0 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#263238] dark:text-[#F3F7F7]">
                      {rule.name}
                    </p>
                    <p className="text-xs font-mono text-[#5C6B73] dark:text-[#A3B1B6]">
                      {rule.condition}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={rule.active}
                    aria-label={`Toggle rule ${rule.name}`}
                    onClick={() => toggleDepartmentRule(selectedDept.id, rule.id)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                      rule.active ? 'bg-[#20B8A9]' : 'bg-[#CBD4D8] dark:bg-[#465458]'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        rule.active ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddRule}
              className="pt-4 border-t border-[#E6EBED] dark:border-[#384447] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
              noValidate
            >
              <div className="sm:col-span-4">
                <label
                  htmlFor="new-rule-name"
                  className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1"
                >
                  New Rule Name
                </label>
                <input
                  id="new-rule-name"
                  type="text"
                  placeholder="e.g., Tax Filing Recency"
                  value={newRuleName}
                  onChange={(e) => setNewRuleName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447]"
                />
              </div>
              <div className="sm:col-span-5">
                <label
                  htmlFor="new-rule-cond"
                  className="block text-xs font-semibold text-[#263238] dark:text-[#DCE4E6] mb-1"
                >
                  Policy Condition
                </label>
                <input
                  id="new-rule-cond"
                  type="text"
                  placeholder="e.g., Statement issued within 12 months"
                  value={newRuleCondition}
                  onChange={(e) => setNewRuleCondition(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-white dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447]"
                />
              </div>
              <div className="sm:col-span-3">
                <button
                  type="submit"
                  className="w-full btn-teal py-2.5 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Rule</span>
                </button>
              </div>
              {ruleError && (
                <p role="alert" className="sm:col-span-12 text-xs font-medium text-[#C83E3E] dark:text-[#F48484]">
                  {ruleError}
                </p>
              )}
            </form>
          </div>

          {/* Officer Roster */}
          <div className="civic-card p-6">
            <h3 className="font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7] flex items-center gap-2 mb-4">
              <Users className="w-4 h-4 text-[#20B8A9]" aria-hidden="true" />
              <span>Authorized Department Officers</span>
            </h3>
            <div className="divide-y divide-[#E6EBED] dark:divide-[#384447]">
              {selectedDept.officers.map((off) => (
                <div
                  key={off.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#263238] dark:text-[#F3F7F7]">{off.name}</p>
                    <p className="text-xs text-[#5C6B73] dark:text-[#A3B1B6]">{off.title}</p>
                  </div>
                  <div className="text-right text-xs">
                    <p className="font-mono font-semibold tabular-nums text-[#263238] dark:text-[#F3F7F7]">
                      {off.activeCases} active cases
                    </p>
                    <p className="text-[#16803C] dark:text-[#5CD68D]">{off.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
