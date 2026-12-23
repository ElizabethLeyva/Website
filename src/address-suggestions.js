export const serviceLocations = [
  { city: 'Sanford', region: 'Seminole County', zip: '32773' },
  { city: 'Lake Mary', region: 'Seminole County', zip: '32746' },
  { city: 'Longwood', region: 'Seminole County', zip: '32750' },
  { city: 'Winter Springs', region: 'Seminole County', zip: '32708' },
  { city: 'Oviedo', region: 'Seminole County', zip: '32765' },
  { city: 'Orlando', region: 'Orange County', zip: '32801' },
  { city: 'Apopka', region: 'Orange County', zip: '32703' },
  { city: 'Winter Garden', region: 'Orange County', zip: '34787' },
  { city: 'Groveland', region: 'Lake County', zip: '34736' },
  { city: 'Clermont', region: 'Lake County', zip: '34711' },
  { city: 'Leesburg', region: 'Lake County', zip: '34748' },
  { city: 'Haines City', region: 'Polk County', zip: '33844' },
  { city: 'Davenport', region: 'Polk County', zip: '33837' },
  { city: 'Lakeland', region: 'Polk County', zip: '33801' },
  { city: 'Deltona', region: 'Volusia County', zip: '32725' },
  { city: 'DeLand', region: 'Volusia County', zip: '32720' },
  { city: 'Daytona Beach', region: 'Volusia County', zip: '32114' },
  { city: 'Ocala', region: 'Marion County', zip: '34470' },
  { city: 'Belleview', region: 'Marion County', zip: '34420' },
  { city: 'Dunnellon', region: 'Marion County', zip: '34432' },
  { city: 'Gainesville', region: 'Alachua County', zip: '32601' },
  { city: 'Alachua', region: 'Alachua County', zip: '32615' },
  { city: 'High Springs', region: 'Alachua County', zip: '32643' },
  { city: 'Inverness', region: 'Citrus County', zip: '34450' },
  { city: 'Crystal River', region: 'Citrus County', zip: '34429' },
  { city: 'Homosassa', region: 'Citrus County', zip: '34446' },
  { city: 'Palm Coast', region: 'Flagler County', zip: '32137' },
  { city: 'Bunnell', region: 'Flagler County', zip: '32110' },
  { city: 'Flagler Beach', region: 'Flagler County', zip: '32136' },
  { city: 'Brooksville', region: 'Hernando County', zip: '34601' },
  { city: 'Spring Hill', region: 'Hernando County', zip: '34606' },
  { city: 'Tampa', region: 'Hillsborough County', zip: '33602' },
  { city: 'Brandon', region: 'Hillsborough County', zip: '33511' },
  { city: 'Riverview', region: 'Hillsborough County', zip: '33569' },
  { city: 'Plant City', region: 'Hillsborough County', zip: '33563' },
  { city: 'Chiefland', region: 'Levy County', zip: '32626' },
  { city: 'Williston', region: 'Levy County', zip: '32696' },
  { city: 'Bronson', region: 'Levy County', zip: '32621' },
  { city: 'Kissimmee', region: 'Osceola County', zip: '34741' },
  { city: 'St. Cloud', region: 'Osceola County', zip: '34769' },
  { city: 'Celebration', region: 'Osceola County', zip: '34747' },
  { city: 'New Port Richey', region: 'Pasco County', zip: '34652' },
  { city: 'Wesley Chapel', region: 'Pasco County', zip: '33543' },
  { city: 'Zephyrhills', region: 'Pasco County', zip: '33542' },
  { city: 'Dade City', region: 'Pasco County', zip: '33525' },
  { city: 'St. Petersburg', region: 'Pinellas County', zip: '33701' },
  { city: 'Clearwater', region: 'Pinellas County', zip: '33755' },
  { city: 'Largo', region: 'Pinellas County', zip: '33770' },
  { city: 'The Villages', region: 'Sumter County', zip: '32162' },
  { city: 'Wildwood', region: 'Sumter County', zip: '34785' },
  { city: 'Bushnell', region: 'Sumter County', zip: '33513' },
];

// Lets "st petersburg" match "St. Petersburg".
const simplify = (text) => text.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim();

// Returns matching service cities, keeping any street the customer already typed.
export function findLocations(value) {
  const withStreet = (locations, street) => locations.map((location) => ({ location, street }));

  if (/^\d+$/.test(value)) {
    const zipMatches = serviceLocations.filter((location) => location.zip.startsWith(value));
    return zipMatches.length ? withStreet(zipMatches, '') : withStreet(serviceLocations, value);
  }

  if (!/^\d/.test(value)) {
    const typed = simplify(value.split(',')[0]);
    return withStreet(
      serviceLocations.filter((location) =>
        simplify(`${location.city} ${location.region} ${location.zip}`).includes(typed),
      ),
      '',
    );
  }

  if (value.includes(',')) {
    // Ignore a finished "FL 32773" ending so the city is what gets matched.
    const parts = value
      .replace(/[,\s]+fl(orida)?(\s+\d*)?$/i, '')
      .split(',')
      .map((part) => part.trim());
    const typed = parts.length > 1 ? simplify(parts.pop()) : '';
    const street = parts.join(', ');
    return withStreet(
      serviceLocations.filter((location) => simplify(`${location.city} ${location.zip}`).includes(typed)),
      street,
    );
  }

  // No comma yet: "123 Main St Tampa" should suggest Tampa first.
  const words = value.split(/\s+/);
  const cityMatches = [];
  for (let index = 2; index < words.length; index += 1) {
    const typed = simplify(words.slice(index).join(' '));
    if (typed.length >= 3) {
      serviceLocations.forEach((location) => {
        if (simplify(location.city).startsWith(typed) && !cityMatches.some((match) => match.location === location)) {
          cityMatches.push({ location, street: words.slice(0, index).join(' ') });
        }
      });
    }
  }
  return cityMatches.length ? cityMatches : withStreet(serviceLocations, value);
}
