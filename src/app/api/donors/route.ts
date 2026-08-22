import { NextResponse } from 'next/server';

const EUAPOIO_API = 'https://euapoio.vc/api/transparency/donations';
const CANDIDATE_NAME = 'Adriano Fiúza';
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

interface EuApoioDonation {
  id: number;
  campaignSlug: string;
  candidateName: string;
  party: string;
  donorName: string;
  donorCpf: string;
  amount: number;
  paymentMethod: string;
  createdAt: string;
}

interface CachedDonors {
  donors: {
    name: string;
    totalAmount: number;
    donationCount: number;
    firstDonation: string;
  }[];
  totalDonations: number;
  totalAmount: number;
  cachedAt: number;
}

let cachedData: CachedDonors | null = null;

async function fetchAllDonations(): Promise<EuApoioDonation[]> {
  const allDonations: EuApoioDonation[] = [];
  let page = 1;
  const limit = 100;

  while (true) {
    const url = `${EUAPOIO_API}?limit=${limit}&page=${page}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });

    if (!res.ok) break;

    const data = await res.json();
    const donations: EuApoioDonation[] = data.donations || [];

    if (donations.length === 0) break;

    allDonations.push(...donations);

    const totalPages = data.totalPages || 1;
    if (page >= totalPages) break;
    page++;
  }

  return allDonations;
}

async function getDonors(): Promise<CachedDonors> {
  if (cachedData && Date.now() - cachedData.cachedAt < CACHE_DURATION) {
    return cachedData;
  }

  const allDonations = await fetchAllDonations();

  // Filter by candidate name
  const candidateDonations = allDonations.filter(
    (d) =>
      d.candidateName?.trim().toLowerCase() === CANDIDATE_NAME.toLowerCase()
  );

  // Aggregate by donor name
  const donorMap = new Map<
    string,
    {
      name: string;
      totalAmount: number;
      donationCount: number;
      firstDonation: string;
    }
  >();

  for (const d of candidateDonations) {
    const name = d.donorName.trim();
    if (!name) continue;

    const existing = donorMap.get(name);
    if (existing) {
      existing.totalAmount += d.amount;
      existing.donationCount += 1;
      if (d.createdAt < existing.firstDonation) {
        existing.firstDonation = d.createdAt;
      }
    } else {
      donorMap.set(name, {
        name,
        totalAmount: d.amount,
        donationCount: 1,
        firstDonation: d.createdAt,
      });
    }
  }

  const donors = Array.from(donorMap.values()).sort((a, b) => {
    if (b.totalAmount !== a.totalAmount) return b.totalAmount - a.totalAmount;
    return a.firstDonation.localeCompare(b.firstDonation);
  });

  const totalAmount = candidateDonations.reduce((sum, d) => sum + d.amount, 0);

  cachedData = {
    donors,
    totalDonations: candidateDonations.length,
    totalAmount,
    cachedAt: Date.now(),
  };

  return cachedData;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');

    const data = await getDonors();
    const paginatedDonors = data.donors.slice(offset, offset + limit);

    return NextResponse.json({
      donors: paginatedDonors,
      total: data.donors.length,
      totalDonations: data.totalDonations,
      totalAmount: data.totalAmount,
      limit,
      offset,
      cachedAt: data.cachedAt,
    });
  } catch (error) {
    console.error('Error fetching donors:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar doadores', donors: [] },
      { status: 500 }
    );
  }
}
