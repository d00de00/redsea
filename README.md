# redsea

# Garmin IMG maps

The map importer reads unlocked classic Garmin IMG maps and `gmapsupp.img` containers. On the first conversion, the app downloads the Pyodide Python runtime; it then stores the converted GeoJSON locally so imported maps can be reopened offline. Maps in Garmin's newer NT format and locked maps are not supported. The bundled parser and its MIT license are in `garmin_img.py` and `GARMIN-IMG-PARSER-LICENSE`.
