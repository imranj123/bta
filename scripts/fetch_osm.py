import json, requests, os
q = """[out:json][timeout:90];
(
  way(21.4165,39.8205,21.4285,39.8325)["building"];
  way(21.4165,39.8205,21.4285,39.8325)["amenity"="place_of_worship"];
  relation(21.4165,39.8205,21.4285,39.8325)["building"];
  relation(21.4165,39.8205,21.4285,39.8325)["amenity"="place_of_worship"];
  way(21.4165,39.8205,21.4285,39.8325)["highway"];
  node(21.4165,39.8205,21.4285,39.8325)["entrance"];
  node(21.4165,39.8205,21.4285,39.8325)["name"];
  way(21.4165,39.8205,21.4285,39.8325)["name"];
);
out geom tags;"""
import time
data = None
for attempt in range(6):
    for url in ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']:
        try:
            r = requests.post(url, data={'data': q}, timeout=120, headers={'User-Agent': 'BeyondTheAyah-map/1.0 (bta.thedifferencedigital.com)'})
            r.raise_for_status(); data = r.json(); break
        except Exception as e: print(url, e)
    if data: break
    time.sleep(20)
os.makedirs('design-assets', exist_ok=True)
json.dump(data, open('design-assets/haram-osm.json', 'w'))
print(len(data['elements']), 'elements')
