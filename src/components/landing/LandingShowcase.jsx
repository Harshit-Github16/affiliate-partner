'use client';

import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import CompaniesSlider from './CompaniesSlider';

export default function LandingShowcase() {
  const { data, isLoading } = useQuery({
    queryKey: ['public', 'showcase'],
    queryFn: () => apiRequest('/api/public/showcase'),
    staleTime: 60 * 1000,
  });

  return <CompaniesSlider companies={data?.companies || []} loading={isLoading} />;
}
