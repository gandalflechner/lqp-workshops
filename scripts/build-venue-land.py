"""Dissolve bundled country polygons into coastline-only land (requires shapely)."""
from pathlib import Path
import json
from shapely import make_valid
from shapely.geometry import shape, mapping, Polygon, MultiPolygon
from shapely.ops import unary_union
root = Path(__file__).resolve().parents[1]
source = json.loads((root / 'site/data/venue-geography.json').read_text())
land = unary_union([make_valid(shape(f['geometry'])) for f in source['features']])
# Independently rounded borders leave tiny internal slivers. The bundled
# country geometry has no lake holes; discard these sub-0.001 deg² artifacts.
land = MultiPolygon([Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area >= .001]) for p in land.geoms])
data = {'type':'FeatureCollection', 'source':source['source'], 'features':[{'type':'Feature','properties':{'name':'Land'},'geometry':mapping(land)}]}
(root / 'site/data/venue-land.json').write_text(json.dumps(data, separators=(',',':'))+'\n')
