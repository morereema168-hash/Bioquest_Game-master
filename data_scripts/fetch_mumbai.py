from pyinaturalist import get_observations
import pandas as pd
import time

# Mumbai rough bounding box: south lat, west lon, north lat, east lon
bounds = (18.85, 72.75, 19.35, 73.10)

all_obs = []
page = 1

while True:
    resp = get_observations(
        bounds=bounds,
        quality_grade='research',
        per_page=200,
        page=page,
        order_by='id',
        order='desc'
    )
    results = resp.get('results', [])
    if not results:
        break
    all_obs.extend(results)
    print(f"Fetched page {page}, total: {len(all_obs)}")
    page += 1
    time.sleep(1.1)  # respect iNaturalist rate limit (~1 req/sec)
    if len(all_obs) >= 5000:
        break

# Extract fields
rows = []
for obs in all_obs:
    taxon = obs.get('taxon') or {}
    coords = (obs.get('geojson') or {}).get('coordinates') or [None, None]
    rows.append({
        'taxon_id': taxon.get('id'),
        'scientific_name': taxon.get('name'),
        'common_name': taxon.get('preferred_common_name'),
        'iconic_taxon': taxon.get('iconic_taxon_name'),
        'observed_on': obs.get('observed_on'),
        'lat': coords[1],
        'lng': coords[0],
    })

df = pd.DataFrame(rows)

# Aggregate by taxon_id
# First convert observed_on to datetime, invalid values become NaT
df['observed_on'] = pd.to_datetime(df['observed_on'], errors='coerce', utc=True)

taxon_counts = (
    df.groupby(['taxon_id', 'scientific_name', 'common_name', 'iconic_taxon'])
      .agg(mumbai_obs_count=('taxon_id', 'count'),
           last_seen=('observed_on', 'max'))
      .reset_index()
      .sort_values('mumbai_obs_count', ascending=False)
)

def map_category(iconic):
    if iconic == 'Plantae':
        return 'plant'
    if iconic == 'Insecta':
        return 'insect'
    if iconic == 'Aves':
        return 'bird'
    if iconic == 'Mammalia':
        return 'animal'
    return 'animal'

taxon_counts['category'] = taxon_counts['iconic_taxon'].apply(map_category)

# Save outputs
taxon_counts.to_csv('mumbai_taxa_counts.csv', index=False)
taxon_counts.to_json('mumbai_taxa_counts.json', orient='records', indent=2)
print(f"Saved {len(taxon_counts)} unique taxa to mumbai_taxa_counts.csv / .json")