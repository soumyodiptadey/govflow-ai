import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ApplyServiceModal } from '../components/ApplyServiceModal';
import { ServiceCard } from '../components/ServiceCard';
import { useCivic } from '../context/CivicContext';
import type { GovernmentService, ServiceCategory } from '../types/civic';
import { filterAndSortServices } from '../utils/verificationEngine';

const ALL_CATEGORIES: (ServiceCategory | 'All')[] = [
  'All',
  'Birth & Death Certificates',
  'Income Certificates',
  'Caste Certificates',
  'Residence Certificates',
  'Business Permits',
  'Trade Licences',
  'Building Permissions',
  'Driving Licences',
  'Pension Schemes',
  'Healthcare Benefits',
  'Education Scholarships',
  'Land & Property Records',
];

export function ServicesMarketplacePage() {
  const { services } = useCivic();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState<ServiceCategory | 'All'>(() => {
    const paramCat = searchParams.get('category') as ServiceCategory | null;
    return paramCat && ALL_CATEGORIES.includes(paramCat) ? paramCat : 'All';
  });
  const [sortBy, setSortBy] = useState<'popular' | 'fastest' | 'lowest-fee' | 'alphabetical'>(
    'popular'
  );
  const [selectedService, setSelectedService] = useState<GovernmentService | null>(null);

  useEffect(() => {
    const q = searchParams.get('q');
    const c = searchParams.get('category') as ServiceCategory | null;
    if (q !== null) setQuery(q);
    if (c && ALL_CATEGORIES.includes(c)) setCategory(c);
  }, [searchParams]);

  const filteredServices = useMemo(
    () => filterAndSortServices(services, { query, category, sortBy }),
    [services, query, category, sortBy]
  );

  const handleClearFilters = () => {
    setQuery('');
    setCategory('All');
    setSortBy('popular');
    setSearchParams({});
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#263238] dark:text-[#F3F7F7]">
          Government Services Marketplace
        </h1>
        <p className="mt-1 text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
          Search, filter, and apply across 12 public service categories using your reusable verified identity.
        </p>
      </div>

      {/* Search & Sort Controls */}
      <div className="civic-card p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#20B8A9] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="marketplace-search" className="sr-only">
              Search government services
            </label>
            <input
              id="marketplace-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by service name, department, document, or benefit…"
              className="w-full pl-10 pr-9 py-2.5 rounded-xl text-sm bg-[#F5F7F8] dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-lg flex items-center justify-center text-[#5C6B73] hover:text-[#263238]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-[#5C6B73] dark:text-[#A3B1B6]" aria-hidden="true" />
            <label htmlFor="marketplace-sort" className="sr-only">
              Sort services
            </label>
            <select
              id="marketplace-sort"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'popular' | 'fastest' | 'lowest-fee' | 'alphabetical')
              }
              className="px-3.5 py-2.5 rounded-xl text-sm font-medium bg-[#F5F7F8] dark:bg-[#202729] border border-[#E6EBED] dark:border-[#384447] text-[#263238] dark:text-[#F3F7F7]"
            >
              <option value="popular">Sort: Most Popular</option>
              <option value="fastest">Sort: Fastest Processing</option>
              <option value="lowest-fee">Sort: Lowest Fee</option>
              <option value="alphabetical">Sort: A to Z</option>
            </select>
          </div>
        </div>

        {/* Category Filter Buttons */}
        <div
          role="group"
          aria-label="Filter by government service category"
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
        >
          {ALL_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${
                  active
                    ? 'btn-teal'
                    : 'bg-[#F5F7F8] dark:bg-[#202729] text-[#5C6B73] dark:text-[#A3B1B6] hover:text-[#263238] dark:hover:text-[#F3F7F7]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#5C6B73] dark:text-[#A3B1B6]">
        <span className="tabular-nums">
          Showing <strong className="text-[#263238] dark:text-[#F3F7F7]">{filteredServices.length}</strong>{' '}
          of {services.length} services
        </span>
        {(query || category !== 'All') && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="font-semibold text-[#158479] dark:text-[#58D6C7] hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Service Cards Grid */}
      {filteredServices.length === 0 ? (
        <div className="civic-card p-12 text-center space-y-3">
          <p className="font-display text-base font-bold text-[#263238] dark:text-[#F3F7F7]">
            No matching government services found
          </p>
          <p className="text-sm text-[#5C6B73] dark:text-[#A3B1B6]">
            Try broadening your search keywords or selecting &ldquo;All&rdquo; categories.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="btn-teal px-4 py-2 rounded-xl text-xs font-semibold"
          >
            Show All 12 Services
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredServices.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onApply={(srv) => setSelectedService(srv)}
            />
          ))}
        </div>
      )}

      <ApplyServiceModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
      />
    </div>
  );
}
