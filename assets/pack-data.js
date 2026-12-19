'use strict';
// Original names and recipes, in the order of the 231 public reference cards
// audited on December 12, 2026. No reference media, logos or pack artwork ship.
// Layout codes: 0 perimeter, 1 sides, 2 lower, 3 top, 4 off-center, 5 diagonal.
// name|family|palette|layout
const PackRecipes = `
Blue Frequency|current|neptune|1
Paper Bells in Orbit|motif|confetti|0
Moon Orchard|orbit|ultraviolet|4
Festival Marquee|rays|fireworks|0
The Quiet Stable|symbol|bethlehem|2
Chapel at Midnight|horizon|moonrise|2
Opaline Dusk|veil|orchid|5
Warm Core|bloom|ember|4
Pixel Pilgrims|signal|mint|1
Foam Ribbons|current|lagoon|2
Verdant Canopy|garden|fern|3
Kindled Paths|rays|sunset|5
Cathedral Fragments|glass|gem|1
First Mercy|horizon|sunrise|2
Opal Spark Shower|spark|fireworks|3
Tree Street Lanterns|bokeh|bethlehem|1
Snow on the Ridge|weather|frost|2
Searchlights over Water|rays|neptune|0
Watercolor Hillside|pigment|ochre|2
Saffron Woods|garden|harvest|1
Washed Dye|paper|denim|0
Sunbeam Embroidery|veil|sunrise|4
Guiding Light at Dusk|symbol|bethlehem|3
Evergreen Constellation|motif|pine|1
Mirrored Lantern Hall|glass|ultraviolet|0
Lime Pixel Garden|signal|signal|1
Pearl Lantern Haze|bokeh|pearl|5
Prairie in Wind|garden|fern|2
Electric Postcards|rays|retro|3
Blue Tidal Shelf|current|neptune|2
Faded Broadcast|paper|retro|0
Neon Rain at the Station|bokeh|nightcity|5
Overprinted Magenta|paper|orchid|1
Orbit of Brass|orbit|gold|4
Evening Color Wash|bloom|twilight|5
Afterimage Terminal|signal|neptune|1
Weathered Hymnal|paper|ochre|0
Color Tide|veil|confetti|2
Emerald Ticker|signal|fern|2
Camellia Wash|pigment|rose|1
Prismatic Vapor|bloom|orchid|3
Wax Pool|pigment|ember|2
Cathode Trails|signal|retro|5
Scissor-Cut Evergreens|motif|pine|0
Gilded Snow Geometry|glass|bethlehem|0
Bethlehem Hills|symbol|bethlehem|2
Orchid Petals in Blue|garden|orchid|1
Glass Rainbow|glass|confetti|4
Voyager Flare|rays|neptune|5
Carousel of Windows|grid|twilight|1
Marquee Rows|grid|retro|0
Coral Desert Dusk|horizon|ochre|2
Torn Indigo Paper|paper|denim|5
Violet Tube Warmup|bokeh|nightcity|2
Bassline Beams|rays|mint|1
Shadows at the Cloister|veil|moonrise|0
Glowing Border Tiles|grid|ultraviolet|0
Lagoon at Sunrise|horizon|dawnlagoon|2
Cerulean Terminal|signal|neptune|1
Lumen Labyrinth|grid|gold|5
Transparent Plum Curtains|veil|orchid|1
Hidden Falls|current|fern|5
Pennants at First Light|ribbon|sunrise|3
Garden Tomb at Dawn|symbol|sunrise|4
Meadow Pollen|spark|fern|1
Apricot Prisms|glass|ochre|5
Chalk Ribbons|ribbon|confetti|0
Vermilion Burst|rays|ember|4
Brushed Chrome|grid|pearl|5
Poster Wall at Night|paper|nightcity|1
Tangerine Rings|orbit|retro|4
Lantern Trails in Mist|rays|gold|5
Foil Confetti in Flight|spark|gem|5
Velvet Tinsel|ribbon|bethlehem|0
Peaceful Emblems|motif|gold|1
Village of Candlelight|symbol|pine|2
Comet Ferry|orbit|neptune|4
Indigo Phase Field|veil|ultraviolet|4
Warp Gate|rays|ultraviolet|4
Maple Wind on Copper|garden|sunset|5
Electric Swell|current|nightcity|1
Pouring Jewel Tones|pigment|gem|3
Defocused Fairground|bokeh|fireworks|4
Jewel Array|grid|gem|5
Ultraviolet Skylights|rays|orchid|3
Folding Plexiglass|glass|retro|5
Confetti Fountain|spark|fireworks|4
Suspended Sun Discs|orbit|gold|1
Blue Creek Reflection|current|lagoon|2
Pillars of Plasma|grid|signal|1
Basalt and Ember|pigment|ember|1
Magnolia Lightwell|garden|pearl|1
Letterpress Lines|paper|retro|5
Celestial Dial|orbit|moonrise|0
Sandbar Surface|current|ochre|2
Cherry Bloom Mist|garden|rose|3
Bronze Sanctuary Marks|motif|ochre|1
Peach Fresco|pigment|sunrise|5
Fern in Blue Hour|garden|denim|1
Aureole Vortex|orbit|gold|4
Mist on Stillwater|weather|lagoon|2
Saffron Dust Field|spark|harvest|0
Amethyst Cavern|glass|ultraviolet|3
Chalk and Wash|paper|pearl|0
Refracted Sunbeam|glass|sunrise|1
Advent Lamps|bokeh|bethlehem|0
Last Gold on Water|bloom|gold|2
Copper Orchard|garden|harvest|1
Vanishing Radial|rays|gem|4
Dawn Among Moons|orbit|frost|4
Aqua Chromatic Strata|current|lagoon|5
Window Through Pines|horizon|pine|2
Aurora Compass|orbit|confetti|5
Powdered Color Cloud|pigment|orchid|4
Dry Ochre Stroke|pigment|ochre|0
Ice Refraction|glass|frost|5
Circular Rain Pools|current|moonrise|2
Carol Under Falling Light|symbol|orchid|3
Satellite Passage|orbit|neptune|5
Sienna Canopy|garden|harvest|1
Auric Lances|rays|ember|1
Mist in Violet Light|weather|orchid|5
Red Mesa|horizon|sunset|2
Fjord in Soft Light|horizon|frost|2
Perspective Flux|grid|signal|4
Wet Paper Abstraction|pigment|confetti|4
Glacial Spring|weather|frost|3
Satin Gradient Drift|veil|twilight|5
White Heat Aperture|rays|pearl|4
Low Winter Lanterns|bokeh|pine|2
Dipped Silk and Ink|pigment|denim|5
An Open Blue Horizon|horizon|neptune|3
Crossing Wavelets|current|lagoon|4
Open Water, High Wind|current|neptune|0
Faceted Jade|glass|gem|2
Cerise Paint Flood|pigment|fireworks|1
California Evening Bluffs|horizon|sunset|2
Ink Marble Drift|pigment|denim|0
Orbiting Teal Specks|signal|lagoon|1
Sungold Footlights|rays|sunrise|0
Smelted Aurora|veil|gold|5
Swirling Fragments of Ice|spark|frost|0
Linen Pin Grid|grid|pearl|1
Caramel Cathedral Glass|glass|harvest|3
Unfolding Signal Bands|signal|signal|3
Rose Gold Dust|spark|rose|4
Drifting Lattice|grid|retro|1
Shoreline in Three Layers|horizon|mistshore|2
Rotating Pulse Points|signal|nightcity|4
Crinkled Copper Foil|glass|ochre|0
Ink and Pastel Poster|paper|confetti|4
Icicle Window|glass|frost|1
Cerulean Diode Tunnel|signal|neptune|4
Crystal Dustfall|spark|frost|1
Milkweed Silks|garden|pearl|3
Chromatic Film Grain|paper|twilight|0
Cypress Wetlands|horizon|fern|2
Boxlight Perimeter|grid|nightcity|0
Sunstroke Tidepool|current|sunrise|2
Braided Reflections|current|gem|5
Opposing Haze Banks|weather|twilight|1
Clean Silver Glow|bloom|pearl|1
Marble Veins in Violet|pigment|ultraviolet|5
Silver Spark Drift|spark|pearl|5
An Open Ring of Light|orbit|sunrise|4
Pine Fronds on Woven Linen|garden|pine|1
Red Orbit Flare|orbit|scarletorbit|5
Stained Amber Oriel|glass|gold|1
Bright Diode Border|signal|fireworks|0
Berry Vapor|bloom|orchid|5
Azure Neon Rail|grid|neptune|3
Aqua Lake Margin|current|mint|1
Etched Indigo Ink|pigment|denim|1
Molten Persimmon|pigment|sunset|4
Steel Blue Station Lights|bokeh|frost|0
Opal Joining Seam|glass|pearl|5
Sparks Along a Stream|spark|gold|5
Honeycomb Crystal|glass|gold|0
Brass Tessellations|grid|ochre|0
Water and Reflected Lilac|current|orchid|2
Diagonal Light Run|rays|mint|5
Quiet Sharp Peaks|glass|denim|3
A Reef of Blue|current|neptune|3
Fractured Ink Flow|pigment|gem|5
Obsidian Facet Field|glass|moonrise|4
Welded Light Threads|ribbon|signal|5
Crimson and Indigo Haze|weather|fireworks|1
Ultraviolet Terminal Shine|signal|ultraviolet|3
Vapor at Stone Edge|weather|pearl|5
Gold Dust Curtains|spark|gold|1
Luminous Thicket|garden|fern|2
Magma in Soft Focus|bloom|ember|4
Celebration Lantern Drift|spark|confetti|0
Stamped Ceramics|paper|denim|4
Worn Velvet Hems|ribbon|twilight|1
Twisted Neon Silk|ribbon|nightcity|5
Charcoal Paper Fibers|paper|ochre|0
Diamond Carousel|glass|gem|4
Cut-Paper Horizon|paper|sunset|2
Acanthus Screen|motif|ochre|1
Colorblock Canticles|grid|retro|4
Cool Carol Radiance|bloom|frost|1
Tilework Parallax|grid|gem|4
Ascending Pigment Cloud|pigment|orchid|3
Midcentury Geometry|grid|retro|5
Footlight Fanfare|rays|fireworks|2
Silk in the West Window|ribbon|sunrise|1
Warp and Weft|ribbon|confetti|5
Strands of Bright Gold|rays|gold|3
Pink Powder Whirl|pigment|rose|4
Sweeping Banners of Light|rays|nightcity|1
Violet Rugged Paper|paper|ultraviolet|5
Broad Acrylic Curves|veil|retro|2
Cut-Paper Christmas Village|symbol|pine|2
Frostbeam Columns|rays|frost|1
Autumn Linen Garden|garden|harvest|1
Sienna Ink Press|paper|harvest|5
Quiet Reflections at Noon|current|lagoon|4
Liberty in Folded Light|ribbon|flag|5
Mintwash|bloom|mint|4
Silver Film Leaks|bokeh|pearl|0
Spectrum Arcade|signal|confetti|0
Midnight Gleam|bloom|moonrise|1
Carbon Paper Veil|paper|moonrise|0
Luminous Reed Ribbons|ribbon|fern|5
Candlelit Arrival|symbol|bethlehem|2
Blue Star Council|symbol|moonrise|3
Marigold Spark Spill|spark|ochre|5
Early Morning Rain|weather|fern|2
Lavender Current Gate|current|ultraviolet|4
Spiral of Night|orbit|moonrise|5
First Light Ridge|ridge|sunrise|2
Blue Hour Summit|ridge|mistshore|4
Cedar Valley|ridge|pine|1
Violet Foothills|ridge|orchid|5
Amber Nave|vault|gold|1
Sapphire Arcade|vault|neptune|4
Rose Cloister|vault|rose|0
Jade Cathedral|vault|mint|5
Tidal Atlas|contour|lagoon|2
Copper Strata|contour|harvest|3
Polar Silk|contour|pearl|0
Electric Psalms|contour|signal|5
`.trim().split('\n').map(row => row.split('|'));

if (typeof module !== 'undefined') module.exports = PackRecipes;
