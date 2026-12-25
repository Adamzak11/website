#!/usr/bin/env python3
"""Convert an OpenStreetMap extract around TimurBay into the local metric frame used by the 3D scene.

Usage: python3 scripts/build-geo.py path/to/osm.xml > src/data/geo.json
Get the extract with:
  curl -o osm.xml "https://api.openstreetmap.org/api/0.6/map?bbox=103.3580,3.8960,103.3720,3.9080"

Local frame: origin 3.9007267 N, 103.3649545 E. x = metres east, y = metres north.
Data (c) OpenStreetMap contributors, ODbL 1.0.
"""
import json, math, sys
import xml.etree.ElementTree as ET

LAT0, LON0 = 3.9007267, 103.3649545
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110574
root = ET.parse(sys.argv[1]).getroot()
nodes = {n.get("id"): (round((float(n.get("lon")) - LON0) * KX, 1), round((float(n.get("lat")) - LAT0) * KY, 1)) for n in root.iter("node")}

# Ways that are modelled by hand in the TimurBay model and must not be duplicated as context massing.
SITE = {"1585374167", "1585374168", "1585374169", "1585374170", "1585374171"}
R = 640
out = {"origin": [LAT0, LON0], "buildings": [], "roads": [], "areas": [], "pools": [], "coast": [], "water": []}
WIDTH = {"trunk": 13, "trunk_link": 6, "tertiary": 7, "unclassified": 5.5, "residential": 5, "service": 4, "track": 3.4}

for w in root.iter("way"):
    wid = w.get("id")
    tags = {t.get("k"): t.get("v") for t in w.findall("tag")}
    pts = [nodes[n.get("ref")] for n in w.findall("nd") if n.get("ref") in nodes]
    if len(pts) < 2:
        continue
    if tags.get("natural") == "coastline":
        out["coast"].append(pts)
        continue
    if not any(abs(x) < R and abs(y) < R for x, y in pts) or wid in SITE:
        continue
    if "building" in tags and len(pts) > 3:
        out["buildings"].append({"id": wid, "kind": tags["building"], "tourism": tags.get("tourism"), "name": tags.get("name"),
                                 "levels": int(tags.get("building:levels") or tags.get("levels") or 0), "pts": pts[:-1]})
    elif tags.get("leisure") == "swimming_pool":
        out["pools"].append(pts[:-1])
    elif "highway" in tags and tags["highway"] in WIDTH:
        out["roads"].append({"kind": tags["highway"], "name": tags.get("name"), "w": WIDTH[tags["highway"]], "pts": pts})
    elif "waterway" in tags or tags.get("natural") == "water":
        out["water"].append({"kind": tags.get("waterway") or "pond", "area": pts[0] == pts[-1], "pts": pts})
    elif "landuse" in tags or "leisure" in tags or tags.get("amenity") in ("parking", "marketplace") or tags.get("natural") == "wood":
        out["areas"].append({"kind": tags.get("landuse") or tags.get("leisure") or tags.get("amenity") or tags.get("natural"),
                             "name": tags.get("name"), "pts": pts})
json.dump(out, sys.stdout, separators=(",", ":"))
