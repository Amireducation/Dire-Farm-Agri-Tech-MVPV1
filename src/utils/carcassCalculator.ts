import { Species, CarcassYieldSpec } from '../types';

export const calculateCarcassYield = (
  species: Species,
  breed: string,
  liveWeightKg: number
): CarcassYieldSpec => {
  // Dressing percentages based on Ethiopian livestock empirical benchmarks (EIAR & MoA data)
  let dressingPercentage = 0.52; // Default 52%
  const lowerBreed = breed.toLowerCase();

  if (species === 'cattle') {
    if (lowerBreed.includes('boran')) {
      dressingPercentage = 0.55; // Boran high meat yield
    } else if (lowerBreed.includes('horro') || lowerBreed.includes('fogera')) {
      dressingPercentage = 0.51;
    } else if (lowerBreed.includes('hararghe') || lowerBreed.includes('ogaden')) {
      dressingPercentage = 0.54;
    } else {
      dressingPercentage = 0.52;
    }
  } else if (species === 'sheep') {
    if (lowerBreed.includes('somali') || lowerBreed.includes('blackhead')) {
      dressingPercentage = 0.49; // fat tail considered
    } else if (lowerBreed.includes('menz')) {
      dressingPercentage = 0.47;
    } else if (lowerBreed.includes('dorper') || lowerBreed.includes('arsi')) {
      dressingPercentage = 0.50;
    } else {
      dressingPercentage = 0.48;
    }
  } else if (species === 'goat') {
    if (lowerBreed.includes('hararghe') || lowerBreed.includes('afar')) {
      dressingPercentage = 0.49;
    } else if (lowerBreed.includes('wollo')) {
      dressingPercentage = 0.47;
    } else {
      dressingPercentage = 0.48;
    }
  }

  const estimatedCarcassKg = Math.round(liveWeightKg * dressingPercentage * 10) / 10;

  // Breakdown of primal and retail cuts
  // Prime steak cuts (Ribeye, Tenderloin, T-Bone) ~ 22% of carcass
  // Sirloin & Rump ~ 25% of carcass
  // Brisket, Flank, Chuck ~ 33% of carcass
  // Soup bones & trimmings ~ 20% of carcass
  const ribeyeTenderloinKg = Math.round(estimatedCarcassKg * 0.22 * 10) / 10;
  const sirloinRumpKg = Math.round(estimatedCarcassKg * 0.25 * 10) / 10;
  const brisketFlankKg = Math.round(estimatedCarcassKg * 0.33 * 10) / 10;
  const stewBonesKg = Math.round(estimatedCarcassKg * 0.20 * 10) / 10;

  // Current wholesale meat market benchmarks in Addis Ababa & Bishoftu (ETB/kg carcass weight)
  const carcassPricePerKg = species === 'cattle' ? 620 : species === 'sheep' ? 780 : 750;
  const commercialWholesaleValueEtb = Math.round(estimatedCarcassKg * carcassPricePerKg);

  return {
    breed,
    species,
    liveWeightKg,
    dressingPercentage: Math.round(dressingPercentage * 100),
    estimatedCarcassKg,
    primeCutsKg: {
      ribeyeTenderloinKg,
      sirloinRumpKg,
      brisketFlankKg,
      stewBonesKg,
    },
    commercialWholesaleValueEtb,
  };
};
